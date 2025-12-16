const API_BASE = 'http://localhost:8000/api';

export interface EssayParagraph {
  sub_header: string;
  paragraph: string;
}

export interface Essay {
  header: string;
  entry: string;
  paragraphs: EssayParagraph[];
  conclusion: string;
  seo_keywords: string[];
}

export interface QualityMetrics {
  readability_score: number;
  vocabulary_richness: number;
  passive_voice_percent: number;
  avg_sentence_length: number;
  overall_comment: string;
  suggestions: string[];
}

export interface EssayVariants {
  simple: Essay;
  analytical: Essay;
  creative: Essay;
}

// Generate essay
export async function generateEssay(params: {
  topic: string;
  complexityLevel: string;
  targetWordCount: number;
  generateVariants: boolean;
}): Promise<{ essay: Essay; variants?: EssayVariants }> {
  const response = await fetch(`${API_BASE}/essay/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to generate essay');
  }

  return response.json();
}

// Transform essay tone
export async function transformTone(params: {
  essay: Essay;
  tone: string;
  complexityLevel: string;
}): Promise<{ essay: Essay }> {
  const response = await fetch(`${API_BASE}/essay/tone-transform`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to transform essay tone');
  }

  return response.json();
}

// Regenerate essay from outline
export async function regenerateFromOutline(params: {
  topic: string;
  outline: string[];
  complexityLevel: string;
  targetWordCount: number;
}): Promise<{ essay: Essay }> {
  const response = await fetch(`${API_BASE}/essay/regenerate-outline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to regenerate essay');
  }

  return response.json();
}

// Analyze essay quality
export async function analyzeQuality(params: {
  essay: Essay;
}): Promise<QualityMetrics> {
  const response = await fetch(`${API_BASE}/essay/quality`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze essay quality');
  }

  return response.json();
}

// Generate essay variants
export async function generateVariants(params: {
  topic: string;
  complexityLevel: string;
  targetWordCount: number;
}): Promise<EssayVariants> {
  const response = await fetch(`${API_BASE}/essay/variants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to generate variants');
  }

  return response.json();
}
