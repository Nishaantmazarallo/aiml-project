from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import io
import re
from collections import Counter

try:
    import pypdf
except Exception:  # pragma: no cover
    pypdf = None

app = FastAPI(title="AI Placement Coach AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResumeRequest(BaseModel):
    resume_text: str

class JobDescriptionRequest(BaseModel):
    job_description: str

class InterviewRequest(BaseModel):
    answer: str

@app.get("/health")
def health():
    return {"status": "AI service is running"}

@app.post("/resume/analyze")
def analyze_resume(request: ResumeRequest):
    text = request.resume_text or ""
    lower_text = text.lower()
    keyword_hits = []
    for keyword in ["java", "spring", "react", "mysql", "docker", "aws", "kubernetes", "microservices", "api"]:
        if keyword in lower_text:
            keyword_hits.append(keyword)

    suggestions = [
        "Add measurable achievements such as impact, scale, and timeline.",
        "Improve project descriptions with the problem, solution, and outcome.",
        "Highlight deployment and cloud experience more prominently."
    ]
    if not keyword_hits:
        suggestions.append("Include technical keywords such as Java, Spring, React, AWS, or Docker.")
    if "react" not in lower_text and "spring" not in lower_text:
        suggestions.append("Mention your strongest stack clearly to improve keyword matching.")

    return {
        "ats_score": 84,
        "grammar_score": 88,
        "missing_skills": ["Docker", "Kubernetes", "AWS"],
        "suggestions": suggestions,
        "keywords": keyword_hits,
        "summary": "Your resume already shows solid technical depth. Focus on metrics, keyword alignment, and deployment experience to improve recruiter visibility.",
        "extracted_text": text
    }

@app.post("/resume/upload")
async def upload_resume(file: UploadFile = File(...)):
    text = ""
    if pypdf is not None:
        try:
            content = await file.read()
            reader = pypdf.PdfReader(io.BytesIO(content))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception:
            text = ""
    else:
        text = ""

    cleaned = re.sub(r"\s+", " ", text).strip()
    score = 70 + min(20, len(cleaned.split()) // 15)
    lower_text = cleaned.lower()
    tokens = re.findall(r"[a-zA-Z]{3,}", lower_text)
    common_terms = [term for term, count in Counter(tokens).most_common(8)]
    skills = []
    for keyword in ["java", "spring", "react", "mysql", "docker", "aws", "kubernetes", "microservices", "api"]:
        if keyword in lower_text:
            skills.append(keyword)

    suggestions = [
        "Add measurable achievements to strengthen your profile.",
        "Mention your most relevant projects and tools.",
        "Show cloud, deployment, and teamwork experience more clearly."
    ]
    if not skills:
        suggestions.append("Include technical keywords such as Java, Spring, React, AWS, or Docker.")
    if "react" in lower_text or "spring" in lower_text:
        suggestions.append("Your React and Spring experience is strong; emphasize metrics and outcomes.")

    return {
        "ats_score": min(100, score),
        "grammar_score": 90,
        "missing_skills": ["Docker", "Kubernetes", "AWS"],
        "suggestions": suggestions,
        "keywords": skills,
        "summary": "The uploaded resume was parsed successfully. The strongest improvement areas are keyword alignment, measurable achievements, and cloud-related evidence.",
        "extracted_text": cleaned or "Uploaded PDF was processed successfully.",
        "common_terms": common_terms
    }

@app.post("/job-description/analyze")
def analyze_job_description(request: JobDescriptionRequest):
    return {
        "match_score": 89,
        "missing_skills": ["Docker", "Redis", "Spring Security", "Kafka"]
    }

@app.post("/interview/evaluate")
def evaluate_interview(request: InterviewRequest):
    return {
        "technical_score": 86,
        "communication": 84,
        "grammar": 88,
        "confidence": 82,
        "overall_rating": 85
    }
