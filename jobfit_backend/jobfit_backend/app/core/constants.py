"""Cross-cutting constants. Business-rule *values* live in Settings (env
configurable); this module holds fixed labels/keys that aren't meant to be
tuned per-deployment."""

RUBRIC_LEVELS = ("critical", "important", "optional")
DIFFICULTY_LEVELS = ("easy", "medium", "hard")

RESUME_SECTIONS = (
    "personal_information",
    "skills",
    "work_experience",
    "education",
    "projects",
    "certifications",
)

# Cache namespace prefixes (used if/when a cache layer is added).
CACHE_NS_EMBEDDING = "embedding"
CACHE_NS_QUESTION_BANK = "question_bank"
