from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models import Assessment, User
from app.schemas import (
    AssessmentDetail,
    AssessmentHistoryItem,
    SaveAssessmentRequest,
)

router = APIRouter()

_QUESTION_ROWS_SQL = """
SELECT a.id AS assessment_id, a.chapter_name, a.created_at,
       'mcq'::text AS question_type, item.ordinality::integer AS question_index,
       item.value AS question_data
FROM assessments AS a
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(a.content_json -> 'mcqs') = 'array'
         THEN a.content_json -> 'mcqs' ELSE '[]'::jsonb END
) WITH ORDINALITY AS item(value, ordinality)
WHERE a.user_id = :user_id
UNION ALL
SELECT a.id AS assessment_id, a.chapter_name, a.created_at,
       'subjective'::text AS question_type, item.ordinality::integer AS question_index,
       item.value AS question_data
FROM assessments AS a
CROSS JOIN LATERAL jsonb_array_elements(
    CASE
      WHEN jsonb_typeof(a.content_json -> 'subjective_questions') = 'array'
        THEN a.content_json -> 'subjective_questions'
      WHEN jsonb_typeof(a.content_json -> 'subjecive_questions') = 'array'
        THEN a.content_json -> 'subjecive_questions'
      ELSE '[]'::jsonb
    END
) WITH ORDINALITY AS item(value, ordinality)
WHERE a.user_id = :user_id
"""

_QUESTION_TEXT_FILTER = "jsonb_typeof(q.question_data -> 'question') = 'string' AND NULLIF(BTRIM(q.question_data ->> 'question'), '') IS NOT NULL"

