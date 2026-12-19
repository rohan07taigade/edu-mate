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

def load_all(pdfs):
    docs = []
    for pdf in pdfs:
        try:
            print("Loading ", pdf)
            loader = PyPDFLoader(str(pdf))
            loaded = loader.load()
            if not loaded:
                print(f"Warning: {pdf} loaded 0 pages (no extractable text).", file=sys.stderr)
            for d in loaded:
                d.metadata = d.metadata or {}
                d.metadata['source'] = str(pdf) # The source of every document is already preserved in its metadata. Beneficial for module-wise question generation in future
            docs.extend(loaded)
        except Exception as e:
            print(f"Error Loading {pdf}: {e}", file=sys.stderr)
    
    return docs


def chunk(doc_path, collection_name: str):

    pdf_paths = find_pdfs(doc_path)
    if not pdf_paths:
        print("No PDFs found..", file=sys.stderr)
        sys.exit(1)
    
    docs = load_all(pdf_paths)
    print(f"Loaded {len(docs)} documents (pages). Splitting documents into chunks....")


    # Split the docs into smaller chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size = 2000,
        chunk_overlap = 500
    )
    chunks = text_splitter.split_documents(documents=docs)


    # Vector Embeddings
    embedding_model = OllamaEmbeddings(
        model='nomic-embed-text',
        # model='qwen3-embedding:0.6b',
        base_url='http://localhost:11435'
    )

    # embedding_model = OpenAIEmbeddings(
    #     model='Qwen3-Embedding-0.6B-GGUF:Q8_0',
    #     base_url='http://localhost:8081/v1',
    #     openai_api_key='sk-local',
    # )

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
    }
