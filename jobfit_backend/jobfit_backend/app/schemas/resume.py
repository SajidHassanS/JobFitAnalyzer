"""
Schemas for the structured JSON returned by the existing Resume Parser
Lambda. We only integrate with this service — these models exist to
validate/type the response we receive, not to reimplement parsing.
"""
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class PersonalInformation(BaseModel):
    model_config = ConfigDict(extra="allow")

    full_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    portfolio: Optional[str] = None


class WorkExperienceItem(BaseModel):
    model_config = ConfigDict(extra="allow")

    company: str
    title: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    is_current: bool = False
    description: Optional[str] = None
    responsibilities: List[str] = []


class EducationItem(BaseModel):
    model_config = ConfigDict(extra="allow")

    institution: str
    degree: str
    field_of_study: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None


class ProjectItem(BaseModel):
    model_config = ConfigDict(extra="allow")

    name: str
    description: Optional[str] = None
    technologies: List[str] = []
    url: Optional[str] = None


class CertificationItem(BaseModel):
    model_config = ConfigDict(extra="allow")

    name: str
    issuer: Optional[str] = None
    issue_date: Optional[str] = None


class ATSAnalysis(BaseModel):
    model_config = ConfigDict(extra="allow")

    ats_score: Optional[float] = None
    formatting_issues: List[str] = []
    keyword_density: Optional[dict] = None


class ParsedResume(BaseModel):
    """Full structured payload returned by the Resume Parser Lambda."""

    model_config = ConfigDict(extra="allow")

    personal_information: PersonalInformation
    skills: List[str] = []
    work_experience: List[WorkExperienceItem] = []
    education: List[EducationItem] = []
    projects: List[ProjectItem] = []
    certifications: List[CertificationItem] = []
    ats_analysis: Optional[ATSAnalysis] = None
    raw_text: Optional[str] = None
