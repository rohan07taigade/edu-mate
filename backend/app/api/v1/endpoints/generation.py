import os
import uuid

from fastapi import APIRouter, Depends, File, Query, UploadFile, HTTPException

from app.schemas.question_generation.request import GenerationRequest
from app.core.security import get_current_user
from app.models import User
from app.services.question_generator import generate_assessment
from app.core.config import UPLOADS_DIR
from app.core.rq_client import queue
from app.services.document_indexing import chunk
from app.services.question_generation.mcq import search_and_ask

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

router = APIRouter()


def _owned_job(job_id: str, current_user: User, kind: str):
    job = queue.fetch_job(job_id=job_id)
    if job is None or not isinstance(job.meta, dict):
        raise HTTPException(status_code=404, detail="Job not found.")
    if job.meta.get("owner_id") != current_user.id or job.meta.get("kind") != kind:
        raise HTTPException(status_code=404, detail="Job not found.")
    return job


def _owned_collection(source_job_id: str, collection_name: str, current_user: User):
    source_job = _owned_job(source_job_id, current_user, "indexing")
    if source_job.meta.get("collection_name") != collection_name:
        raise HTTPException(status_code=404, detail="Collection not found.")
    if not source_job.is_finished or not isinstance(source_job.result, dict) or not source_job.result.get("stored"):
        raise HTTPException(status_code=409, detail="The source documents are not ready for assessment generation.")
    return source_job

@router.post('/chunking')
def chunking(
        files: list[UploadFile] = File(default=[], description="Upload one or more PDFs to be chunked/indexed"),
        current_user: User = Depends(get_current_user),
):
    collection_name = f"edu_mate_{uuid.uuid4().hex}" # Every indexing request receives a unique collection name

    if files:
        save_paths = []

        for file in files:
            if not file.filename:
                raise HTTPException(
                    status_code=400,
                    detail="Filename is required."
                )
            filename = (file.filename or "upload.pdf").replace("\\", "_").replace("/", "_")
            if not filename.lower().endswith(".pdf"):
                raise HTTPException(
                    status_code=400,
                    detail="Only PDF files are allowed."
                )
        for file in files:
            filename = (file.filename or "upload.pdf").replace("\\", "_").replace("/", "_")
            save_path = os.path.join(UPLOADS_DIR, f"{uuid.uuid4().hex}_{filename}") # A unique identifier is added to the filename to prevent filename collisions.

            with open(save_path, "wb") as f:
                f.write(file.file.read())
            
            save_paths.append(save_path)

        job = queue.enqueue_call(
            func=chunk,
            args=(save_paths, collection_name),
            timeout=600,
            meta={"owner_id": current_user.id, "kind": "indexing", "collection_name": collection_name},
        )
        return {"status": "queued", "job_id": job.id, "collection_name": collection_name}

    raise HTTPException(
        status_code=400,
        detail="Provide at least one PDF file."
    )

@router.get('/chunking/status')
def chunking_status(job_id: str = Query(...), current_user: User = Depends(get_current_user)):
    job = _owned_job(job_id, current_user, "indexing")

    progress = job.meta.get("progress") if isinstance(job.meta, dict) else None
    
    if job.is_failed:
        return {"status" : "failed", "error": "PDF indexing failed. Check the selected files and try again.", "progress": progress}
    
    if job.is_finished:
        if isinstance(job.result, dict) and job.result.get('stored'):
            finished_progress = {**progress, "stage": "completed", "indexed_chunks": job.result.get("chunks")} if isinstance(progress, dict) else None
            return {"status" : "chunked", "result": job.result, "progress": finished_progress}
        return {"status": "failed", "error": "Indexing job finished without a stored collection.", "progress": progress}
    
    return { "status" : job.get_status(), "progress": progress}

@router.post('/chat')
def chat(
    query : str = Query(..., description="The chat query of user"),
    collection_name: str = Query(..., description="Qdrant collection name to search"),
    source_job_id: str = Query(..., description="Owned indexing job for this collection"),
    blooms_requirements: str = Query(
        "5 remember, 3 understand, 4 apply, 3 analyze, 2 evaluate, 3 create",
        description="Bloom's taxonomy requirements string"
    ),
    current_user: User = Depends(get_current_user),
):
    _owned_collection(source_job_id, collection_name, current_user)
    job = queue.enqueue_call(
        func=search_and_ask,
        args=(query, collection_name, blooms_requirements),
        timeout=600,
        meta={"owner_id": current_user.id, "kind": "generation"},
    )
    return { "status" : "queued", "job_id" : job.id }

@router.post("/generate")
def generate_assessment_job(body: GenerationRequest, current_user: User = Depends(get_current_user)):
    _owned_collection(body.source_job_id, body.collection_name, current_user)
    job = queue.enqueue_call(
        func=generate_assessment,
        kwargs={
            "user_query": body.query,
            "collection_name": body.collection_name,
            "mcq_count": body.mcq_count,
            "subjective_count": body.subjective_count,
            "blooms": body.blooms.as_dict(),
        },
        timeout=900,
        meta={"owner_id": current_user.id, "kind": "generation"},
    )

    return {
        "status": "queued",
        "job_id": job.id,
        "mcq_count": body.mcq_count,
        "subjective_count": body.subjective_count,
    }

@router.get('/job_status')
def get_result(
    job_id: str = Query(..., description="Owned generation job"),
    current_user: User = Depends(get_current_user),
):
    job = _owned_job(job_id, current_user, "generation")
    
    if job.is_finished:
        return { "status" : "finished", "result" : job.result }

    if job.is_failed:
        return { "status" : "failed", "error" : "Assessment generation failed. Please try again." }
    
    return { "status" : job.get_status() }
