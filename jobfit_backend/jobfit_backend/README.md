# JobFitAnalyzer Backend
uvicorn app.main:app --reload
FastAPI + PostgreSQL backend for the JobFitAnalyzer recruitment workflow. The system is split into three main stages:

1. CV analysis: parse the resume, extract structured findings with Gemini, compute embeddings, then calculate a deterministic CV Fit Score.
2. Technical assessment: reuse stored questions first, generate only the shortage with Gemini, then grade answers in backend code.
3. Final report: assemble stored data and generate only the narrative sections with Gemini.

Important rule: Gemini is used for structured language tasks and narrative generation, but numeric scoring is owned by the backend in `app/services/scoring_engine.py`.

## Architecture overview

```mermaid
flowchart LR
  Client[Frontend / API client] --> A[FastAPI routers]
  A --> B[Service layer]
  B --> C[(PostgreSQL)]
  B --> D[Resume Parser Lambda]
  B --> E[Gemini API]
  B --> F[Embedding API]
  E --> G[Structured CV analysis]
  E --> H[MCQ generation]
  E --> I[Report narrative]
  F --> J[Semantic similarity]
  G --> K[Scoring engine]
  J --> K
  K --> C
```

## Overall flow

### 1. CV analysis flow

Request enters `POST /api/v1/analysis`.

1. The backend calls the Resume Parser Lambda wrapper.
2. The parsed resume is stored as part of a new `Candidate` and `Analysis` record.
3. Gemini is asked to return structured CV analysis only, not a score.
4. Embeddings are generated for resume text and job description and compared with cosine similarity.
5. The scoring engine combines the structured analysis and semantic similarity into the final CV Fit Score.

### 2. Assessment flow

Request enters `POST /api/v1/assessment/generate`.

1. The backend reads the matched skills from the analysis.
2. It allocates exactly 25 questions across skills.
3. It uses the question bank first.
4. If the bank is short, Gemini generates only the missing questions.
5. Questions are stored as an `Assessment` snapshot.

Request enters `POST /api/v1/assessment/submit`.

1. Answers are matched against the stored correct options.
2. The backend calculates assessment score and skill-wise accuracy.
3. If the CV Fit Score already exists, the backend computes the Final Job Fit Score.

### 3. Report flow

Request enters `GET /api/v1/report/{analysis_id}`.

1. If a report already exists, it is returned.
2. Otherwise the backend builds a report from stored analysis and assessment data.
3. Gemini is used only for recruiter recommendation, candidate recommendation, learning timeline, and the 30-day improvement plan.

## File responsibilities

### App bootstrap and infrastructure

| File | Responsibility |
|------|----------------|
| `app/main.py` | Creates the FastAPI app, registers middleware, exception handlers, routers, and health check. |
| `app/config.py` | Loads all environment-driven settings and scoring/business-rule values. |
| `app/database.py` | Defines the async SQLAlchemy engine, session factory, and request-scoped DB session dependency. |
| `app/dependencies.py` | Central dependency wiring for services used by the routers. |
| `app/exceptions.py` | Shared application errors and global FastAPI exception handlers. |
| `app/logging_config.py` | Structured logging setup. |

### Routers

| File | Responsibility |
|------|----------------|
| `app/routers/analysis.py` | Handles CV analysis creation and retrieval. Orchestrates parser, Gemini CV analysis, embeddings, and scoring. |
| `app/routers/assessment.py` | Generates the assessment and grades submitted answers. |
| `app/routers/report.py` | Builds and returns the final report. |

### Models

| File | Responsibility |
|------|----------------|
| `app/models/base.py` | Shared UUID and timestamp mixins. |
| `app/models/candidate.py` | Stores candidate identity details. |
| `app/models/analysis.py` | Main workflow record for one candidate + one job description evaluation. |
| `app/models/assessment.py` | Stores question bank items, assessments, and per-question snapshots. |
| `app/models/report.py` | Stores the final assembled report. |

### Schemas

