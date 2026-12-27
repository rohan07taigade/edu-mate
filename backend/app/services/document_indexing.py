import os
import sys
import glob
from pathlib import Path
import argparse

from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_qdrant import QdrantVectorStore
from collections import Counter
from langchain_ollama import OllamaEmbeddings
from pypdf import PdfReader
from rq import get_current_job

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

def find_pdfs(inputs):
    if isinstance(inputs, (str, Path)):
        inputs = [str(inputs)]
    pdfs = []
    for s in inputs:
        p = Path(s).expanduser()
        if p.is_dir():
            pdfs.extend(sorted(p.glob("*.pdf")))
        elif "*" in s or "?" in s:
            for m in glob.glob(s):
                mp = Path(m)
                if mp.is_file() and mp.suffix.lower() == '.pdf':
                    pdfs.append(mp)
        elif p.is_file() and p.suffix.lower() == '.pdf':
            pdfs.append(p)
        else:
            print(f'Skipping not found / not-pdf: {s}', file=sys.stderr)
        
    #deduplicating 
    seen = set()
    out = []

    for p in pdfs:
        rp = p.resolve()
        if rp not in seen:
            seen.add(rp)
            out.append(rp)
    return out

def _display_filename(path):
    name = Path(path).name
    if len(name) > 33 and name[32] == '_' and all(char in '0123456789abcdef' for char in name[:32].lower()):
        return name[33:]
    return name


def load_all(pdfs, total_pages=None, report_page=None):
    docs = []
    pages_processed = 0
    for pdf in pdfs:
        try:
            print("Loading ", pdf)
            loader = PyPDFLoader(str(pdf))
            loaded_count = 0
            for d in loader.lazy_load():
                d.metadata = d.metadata or {}
                d.metadata['source'] = str(pdf) # The source of every document is already preserved in its metadata. Beneficial for module-wise question generation in future
                docs.append(d)
                loaded_count += 1
                pages_processed += 1
                if report_page:
                    report_page(pages_processed, total_pages, _display_filename(pdf))
            if not loaded_count:
                print(f"Warning: {pdf} loaded 0 pages (no extractable text).", file=sys.stderr)
        except Exception as e:
            print(f"Error Loading {pdf}: {e}", file=sys.stderr)

    return docs, pages_processed


def chunk(doc_path, collection_name: str):

    job = get_current_job()

    def report_progress(stage, **details):
        if job is None:
            return
        progress = {"stage": stage, **details}
        job.meta["progress"] = progress
        job.save_meta()

    pdf_paths = find_pdfs(doc_path)
    if not pdf_paths:
        print("No PDFs found..", file=sys.stderr)
        sys.exit(1)

    page_counts = []
    try:
        for pdf in pdf_paths:
            page_counts.append(len(PdfReader(str(pdf)).pages))
        total_pages = sum(page_counts)
    except Exception:
        # Without page totals, keep the page counter truthful and let the UI
        # show an indeterminate indicator instead of inventing a percentage.
        total_pages = None
    report_progress("reading_pages", pages_processed=0, total_pages=total_pages, percentage=0 if total_pages else None, current_file=None)

    def report_page(pages_processed, page_total, current_file):
        report_progress(
            "reading_pages",
            pages_processed=pages_processed,
            total_pages=page_total,
            percentage=round(pages_processed * 100 / page_total) if page_total else None,
            current_file=current_file,
        )

    docs, pages_processed = load_all(pdf_paths, total_pages, report_page)
    print(f"Loaded {len(docs)} documents (pages). Splitting documents into chunks....")
    if not docs:
        raise ValueError("No readable PDF pages were found.")

    pages_percentage = round(pages_processed * 100 / total_pages) if total_pages else None
    report_progress("splitting_documents", pages_processed=pages_processed, total_pages=total_pages, percentage=pages_percentage, current_file=None)


    # Split the docs into smaller chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size = 2000,
        chunk_overlap = 500
    )
    chunks = text_splitter.split_documents(documents=docs)
    report_progress("indexing_chunks", pages_processed=pages_processed, total_pages=total_pages, percentage=pages_percentage, total_chunks=len(chunks), indexed_chunks=None, current_file=None)


    # Vector Embeddings
    # embedding_model = OllamaEmbeddings(
    #     model='nomic-embed-text',
    #     # model='qwen3-embedding:0.6b',
    #     base_url='http://localhost:11435'
    # )

    embedding_model = OpenAIEmbeddings(
        model='Qwen3-Embedding-0.6B-GGUF:Q8_0',
        base_url='http://localhost:8081/v1',
        openai_api_key='sk-local',
    )

    # embedding_model = OpenAIEmbeddings(
    #     model='gemini-embedding-2',
    #     api_key = GEMINI_API_KEY,
    #     base_url='https://generativelanguage.googleapis.com/v1beta/openai/',
    # )

    vector_store = QdrantVectorStore.from_documents(
        documents=chunks,
        embedding=embedding_model,
        url='http://localhost:6333',
        collection_name=collection_name,
    )   

    print("Indexing of documents done....")
    report_progress("finishing", pages_processed=pages_processed, total_pages=total_pages, percentage=pages_percentage, total_chunks=len(chunks), indexed_chunks=None, current_file=None)

    chunk_counts = Counter(doc.metadata['source'] for doc in chunks)

    return {
        "stored": True,
        "chunks": len(chunks),
        "source": str(pdf_paths[0]),
        "sources": [str(pdf) for pdf in pdf_paths],
        "document_count": len(pdf_paths),
        "indexed_document_count": len(chunk_counts),
        "chunks_per_document": dict(chunk_counts),
        "collection_name": collection_name,
        "pages_processed": pages_processed,
        "total_pages": total_pages,
    }
