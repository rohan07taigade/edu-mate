import os
import time
import logging

from openai import (
    OpenAI,
    APIConnectionError,
    APIStatusError,
)
from langchain_qdrant import QdrantVectorStore
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_ollama import OllamaEmbeddings

from app.schemas.question_generation.mcq import MCQOutput
from app.schemas.question_generation.subjective import SubjectiveOutput
from app.services.prompts import (
    build_mcq_prompt,
    build_subjective_prompt,
)

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


BLOOM_LEVELS = (
    "remember",
    "understand",
    "apply",
    "analyze",
    "evaluate",
    "create",
)


# Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

PRIMARY_MODEL = "gemini-4-hydrogen"
FALLBACK_MODEL = "gemini-3.8-flash"

API_RETRY_ATTEMPTS = 2
COUNT_RETRY_ATTEMPTS = 2
RETRY_DELAY = 2


open_ai_client = OpenAI(
    api_key=GEMINI_API_KEY,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai",
)


# Embeddings
# Must match the model used during document indexing.
def _embedding_model():
    return OllamaEmbeddings(
        model="nomic-embed-text",
        base_url="http://localhost:11435",
    )


def _vector_db(collection_name: str):
    return QdrantVectorStore.from_existing_collection(
        url="http://localhost:6333",
        collection_name=collection_name,
        embedding=_embedding_model(),
    )


# Bloom's Taxonomy allocation
def allocate_bloom_counts(
    blooms: dict[str, int],
    mcq_count: int,
    subjective_count: int,
) -> tuple[dict[str, int], dict[str, int]]:

    if mcq_count < 0 or subjective_count < 0:
        raise ValueError("Question counts cannot be negative.")

    total_questions = mcq_count + subjective_count

    bloom_total = sum(
        blooms.get(level, 0)
        for level in BLOOM_LEVELS
    )

    if total_questions == 0:
        raise ValueError("At least one question must be requested.")

    if bloom_total != total_questions:
        raise ValueError(
            "Bloom's taxonomy total must match the requested question total."
        )

    for level in BLOOM_LEVELS:
        if blooms.get(level, 0) < 0:
            raise ValueError(
                f"Bloom count for '{level}' cannot be negative."
            )

    empty_counts = {
        level: 0
        for level in BLOOM_LEVELS
    }

    if mcq_count == 0:
        return empty_counts, {
            level: blooms.get(level, 0)
            for level in BLOOM_LEVELS
        }

    if subjective_count == 0:
        return {
            level: blooms.get(level, 0)
            for level in BLOOM_LEVELS
        }, empty_counts

    raw_mcq_counts = {
        level: blooms.get(level, 0) * mcq_count / total_questions
        for level in BLOOM_LEVELS
    }

    mcq_blooms = {
        level: int(raw_mcq_counts[level])
        for level in BLOOM_LEVELS
    }

    remaining_mcq_questions = (
        mcq_count - sum(mcq_blooms.values())
    )

    levels_by_remainder = sorted(
        BLOOM_LEVELS,
        key=lambda level: (
            raw_mcq_counts[level] - mcq_blooms[level]
        ),
        reverse=True,
    )

    for level in levels_by_remainder[:remaining_mcq_questions]:
        mcq_blooms[level] += 1

    subjective_blooms = {
        level: blooms.get(level, 0) - mcq_blooms[level]
        for level in BLOOM_LEVELS
    }

    return mcq_blooms, subjective_blooms


# Context retrieval
def retrieve_context(
    user_query: str,
    collection_name: str,
    top_k: int = 5,
) -> str | None:

    vector_db = _vector_db(collection_name)

    search_results = vector_db.similarity_search(
        query=user_query,
        k=top_k,
    )

    if not search_results:
        logger.warning("No search results returned from Qdrant.")
        return None

    context_blocks = []

    for result in search_results:

        block = (
            "--- ADMIN METADATA (DO NOT MENTION IN OUTPUT) ---\n"
            f"Source: {result.metadata.get('source', 'Unknown')}\n"
            f"Page: {result.metadata.get('page_label', 'Unknown')}\n"
            "--- EDUCATIONAL CONTENT ---\n"
            f"{result.page_content}\n"
        )

        context_blocks.append(block)

    return "\n\n".join(context_blocks)


# API error handling
def _is_temporary_api_error(error: Exception) -> bool:

    if isinstance(error, APIConnectionError):
        return True

    if isinstance(error, APIStatusError):
        return error.status_code in (
            408,
            429,
            500,
            502,
            503,
            504,
        )

    return False


def _request_structured_response(
    user_query: str,
    system_prompt: str,
    response_schema: type[BaseModel],
    model: str,
):

    response = open_ai_client.chat.completions.parse(
        model=model,
        response_format=response_schema,
        messages=[
            {
                "role": "system",
                "content": system_prompt,
            },
            {
                "role": "user",
                "content": user_query,
            },
        ],
    )

    parsed = response.choices[0].message.parsed

    if parsed is None:
        raise ValueError(
            f"{model} returned an empty structured response."
        )

    result = (
        parsed.model_dump()
        if hasattr(parsed, "model_dump")
        else parsed
    )

    logger.info(
        "Successfully generated structured response using %s.",
        model,
    )

    return result


