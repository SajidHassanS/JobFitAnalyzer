
"""
Resume Parser Service.

For now, this service uses a MOCK response that matches the structure
of the real Resume Parser Lambda response.

Later, when the real Lambda is connected, only this service needs
to be changed. The rest of the analysis workflow can remain the same.
"""

from app.logging_config import get_logger
from app.schemas.resume import ParsedResume

logger = get_logger(__name__)


class ResumeParserClient:
    """
    Resume Parser client.

    Currently:
        Uses a mock response that has the same structure as the
        actual Resume Parser Lambda response.

    Later:
        Replace the mock response with an HTTP call to the real Lambda.
    """

    def __init__(self) -> None:
        pass

    async def parse_resume(self, resume_file_url: str) -> ParsedResume:
        """
        Mock the response from the real Resume Parser Lambda.

        The mock response follows the actual Lambda structure:

        {
            "request_id": "...",
            "tool_name": "...",
            "status": "success",
            "result": {
                "cv_content": {...},
                "ats_analysis": {...}
            }
        }

        We then convert the Lambda response into our internal
        ParsedResume schema.

        The resume_file_url is currently ignored because we are
        not actually uploading or parsing a resume yet.
        """

        logger.info(
            "mock_resume_parser_used",
            resume_file_url=resume_file_url,
        )

        # ---------------------------------------------------------
        # 1. MOCK RESPONSE
        # ---------------------------------------------------------
        # This represents exactly what the real Lambda returns.
        # In the future, this dictionary will be replaced by the
        # actual HTTP response from the Lambda.
        # ---------------------------------------------------------

        lambda_response = {
            "request_id": "req-12345",
            "tool_name": "ai-cv-scanner",
            "tool_version": "0.1.0",
            "status": "success",
            "result": {
                "cv_content": {
                    "personal_information": {
                        "full_name": "Your Name",
                        "email": "example@gmail.com",
                        "phone": "+1 2345 6789",
                        "location": "#1 road, city/state-0011",
                        "links": [],
                    },
                    "professional_summary": (
                        "I am a software engineer with experience in a variety "
                        "of programming languages and a track record of "
                        "delivering high-quality code. I am skilled in "
                        "problem-solving and have a strong background in "
                        "computer science. I am a strong communicator and "
                        "enjoy working collaboratively with others."
                    ),
                    "work_experience": [
                        {
                            "job_title": "Senior Software Developer",
                            "company": "Company",
                            "location": "Country",
                            "start_date": "January 2022",
                            "end_date": "December 2023",
                            "description": (
                                "Developed and maintained software using Java, "
                                "Python, and C++. Led cross-functional teams "
                                "to deliver successful software projects. "
                                "write a work experience of a senior software "
                                "engineer in bullet points"
                            ),
                        },
                        {
                            "job_title": "Web Developer",
                            "company": "Company",
                            "location": "Country",
                            "start_date": "January 2021",
                            "end_date": "December 2021",
                            "description": (
                                "Developed and maintained various web "
                                "applications using languages such as HTML, "
                                "CSS, JavaScript, and PHP. Worked with "
                                "cross-functional teams to gather requirements "
                                "and design user interfaces."
                            ),
                        },
                    ],
                    "education": [
                        {
                            "degree": "Master of Science",
                            "field_of_study": "Software Engineering",
                            "institution": "XYX University",
                            "location": "Bangalore",
                            "graduation_date": "December 2020",
                            "description": None,
                        },
                        {
                            "degree": "Bachelor of Science",
                            "field_of_study": "Computer Science",
                            "institution": "XYX University",
                            "location": "Bangalore",
                            "graduation_date": "December 2018",
                            "description": None,
                        },
                    ],
                    "skills": {
                        "technical": [
                            "SQL Database Management",
                            "Linux/Unix Command line",
                            "Python",
                            "C++",
                            "JAVA",
                        ],
                        "soft": [
                            "Problem-solving",
                            "Communication",
                            "Collaboration",
                        ],
                    },
                    "projects": [],
                    "certifications": [],
                    "awards_and_honors": [],
                    "languages": [
                        "English: Proficient",
                        "Hindi: Proficient",
                    ],
                },
                "ats_analysis": {
                    "ats_score": 55,
                    "feedback": [
                        (
                            "The resume contains obvious placeholder text such "
                            "as 'Your Name', 'Company - Country', and a literal "
                            "prompt instruction 'write a work experience of a "
                            "senior software engineer in bullet points'. These "
                            "must be replaced with actual professional details."
                        ),
                        (
                            "The work experience descriptions are generic and "
                            "lack quantifiable metrics (e.g., percentages, "
                            "revenue, scale of projects) to demonstrate impact."
                        ),
                        (
                            "The two-column layout and inclusion of a profile "
                            "picture can cause parsing errors in older "
                            "Applicant Tracking Systems (ATS)."
                        ),
                    ],
                    "weak_points": [
                        "Presence of placeholder text and template instructions.",
                        "No quantifiable achievements or metrics in the work experience section.",
                        "Missing professional links (e.g., LinkedIn, GitHub portfolio).",
                        "Use of a two-column layout and profile image which is not ATS-friendly.",
                    ],
                    "strong_points": [
                        "Clear education section with relevant degrees (Master's and Bachelor's).",
                        "Good list of core technical skills (Python, Java, SQL, C++).",
                        "Clean, readable typography and logical section headers.",
                    ],
                    "keywords_identified": [
                        "Software Engineer",
                        "Web Developer",
                        "Java",
                        "Python",
                        "C++",
                        "SQL Database Management",
                        "Linux/Unix Command line",
                        "HTML",
                        "CSS",
                        "JavaScript",
                        "PHP",
                    ],
                    "missing_keywords": [
                        "Git",
                        "Docker",
                        "AWS",
                        "Agile",
                        "Scrum",
                        "REST APIs",
                        "CI/CD",
                        "Unit Testing",
                    ],
                },
            },
            "error": None,
            "metadata": {
                "duration_ms": 13075,
                "model_name": None,
                "model_version": None,
                "cold_start": True,
            },
        }

        # ---------------------------------------------------------
        # 2. GET THE ACTUAL RESUME DATA FROM LAMBDA RESPONSE
        # ---------------------------------------------------------

        result = lambda_response["result"]
        cv_content = result["cv_content"]
        ats_analysis = result["ats_analysis"]

        # ---------------------------------------------------------
        # 3. CONVERT LAMBDA RESPONSE TO OUR INTERNAL ParsedResume
        # ---------------------------------------------------------

        # Lambda has technical + soft skills as separate lists.
        # Our ParsedResume schema expects one flat List[str].
        skills = (
            cv_content["skills"].get("technical", [])
            + cv_content["skills"].get("soft", [])
        )

        # Lambda uses "job_title".
        # Our internal schema uses "title".
        work_experience = []

        for experience in cv_content["work_experience"]:
            start_date = experience.get("start_date")
            end_date = experience.get("end_date")

            work_experience.append(
                {
                    "company": experience.get("company", ""),
                    "title": experience.get("job_title", ""),
                    "start_date": start_date,
                    "end_date": end_date,
                    "is_current": end_date is None,
                    "description": experience.get("description"),
                    "responsibilities": [],
                }
            )

        # Lambda returns graduation_date.
        # Our internal schema currently uses end_date.
        education = []

        for education_item in cv_content["education"]:
            education.append(
                {
                    "institution": education_item.get("institution", ""),
                    "degree": education_item.get("degree", ""),
                    "field_of_study": education_item.get("field_of_study"),
                    "start_date": None,
                    "end_date": education_item.get("graduation_date"),
                }
            )

        # ---------------------------------------------------------
        # 4. BUILD OUR INTERNAL ParsedResume OBJECT
        # ---------------------------------------------------------

        parsed_resume = ParsedResume.model_validate(
            {
                "personal_information": {
                    "full_name": cv_content["personal_information"]["full_name"],
                    "email": cv_content["personal_information"].get("email"),
                    "phone": cv_content["personal_information"].get("phone"),
                    "location": cv_content["personal_information"].get("location"),
                    "linkedin": None,
                    "portfolio": None,
                },
                "skills": skills,
                "work_experience": work_experience,
                "education": education,
                "projects": cv_content.get("projects", []),
                "certifications": cv_content.get("certifications", []),
                "ats_analysis": {
                    "ats_score": ats_analysis.get("ats_score"),
                    "formatting_issues": ats_analysis.get("feedback", []),
                    "keyword_density": {
                        "keywords_identified": ats_analysis.get(
                            "keywords_identified", []
                        ),
                        "missing_keywords": ats_analysis.get(
                            "missing_keywords", []
                        ),
                        "strong_points": ats_analysis.get(
                            "strong_points", []
                        ),
                        "weak_points": ats_analysis.get(
                            "weak_points", []
                        ),
                    },
                },
                "raw_text": cv_content.get("professional_summary", ""),
            }
        )

        logger.info(
            "mock_resume_parser_completed",
            candidate_name=parsed_resume.personal_information.full_name,
        )

        return parsed_resume


def get_resume_parser_client() -> ResumeParserClient:
    """FastAPI dependency factory."""
    return ResumeParserClient()

