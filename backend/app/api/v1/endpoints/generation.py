import os
import uuid

from fastapi import APIRouter, File, Query, UploadFile, HTTPException

from app.schemas.question_generation.request import GenerationRequest
from app.services.question_generator import generate_assessment
from app.core.config import UPLOADS_DIR
from app.core.rq_client import queue
from app.services.document_indexing import chunk
from app.services.question_generation.mcq import search_and_ask

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

router = APIRouter()

@router.post('/chunking')
def chunking(
        doc_path: str | None = Query(None, description="(Legacy) Path to local PDF or folder"),
        files: list[UploadFile] = File(default=[], description="Upload one or more PDFs to be chunked/indexed"),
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

        job = queue.enqueue(chunk, save_paths, collection_name, job_timeout = 600)
        return {"status": "queued", "job_id": job.id, "collection_name": collection_name}

    if doc_path:
        job = queue.enqueue(chunk, doc_path, collection_name)
        return {"status": "queued", "job_id": job.id, "collection_name": collection_name}

    # return {"status": "failed", "error": "Provide either 'files' (upload) or 'doc_path' (legacy)."}
    raise HTTPException(
        status_code=400,
        detail="Provide either 'files' (upload) or 'doc_path' (legacy)."
    )

@router.get('/chunking/status')
def chunking_status(job_id : str):
    job = queue.fetch_job(job_id=job_id)

    if job is None:
        return {"status" : None}

    progress = job.meta.get("progress") if isinstance(job.meta, dict) else None
    
    if job.is_failed:
        return {"status" : "failed", "error": str(job.exc_info), "progress": progress}
    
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
    blooms_requirements: str = Query(
        "5 remember, 3 understand, 4 apply, 3 analyze, 2 evaluate, 3 create",
        description="Bloom's taxonomy requirements string"
    ),
):
    job = queue.enqueue(search_and_ask, query, collection_name, blooms_requirements, job_timeout = 600)
    return { "status" : "queued", "job_id" : job.id }

@router.post("/generate")
def generate_assessment_job(body: GenerationRequest):
    job = queue.enqueue(
        generate_assessment,
        user_query=body.query,
        collection_name=body.collection_name,
        mcq_count=body.mcq_count,
        subjective_count=body.subjective_count,
        blooms=body.blooms.as_dict(),
        job_timeout=900,
    )

    return {
        "status": "queued",
        "job_id": job.id,
        "mcq_count": body.mcq_count,
        "subjective_count": body.subjective_count,
    }

@router.get('/job_status')
def get_result(
    job_id : str = Query(..., description='JOB_ID')
):
    job = queue.fetch_job(job_id=job_id)

    if job is None:
        return {"status" : None}
    
    if job.is_finished:
        return { "status" : "finished", "result" : job.result }

    if job.is_failed:
        return { "status" : "failed", "error" : str(job.exc_info) }
    
    return { "status" : job.get_status() }