@router.post('/save')
def save_assessment(
    body: SaveAssessmentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    new_assessment = Assessment(
        user_id=current_user.id,
        chapter_name=body.chapter_name,
        bloom_factors=body.bloom_factors,
        content_json=body.content_json,
    )
    db.add(new_assessment)
    db.commit()
    db.refresh(new_assessment)
    return {"status": "saved", "id": new_assessment.id}


# ─── Helper: count MCQs safely ────────────────────────────────────────────────
def _count_questions(content_json) -> int:
    if not isinstance(content_json, dict):
        return 0
    subjective = content_json.get("subjective_questions") or content_json.get("subjecive_questions", [])
    return len(content_json.get('mcqs', [])) + len(subjective)


# ─── Get assessments History ─────────────
@router.get("/history", response_model=List[AssessmentHistoryItem])
def get_history(
    current_user : User = Depends(get_current_user),
    db : Session = Depends(get_db)
):
    assessments = (
        db.query(Assessment).filter(Assessment.user_id == current_user.id).order_by(Assessment.created_at.desc()).all()
    )

    return [
        AssessmentHistoryItem(
            id = a.id,
            chapter_name=a.chapter_name,
            questions=_count_questions(a.content_json),
            created_at=a.created_at,
            status="completed",
        )
        for a in assessments
    ]


@router.get('/question-bank')
def get_question_bank(
    page: int = 1,
    page_size: int = 25,
    search: str = '',
    question_type: str = 'all',
    bloom_level: str = 'all',
    assessment_id: int | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return a bounded, user-scoped page of questions from saved assessment JSONB."""
    if page < 1:
        raise HTTPException(status_code=422, detail='Page must be at least 1.')
    page_size = max(1, min(page_size, 100))
    if question_type not in {'all', 'mcq', 'subjective'}:
        raise HTTPException(status_code=422, detail='Unsupported question type.')

    search = search.strip()
    filters = [_QUESTION_TEXT_FILTER]
    params = {
        'user_id': current_user.id,
        'search': f'%{search}%',
        'question_type': question_type,
        'bloom_level': bloom_level.strip().casefold(),
        'assessment_id': assessment_id,
    }
    if question_type != 'all':
        filters.append('q.question_type = :question_type')
    if bloom_level.strip().casefold() not in {'', 'all'}:
        filters.append("LOWER(BTRIM(COALESCE(q.question_data ->> 'bloom_level', ''))) = :bloom_level")
    if assessment_id is not None:
        filters.append('q.assessment_id = :assessment_id')
    if search:
        filters.append("(q.question_data ->> 'question' ILIKE :search OR COALESCE(q.chapter_name, '') ILIKE :search)")
    where_sql = ' AND '.join(filters)
    cte_sql = f'WITH question_rows AS ({_QUESTION_ROWS_SQL})'

    total = db.execute(
        text(f'{cte_sql} SELECT COUNT(*) FROM question_rows AS q WHERE {where_sql}'),
        params,
    ).scalar_one()
    total_questions = db.execute(
        text(f'{cte_sql} SELECT COUNT(*) FROM question_rows AS q WHERE {_QUESTION_TEXT_FILTER}'),
        {'user_id': current_user.id},
    ).scalar_one()
    total_pages = (total + page_size - 1) // page_size
    page = min(page, max(1, total_pages))
    rows = db.execute(
        text(
            f"{cte_sql} SELECT q.assessment_id, q.chapter_name, q.created_at, "
            "q.question_type, q.question_index, q.question_data "
            f"FROM question_rows AS q WHERE {where_sql} "
            'ORDER BY q.created_at DESC, q.assessment_id DESC, q.question_type, q.question_index '
            'LIMIT :limit OFFSET :offset'
        ),
        {**params, 'limit': page_size, 'offset': (page - 1) * page_size},
    ).mappings().all()

    questions = []
    for row in rows:
        data = row['question_data'] if isinstance(row['question_data'], dict) else {}
        question_type_value = row['question_type']
        question_index = row['question_index']
        explanation = data.get('explanation') or data.get('explaination')
        question_number = data.get('question_no')
        if not isinstance(question_number, (str, int, float)):
            question_number = question_index
        bloom_value = data.get('bloom_level')
        if not isinstance(bloom_value, str):
            bloom_value = None
        correct_answer = data.get('correct_answer')
        if not isinstance(correct_answer, (str, int, float)):
            correct_answer = None
        questions.append({
            'id': f"{row['assessment_id']}:{question_type_value}:{question_index}",
            'assessment_id': row['assessment_id'],
            'topic': row['chapter_name'] or 'Untitled assessment',
            'created_at': row['created_at'],
            'question_type': question_type_value,
            'question_no': question_number,
            'bloom_level': bloom_value,
            'question': data.get('question'),
            'answer_options': data.get('answer_options') if question_type_value == 'mcq' else None,
            'correct_answer': correct_answer if question_type_value == 'mcq' else None,
            'model_answer': data.get('model_answer') if question_type_value == 'subjective' and isinstance(data.get('model_answer'), str) else None,
            'explanation': explanation if isinstance(explanation, str) else None,
        })

    available = db.execute(
        text(
            f"{cte_sql} SELECT DISTINCT LOWER(BTRIM(q.question_data ->> 'bloom_level')) AS bloom_level "
            f"FROM question_rows AS q WHERE {_QUESTION_TEXT_FILTER} "
            "AND NULLIF(BTRIM(q.question_data ->> 'bloom_level'), '') IS NOT NULL"
        ),
        {'user_id': current_user.id},
    ).scalars().all()
    source_rows = db.execute(
        text(
            f"{cte_sql} SELECT q.assessment_id, q.chapter_name, MAX(q.created_at) AS created_at, COUNT(*) AS question_count "
            f"FROM question_rows AS q WHERE {_QUESTION_TEXT_FILTER} "
            'GROUP BY q.assessment_id, q.chapter_name ORDER BY MAX(q.created_at) DESC, q.assessment_id DESC'
        ),
        {'user_id': current_user.id},
    ).mappings().all()

    return {
        'questions': questions,
        'total': total,
        'total_questions': total_questions,
        'page': page,
        'page_size': page_size,
        'total_pages': total_pages,
        'available_filters': {
            'bloom_levels': available,
            'assessments': [
                {
                    'id': source['assessment_id'],
                    'topic': source['chapter_name'] or 'Untitled assessment',
                    'created_at': source['created_at'],
                    'question_count': source['question_count'],
                }
                for source in source_rows
            ],
        },
    }


@router.get('/{assessment_id}', response_model=AssessmentDetail)
def get_assessment(
    assessment_id : int,
    current_user : User = Depends(get_current_user),
    db : Session = Depends(get_db),
):
    assessment = (
        db.query(Assessment).filter(
            Assessment.id == assessment_id,
            Assessment.user_id == current_user.id,
        ).first()
    )

    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    
    return AssessmentDetail(
        id=assessment.id,
        chapter_name=assessment.chapter_name,
        content=assessment.content_json,
    )
