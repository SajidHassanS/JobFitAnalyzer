"""
CV Analysis service.

Sends the parsed resume + job description to Gemini and returns a
structured, NON-scored analysis: required/preferred/matched/missing
skills, resume health, section scores, experience/education analysis,
strengths/weaknesses, and an evaluation rubric (critical/important/
optional per requirement). Gemini never computes a numeric fit score —
that is the Scoring Engine's job.
"""
import json

from pydantic import ValidationError

from app.exceptions import  GeminiServiceError
from app.logging_config import get_logger
from app.schemas.analysis import CVAnalysisResult
from app.schemas.resume import ParsedResume
from app.services.gemini_service import GeminiService

logger = get_logger(__name__)

_SYSTEM_PROMPT = """You are a senior technical recruiter and resume analyst.

You will be given a candidate's parsed resume (as JSON) and a job description.

Your task is to produce a structured analysis ONLY. You must NOT calculate \
or return any numeric fit score, match percentage, or overall rating. Scoring \
is handled entirely by a separate backend engine.

Return ONLY a single valid JSON object (no markdown fences, no commentary, \
no preamble) with EXACTLY this shape:

{
  "required_skills": [string],
  "preferred_skills": [string],
  "matched_skills": [string],
  "missing_skills": [string],
   # Job Description vs Resume keyword comparison
    matched_keywords: List[str]
    missing_keywords: List[str]
  "resume_health": {
    "overall_health_score": int (0-100, a qualitative completeness/clarity score, NOT a fit score),
    "formatting_issues": [string],
    "clarity_issues": [string],
    "ats_compatibility_notes": string
  },
  "resume_section_scores": [
    {"section": string, "score": int (0-100), "notes": string}
  ],
  "experience_analysis": {
    "total_years_experience": number|null,
    "relevant_years_experience": number|null,
    "seniority_level": string,
    "role_alignment_notes": string
  },
  "education_analysis": {
    "meets_minimum_requirement": boolean,
    "highest_degree": string|null,
    "field_relevance_notes": string
  },
  "strengths": [string],
  "weaknesses": [string],
    "strengths": [string],
  "weaknesses": [string],
  "evaluation_rubric": [
    {
      "requirement": string,
      "level": "critical" | "important" | "optional",
      "matched": boolean,
      "rationale": string
    }
  ]
}

KEYWORD MATCHING:

Compare the JOB DESCRIPTION directly against the candidate's PARSED RESUME.

"matched_keywords" must contain important keywords and phrases that appear
in the job description and are also explicitly present or clearly represented
in the candidate's resume.

"missing_keywords" must contain important keywords and phrases that appear
in the job description but are not present or clearly represented in the
candidate's resume.

This must be a direct JOB DESCRIPTION vs RESUME comparison.

Do NOT use the resume parser's ATS analysis fields such as
"keywords_identified" or "missing_keywords" for this comparison.

Focus on meaningful technical skills, technologies, frameworks, tools,
methodologies, certifications, and domain-specific terms.

Avoid generic words such as "team", "work", and "experience".
Avoid duplicate keywords.

Classify EVERY distinct requirement extracted from the job description into \
the evaluation_rubric with a level of critical, important, or optional based \
on how the job description phrases it (e.g. "must have" / "required" -> \
critical; "should have" / "strongly preferred" -> important; "nice to have" \
/ "bonus" -> optional).
"""


class CVAnalysisService:
    def __init__(self, gemini_service: GeminiService) -> None:
        self._gemini = gemini_service

    @staticmethod
    def _build_user_prompt(parsed_resume: ParsedResume, job_description: str) -> str:
        resume_json = json.dumps(parsed_resume.model_dump(mode="json"), ensure_ascii=False)
        return (
            f"PARSED RESUME JSON:\n{resume_json}\n\n"
            f"JOB DESCRIPTION:\n{job_description}\n\n"
            "Produce the structured JSON analysis as instructed."
        )

    async def analyze(self, parsed_resume: ParsedResume, job_description: str) -> CVAnalysisResult:
        user_prompt = self._build_user_prompt(parsed_resume, job_description)

        raw_json = await self._gemini.generate_json(_SYSTEM_PROMPT, user_prompt, max_tokens=4096)

        try:
            return CVAnalysisResult.model_validate(raw_json)
        except ValidationError as exc:
            logger.error("cv_analysis_schema_validation_failed", errors=exc.errors())
            raise GeminiServiceError(
                "Gemini's CV analysis response did not match the expected schema",
                details={"errors": exc.errors()},
            ) from exc


def get_cv_analysis_service(gemini_service: GeminiService) -> CVAnalysisService:
    return CVAnalysisService(gemini_service)