def _request_with_api_retries(
    user_query: str,
    system_prompt: str,
    response_schema: type[BaseModel],
    model: str,
):

    for attempt in range(1, API_RETRY_ATTEMPTS + 1):

        try:
            return _request_structured_response(
                user_query=user_query,
                system_prompt=system_prompt,
                response_schema=response_schema,
                model=model,
            )

        except Exception as error:

            if not _is_temporary_api_error(error):
                raise

            logger.warning(
                "Temporary API error from %s. Attempt %s/%s. Error: %s",
                model,
                attempt,
                API_RETRY_ATTEMPTS,
                error,
            )

            if attempt < API_RETRY_ATTEMPTS:
                time.sleep(RETRY_DELAY)

            else:
                raise


# Structured response generation with model fallback
def generate_structured_response(
    user_query: str,
    system_prompt: str,
    response_schema: type[BaseModel],
    expected_count: int | None = None,
    items_key: str | None = None,
):

    models = [
        PRIMARY_MODEL,
        FALLBACK_MODEL,
    ]

    last_error = None

    for model in models:

        logger.info("Attempting question generation with %s.", model)

        current_prompt = system_prompt

        for attempt in range(1, COUNT_RETRY_ATTEMPTS + 1):

            try:

                if expected_count is not None and items_key is not None:

                    current_prompt = (
                        system_prompt
                        + f"""

IMPORTANT QUESTION COUNT REQUIREMENT:

You must generate EXACTLY {expected_count} questions.

The response field '{items_key}' must contain exactly
{expected_count} items.

Do not generate fewer questions.
Do not generate additional questions.

Ensure every requested question is included in the response.
"""
                    )

                result = _request_with_api_retries(
                    user_query=user_query,
                    system_prompt=current_prompt,
                    response_schema=response_schema,
                    model=model,
                )

                if expected_count is not None and items_key is not None:

                    generated_items = result.get(items_key, [])

                    actual_count = len(generated_items)

                    if actual_count != expected_count:

                        logger.warning(
                            "%s returned %s items, but %s were requested.",
                            model,
                            actual_count,
                            expected_count,
                        )

                        current_prompt = (
                            system_prompt
                            + f"""

CORRECTION REQUIRED:

Your previous response did not satisfy the question count.

You returned {actual_count} questions.
The required number is EXACTLY {expected_count}.

Generate a new complete response containing exactly
{expected_count} questions in the '{items_key}' field.

Do not return the previous incomplete response.
"""
                        )

                        continue

                return result

            except Exception as error:

                last_error = error

                logger.exception(
                    "Question generation failed using %s.",
                    model,
                )

                break

    raise RuntimeError(
        "Question generation failed using both Gemini models. "
        f"Last error: {last_error}"
    )


# Bloom requirement formatting
def format_bloom_requirements(
    bloom_counts: dict[str, int],
) -> str:

    return ", ".join(
        f"{count} {level}"
        for level, count in bloom_counts.items()
        if count > 0
    )


# Main assessment generation
def generate_assessment(
    user_query: str,
    collection_name: str,
    mcq_count: int,
    subjective_count: int,
    blooms: dict[str, int],
    top_k: int = 5,
):

    mcq_blooms, subjective_blooms = allocate_bloom_counts(
        blooms=blooms,
        mcq_count=mcq_count,
        subjective_count=subjective_count,
    )

    context = retrieve_context(
        user_query=user_query,
        collection_name=collection_name,
        top_k=top_k,
    )

    if context is None:
        return None

    result = {
        "mcqs": [],
        "subjective_questions": [],
    }

    # MCQ generation
    if mcq_count > 0:

        mcq_prompt = build_mcq_prompt(
            context=context,
            blooms_requirements=format_bloom_requirements(
                mcq_blooms
            ),
            question_count=mcq_count,
        )

        mcq_result = generate_structured_response(
            user_query=user_query,
            system_prompt=mcq_prompt,
            response_schema=MCQOutput,
            expected_count=mcq_count,
            items_key="mcqs",
        )

        result["mcqs"] = mcq_result.get("mcqs", [])

        if len(result["mcqs"]) != mcq_count:
            raise ValueError(
                f"Expected {mcq_count} MCQs, but Gemini returned "
                f"{len(result['mcqs'])}."
            )

    # Subjective question generation
    if subjective_count > 0:

        subjective_prompt = build_subjective_prompt(
            context=context,
            blooms_requirements=format_bloom_requirements(
                subjective_blooms
            ),
            question_count=subjective_count,
        )

        subjective_result = generate_structured_response(
            user_query=user_query,
            system_prompt=subjective_prompt,
            response_schema=SubjectiveOutput,
            expected_count=subjective_count,
            items_key="subjective_questions",
        )

        result["subjective_questions"] = subjective_result.get(
            "subjective_questions",
            [],
        )

        if len(result["subjective_questions"]) != subjective_count:
            raise ValueError(
                f"Expected {subjective_count} subjective questions, "
                f"but Gemini returned "
                f"{len(result['subjective_questions'])}."
            )

    logger.info(
        "Assessment generated successfully. MCQs: %s | Subjective: %s",
        len(result["mcqs"]),
        len(result["subjective_questions"]),
    )

    return result
