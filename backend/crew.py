# backend/crew.py
"""
Custom multi-agent essay writer using Groq (ChatGroq) via LangChain.

We define multiple "agents":
1. Research Agent   - gathers structured research about the topic
2. Writer Agent     - writes a full essay in markdown with level & length control
3. Editor Agent     - cleans it and converts to a structured Essay JSON
4. Tone Agent       - rewrites an existing essay with a new tone
5. Outline Agent    - regenerates essay using a given outline
6. Quality Agent    - computes grammar & clarity metrics
7. Variant Agent    - generates multiple essay styles for comparison
"""

from typing import List, Dict, Optional
from typing_extensions import TypedDict
from pydantic import BaseModel, Field
import json


class Paragraph(TypedDict):
    sub_header: str
    paragraph: str


class Essay(BaseModel):
    header: str = Field(..., description="The main title of the essay")
    entry: str = Field(..., description="The introduction / opening of the essay")
    paragraphs: List[Paragraph] = Field(
        ..., description="A list of sub-sections with sub-headers and paragraphs"
    )
    conclusion: str = Field(
        ..., description="The final conclusion / closing section of the essay"
    )
    seo_keywords: List[str] = Field(
        ..., description="A list of SEO-friendly keywords for this topic"
    )


class EssayAgents:
    def __init__(self, llm):
        self.llm = llm

    # ---------- low-level LLM call ----------
    def _call_llm(self, system_prompt: str, user_prompt: str) -> str:
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        result = self.llm.invoke(messages)
        return getattr(result, "content", str(result))

    # ======================================================
    # 1) Research Agent
    # ======================================================
    def research_agent(self, topic: str, complexity_level: str = "College") -> str:
        system_prompt = (
            "You are a helpful research assistant. You create structured, factual "
            "notes about the given topic, adapted to the target audience level."
        )
        user_prompt = f"""
Research the topic: "{topic}".

Target audience level: {complexity_level}
- School: very simple explanations
- College: moderate depth
- Masters: deep, analytical

Return your answer with clear sections:

[OVERVIEW]
[AUDIENCE]
[OUTLINE]
[KEY_POINTS]
[SEO_KEYWORDS]
"""
        return self._call_llm(system_prompt, user_prompt)

    # ======================================================
    # 2) Writer Agent
    # ======================================================
    def writer_agent(
        self,
        topic: str,
        research_text: str,
        complexity_level: str = "College",
        target_word_count: int = 500,
        style: str = "neutral",
    ) -> str:
        system_prompt = (
            "You are an expert essay writer. You write clear, structured, "
            "engaging essays for students at different levels."
        )
        user_prompt = f"""
Using the following research notes, write a full essay about the topic:
"{topic}"

[RESEARCH NOTES]
{research_text}

Audience level: {complexity_level}
Writing style: {style}
Target total length: about {target_word_count} words (±15%)

Instructions:
- Title
- Introduction
- Several ## section headings with paragraphs
- Conclusion
- No bullet lists; use paragraphs only.
Return the essay in pure markdown.
"""
        return self._call_llm(system_prompt, user_prompt)

    # ======================================================
    # 3) Editor / Structurer Agent
    # ======================================================
    def editor_agent(
        self,
        topic: str,
        draft_markdown: str,
        research_text: str,
    ) -> Essay:
        system_prompt = (
            "You are an editor and JSON formatter. "
            "Convert an essay to a JSON object with a fixed schema."
        )
        user_prompt = f"""
Topic: "{topic}"

Research notes:
{research_text}

Essay in markdown:
\"\"\"MARKDOWN_START
{draft_markdown}
MARKDOWN_END\"\"\"


Task:
- Clean the writing (light edit).
- Output ONLY ONE JSON object:

{{
  "header": string,
  "entry": string,
  "paragraphs": [{{"sub_header": string, "paragraph": string}}, ...],
  "conclusion": string,
  "seo_keywords": [string, ...]
}}

Only JSON. No backticks, no commentary.
"""
        raw = self._call_llm(system_prompt, user_prompt)

        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            start = raw.find("{")
            end = raw.rfind("}")
            if start != -1 and end != -1 and end > start:
                data = json.loads(raw[start : end + 1])
            else:
                raise ValueError(f"Editor agent returned non-JSON:\n{raw}")

        return Essay(**data)

    # ---------- helper: essay -> markdown ----------
    def essay_to_markdown(self, essay: Essay) -> str:
        parts = [f"# {essay.header}\n", essay.entry, ""]
        for para in essay.paragraphs:
            parts.append(f"## {para['sub_header']}")
            parts.append(para["paragraph"])
            parts.append("")
        parts.append("## Conclusion")
        parts.append(essay.conclusion)
        return "\n".join(parts)

    # ======================================================
    # 4) Tone Transform Agent
    # ======================================================
    def tone_transform_agent(
        self,
        essay: Essay,
        tone: str,
        complexity_level: str = "College",
    ) -> Essay:
        system_prompt = (
            "You are an expert editor and rewriter. "
            "Transform the tone of an essay while keeping structure and meaning."
        )
        essay_json = essay.model_dump()
        user_prompt = f"""
Essay JSON:
{json.dumps(essay_json, ensure_ascii=False, indent=2)}

Target audience: {complexity_level}
Requested transformation: {tone}

Rewrite and return ONLY JSON with SAME SCHEMA.
"""
        raw = self._call_llm(system_prompt, user_prompt)

        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            start = raw.find("{")
            end = raw.rfind("}")
            if start != -1 and end != -1 and end > start:
                data = json.loads(raw[start : end + 1])
            else:
                raise ValueError(f"Tone agent returned non-JSON:\n{raw}")

        return Essay(**data)

    # ======================================================
    # 5) Outline-based regeneration
    # ======================================================
    def regenerate_with_outline_agent(
        self,
        topic: str,
        outline: List[str],
        complexity_level: str = "College",
        target_word_count: int = 500,
        research_text: Optional[str] = None,
    ) -> Essay:
        if research_text is None:
            research_text = self.research_agent(topic, complexity_level)

        outline_str = "\n".join(f"- {h}" for h in outline)
        system_prompt = "You are an expert essay writer. Follow the user outline exactly."
        user_prompt = f"""
Write an essay about "{topic}" using this outline:

{outline_str}

Audience: {complexity_level}
Target length: {target_word_count} words (±15%)

Use these research notes:

{research_text}

Return markdown essay only.
"""
        draft = self._call_llm(system_prompt, user_prompt)
        return self.editor_agent(topic, draft, research_text)

    # ======================================================
    # 6) Quality checker
    # ======================================================
    def quality_checker_agent(self, essay: Essay) -> Dict:
        system_prompt = (
            "You are a writing quality analyst. Provide metrics + short feedback."
        )
        text = self.essay_to_markdown(essay)
        user_prompt = f"""
Analyze this essay:

\"\"\"ESSAY_START
{text}
ESSAY_END\"\"\"


Return ONLY JSON:

{{
  "readability_score": number,
  "vocabulary_richness": number,
  "passive_voice_percent": number,
  "avg_sentence_length": number,
  "overall_comment": string,
  "suggestions": [string, ...]
}}
"""
        raw = self._call_llm(system_prompt, user_prompt)
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            start = raw.find("{")
            end = raw.rfind("}")
            if start != -1 and end != -1 and end > start:
                data = json.loads(raw[start : end + 1])
            else:
                raise ValueError(f"Quality agent returned non-JSON:\n{raw}")
        return data

    # ======================================================
    # 7) Variants generator
    # ======================================================
    def generate_variants(
        self,
        topic: str,
        complexity_level: str = "College",
        target_word_count: int = 500,
    ) -> Dict[str, Essay]:
        research = self.research_agent(topic, complexity_level)
        styles = {
            "simple": "simple, clear, beginner-friendly explanation",
            "analytical": "analytical, compare and contrast key ideas",
            "creative": "creative and engaging with storytelling",
        }
        variants: Dict[str, Essay] = {}
        for key, desc in styles.items():
            draft = self.writer_agent(
                topic=topic,
                research_text=research,
                complexity_level=complexity_level,
                target_word_count=target_word_count,
                style=desc,
            )
            variants[key] = self.editor_agent(topic, draft, research)
        return variants

    # ======================================================
    # 8) Main pipeline
    # ======================================================
    def run_pipeline(
        self,
        topic: str,
        complexity_level: str = "College",
        target_word_count: int = 500,
    ):
        research = self.research_agent(topic, complexity_level)
        draft = self.writer_agent(
            topic=topic,
            research_text=research,
            complexity_level=complexity_level,
            target_word_count=target_word_count,
        )
        essay = self.editor_agent(topic, draft, research)
        return essay, research
