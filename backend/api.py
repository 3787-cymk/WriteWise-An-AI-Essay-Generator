# backend/api.py
import os
from pathlib import Path
from dotenv import load_dotenv

# ---- Load ENV safely (reload-proof) ----
env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path, override=True)

groq_key = os.getenv("GROQ_API_KEY")
print("DEBUG GROQ KEY:", groq_key)

if not groq_key:
    raise RuntimeError("GROQ_API_KEY is not set. Check backend/.env")
from typing import List, Optional, Dict
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_groq import ChatGroq
from crew import EssayAgents, Essay

def init_llm() -> ChatGroq:
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key:
        raise RuntimeError("GROQ_API_KEY is not set.")
    return ChatGroq(
        groq_api_key=groq_api_key,
        model_name="llama-3.1-8b-instant",
        temperature=0.7,
    )

llm = init_llm()
agents = EssayAgents(llm=llm)

app = FastAPI(title="Essay Generator API")

# CORS so frontend can call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:8081",
        "http://127.0.0.1:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Pydantic request/response models ----

class GenerateEssayRequest(BaseModel):
    topic: str
    complexityLevel: str = "College"
    targetWordCount: int = 500
    generateVariants: bool = False

class EssayResponse(BaseModel):
    essay: Essay
    variants: Optional[Dict[str, Essay]] = None

class ToneTransformRequest(BaseModel):
    essay: Essay
    tone: str
    complexityLevel: str = "College"

class OutlineRegenerateRequest(BaseModel):
    topic: str
    outline: List[str]
    complexityLevel: str = "College"
    targetWordCount: int = 500

class QualityRequest(BaseModel):
    essay: Essay

class QualityResponse(BaseModel):
    readability_score: float
    vocabulary_richness: float
    passive_voice_percent: float
    avg_sentence_length: float
    overall_comment: str
    suggestions: List[str]

class VariantsRequest(BaseModel):
    topic: str
    complexityLevel: str = "College"
    targetWordCount: int = 500

class VariantsResponse(BaseModel):
    simple: Essay
    analytical: Essay
    creative: Essay

# ---- Endpoints ----

@app.post("/api/essay/generate", response_model=EssayResponse)
def generate_essay(payload: GenerateEssayRequest):
    try:
        print(f"Generating essay for topic: {payload.topic}")
        essay, _research = agents.run_pipeline(
            topic=payload.topic,
            complexity_level=payload.complexityLevel,
            target_word_count=payload.targetWordCount,
        )
        variants = None
        if payload.generateVariants:
            variants = agents.generate_variants(
                topic=payload.topic,
                complexity_level=payload.complexityLevel,
                target_word_count=payload.targetWordCount,
            )
        return EssayResponse(essay=essay, variants=variants)
    except Exception as e:
        print(f"Error generating essay: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating essay: {str(e)}")


@app.post("/api/essay/tone-transform", response_model=EssayResponse)
def tone_transform(payload: ToneTransformRequest):
    try:
        new_essay = agents.tone_transform_agent(
            essay=payload.essay,
            tone=payload.tone,
            complexity_level=payload.complexityLevel,
        )
        return EssayResponse(essay=new_essay, variants=None)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/essay/regenerate-outline", response_model=EssayResponse)
def regenerate_outline(payload: OutlineRegenerateRequest):
    if not payload.outline:
        raise HTTPException(status_code=400, detail="Outline must not be empty.")
    try:
        new_essay = agents.regenerate_with_outline_agent(
            topic=payload.topic,
            outline=payload.outline,
            complexity_level=payload.complexityLevel,
            target_word_count=payload.targetWordCount,
        )
        return EssayResponse(essay=new_essay, variants=None)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/essay/quality", response_model=QualityResponse)
def quality(payload: QualityRequest):
    try:
        metrics = agents.quality_checker_agent(essay=payload.essay)
        return QualityResponse(**metrics)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/essay/variants", response_model=VariantsResponse)
def generate_variants(payload: VariantsRequest):
    try:
        variants = agents.generate_variants(
            topic=payload.topic,
            complexity_level=payload.complexityLevel,
            target_word_count=payload.targetWordCount,
        )
        return VariantsResponse(
            simple=variants["simple"],
            analytical=variants["analytical"],
            creative=variants["creative"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