| File | Responsibility |
|------|----------------|
| `app/schemas/common.py` | Shared API response envelope. |
| `app/schemas/resume.py` | Expected shape of parsed resume data from the Lambda. |
| `app/schemas/analysis.py` | Request/response models and CV analysis structure. |
| `app/schemas/assessment.py` | Assessment request/response models and generated MCQ schema. |
| `app/schemas/report.py` | Final report response schema. |

### Services

| File | Responsibility |
|------|----------------|
| `app/services/gemini_service.py` | The only direct Gemini client wrapper. All LLM calls go through here. |
| `app/services/resume_parser_service.py` | Resume Parser Lambda integration boundary. In the current code it is still mocked, so this is the place to swap in the real lambda call. |
| `app/services/cv_analysis_service.py` | Sends parsed resume + job description to Gemini and validates the structured CV analysis response. |
| `app/services/embedding_service.py` | Generates embeddings and computes semantic similarity. |
| `app/services/scoring_engine.py` | Computes CV Fit Score and Final Job Fit Score deterministically. |
| `app/services/question_bank_service.py` | Queries, stores, and rotates reusable MCQ items. |
| `app/services/mcq_generation_service.py` | Calls Gemini to create missing MCQs for a skill/difficulty pair. |
| `app/services/assessment_service.py` | Orchestrates assessment generation and answer submission grading. |
| `app/services/report_builder_service.py` | Builds the final report and generates only the narrative sections with Gemini. |

### Database migrations

| File | Responsibility |
|------|----------------|
| `alembic.ini` | Alembic configuration. |
| `alembic/env.py` | Alembic migration runtime setup. |
| `alembic/versions/0001_initial_schema.py` | Initial schema migration. |

## Endpoint contracts

Every endpoint returns the common envelope defined in `app/schemas/common.py`:

```json
{
  "success": true,
  "message": "optional message",
  "data": {}
}
```

### POST `/api/v1/analysis`

Request body:

```json
{
  "resume_file_url": "string",
  "job_title": "string",
  "job_description": "string"
}
```

Response data: `AnalysisResponse`

```json
{
  "id": "uuid",
  "status": "pending|cv_analyzed|assessment_generated|assessment_submitted|report_ready|failed",
  "job_title": "string",
  "candidate_name": "string",
  "cv_analysis_result": {
    "required_skills": ["string"],
    "preferred_skills": ["string"],
    "matched_skills": ["string"],
    "missing_skills": ["string"],
    "resume_health": {
      "overall_health_score": 0,
      "formatting_issues": ["string"],
      "clarity_issues": ["string"],
      "ats_compatibility_notes": "string"
    },
    "resume_section_scores": [
      {
        "section": "string",
        "score": 0,
        "notes": "string"
      }
    ],
    "experience_analysis": {
      "total_years_experience": 0,
      "relevant_years_experience": 0,
      "seniority_level": "string",
      "role_alignment_notes": "string"
    },
    "education_analysis": {
      "meets_minimum_requirement": true,
      "highest_degree": "string",
      "field_relevance_notes": "string"
    },
    "strengths": ["string"],
    "weaknesses": ["string"],
    "evaluation_rubric": [
      {
        "requirement": "string",
        "level": "critical|important|optional",
        "matched": true,
        "rationale": "string"
      }
    ]
  },
  "semantic_similarity_score": 0.0,
  "cv_fit_score": 0.0,
  "cv_fit_breakdown": {
    "semantic_similarity_score": 0.0,
    "rubric_score": 0.0,
    "skills_coverage_score": 0.0,
    "experience_score": 0.0,
    "education_score": 0.0,
    "resume_quality_score": 0.0,
    "weights_applied": {}
  }
}
```

### GET `/api/v1/analysis/{analysis_id}`

Response data: same `AnalysisResponse` shape as above.

### POST `/api/v1/assessment/generate`

Request body:

```json
{
  "analysis_id": "uuid"
}
```

Response data: `AssessmentGenerateResponse`

```json
{
  "assessment_id": "uuid",
  "analysis_id": "uuid",
  "total_questions": 25,
  "questions": [
    {
      "id": "uuid",
      "order_index": 0,
      "skill": "string",
      "difficulty": "easy|medium|hard",
      "question": "string",
      "options": ["string", "string", "string", "string"]
    }
  ]
}
```

### POST `/api/v1/assessment/submit`

Request body:

```json
{
  "analysis_id": "uuid",
  "answers": [
    {
      "question_id": "uuid",
      "selected_answer_index": 0
    }
  ]
}
```

Response data: `AssessmentSubmitResponse`

```json
{
  "assessment_id": "uuid",
  "analysis_id": "uuid",
  "assessment_score": 0.0,
  "total_correct": 0,
  "total_incorrect": 0,
  "total_questions": 25,
  "skill_wise_accuracy": [
    {
      "skill": "string",
      "correct": 0,
      "total": 0,
      "accuracy_percent": 0.0
    }
  ]
}
```

### GET `/api/v1/report/{analysis_id}`

Response data: `ReportResponse`

```json
{
  "analysis_id": "uuid",
  "candidate_summary": {
    "full_name": "string",
    "email": "string",
    "job_title_applied": "string",
    "seniority_level": "string"
  },
  "cv_analysis_section": {},
  "assessment_analysis_section": {},
  "score_deduction_report": {
    "entries": [],
    "max_possible_points": 0,
    "points_earned": 0
  },
  "resume_health": {},
  "skill_gap_analysis": {
    "missing_critical_skills": [],
    "missing_important_skills": [],
    "missing_optional_skills": []
  },
  "cv_fit_score": 0.0,
  "assessment_score": 0.0,
  "final_job_fit_score": 0.0,
  "recruiter_recommendation": "string",
  "candidate_recommendation": "string",
  "learning_timeline": [
    {
      "skill": "string",
      "estimated_weeks": 0,
      "resources": ["string"]
    }
  ],
  "improvement_plan_30_day": [
    {
      "day_range": "string",
      "focus_area": "string",
      "action_items": ["string"]
    }
  ]
}
```

## LLM usage boundaries

Gemini is used in three places only:

1. `app/services/cv_analysis_service.py` for structured CV understanding.
2. `app/services/mcq_generation_service.py` for shortfall MCQ generation.
3. `app/services/report_builder_service.py` for narrative report sections.

The backend itself owns:

1. Database persistence.
2. Embedding similarity.
3. All numeric score calculations.
4. Assessment grading.
5. Response validation and error handling.

## Current Lambda note

`app/services/resume_parser_service.py` is still a mocked integration point in this branch. The real lambda call is already outlined there, but commented out. That file is the only place you should replace when you want to connect the actual Resume Parser Lambda.

## Configuration

Required environment variables come from `app/config.py`.

Minimum important settings:

- `DATABASE_URL`
- `DATABASE_URL_SYNC`
- `GEMINI_API_KEY`
- `RESUME_PARSER_URL`
- `RESUME_PARSER_API_KEY`

Useful tunables:

- `CV_FIT_WEIGHT`
- `ASSESSMENT_WEIGHT`
- `CRITICAL_REQUIREMENT_WEIGHT`
- `IMPORTANT_REQUIREMENT_WEIGHT`
- `OPTIONAL_REQUIREMENT_WEIGHT`
- `ASSESSMENT_TOTAL_QUESTIONS`
- `ASSESSMENT_MEDIUM_RATIO`
- `ASSESSMENT_EASY_RATIO`

## Local development

```bash
python -m venv venv
venv\\Scripts\\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

## Suggested testing flow

1. Call `POST /api/v1/analysis` with a sample resume URL and job description.
2. Call `POST /api/v1/assessment/generate` using the returned `analysis_id`.
3. Call `POST /api/v1/assessment/submit` with the generated question ids.
4. Call `GET /api/v1/report/{analysis_id}` and confirm the final report is produced.

## Database

`Analysis` is the main workflow entity. It links the candidate, CV analysis output, assessment score, and final report.

The status lifecycle is:

`pending -> cv_analyzed -> assessment_generated -> assessment_submitted -> report_ready`

## Notes for frontend integration

1. Keep the request bodies exactly aligned with the schemas in `app/schemas/*.py`.
2. Use the API envelope fields `success`, `message`, and `data` consistently.
3. Treat the backend as the source of truth for scores.
4. Do not calculate CV or final fit scores in the frontend.
5. Expect stable validation errors if the request body does not match schema.