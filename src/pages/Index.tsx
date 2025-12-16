import { useState, useCallback } from 'react';
import { Header } from '@/components/essay/Header';
import { ControlPanel } from '@/components/essay/ControlPanel';
import { EssayPreview } from '@/components/essay/EssayPreview';
import { ToneTransformations } from '@/components/essay/ToneTransformations';
import { OutlineEditor } from '@/components/essay/OutlineEditor';
import { QualityAnalysis } from '@/components/essay/QualityAnalysis';
import { VariantComparison } from '@/components/essay/VariantComparison';
import { EmptyState } from '@/components/essay/EmptyState';
import { SectionCard } from '@/components/essay/SectionCard';
import {
  Essay,
  EssayVariants,
  QualityMetrics,
  generateEssay,
  transformTone,
  regenerateFromOutline,
  analyzeQuality,
  generateVariants,
} from '@/lib/api';

const Index = () => {
  // Form state
  const [topic, setTopic] = useState('');
  const [complexityLevel, setComplexityLevel] = useState('College');
  const [targetWordCount, setTargetWordCount] = useState(500);
  const [generateVariantsFlag, setGenerateVariantsFlag] = useState(false);

  // Data state
  const [essay, setEssay] = useState<Essay | null>(null);
  const [variants, setVariants] = useState<EssayVariants | null>(null);
  const [metrics, setMetrics] = useState<QualityMetrics | null>(null);

  // Loading states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingVariants, setIsGeneratingVariants] = useState(false);

  // Error and current tone
  const [error, setError] = useState<string | null>(null);
  const [currentTone, setCurrentTone] = useState<string | null>(null);

  // Generate essay
  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    setError(null);
    setMetrics(null);

    try {
      const result = await generateEssay({
        topic,
        complexityLevel,
        targetWordCount,
        generateVariants: generateVariantsFlag,
      });

      setEssay(result.essay);
      if (result.variants) {
        setVariants(result.variants);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate essay');
    } finally {
      setIsGenerating(false);
    }
  }, [topic, complexityLevel, targetWordCount, generateVariantsFlag]);

  // Transform tone
  const handleTransformTone = useCallback(
    async (tone: string) => {
      if (!essay) return;

      setIsTransforming(true);
      setCurrentTone(tone);
      setError(null);
      setMetrics(null);

      try {
        const result = await transformTone({
          essay,
          tone,
          complexityLevel,
        });

        setEssay(result.essay);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to transform tone');
      } finally {
        setIsTransforming(false);
        setCurrentTone(null);
      }
    },
    [essay, complexityLevel]
  );

  // Regenerate from outline
  const handleRegenerateOutline = useCallback(
    async (outline: string[]) => {
      setIsRegenerating(true);
      setError(null);
      setMetrics(null);

      try {
        const result = await regenerateFromOutline({
          topic,
          outline,
          complexityLevel,
          targetWordCount,
        });

        setEssay(result.essay);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to regenerate essay');
      } finally {
        setIsRegenerating(false);
      }
    },
    [topic, complexityLevel, targetWordCount]
  );

  // Analyze quality
  const handleAnalyzeQuality = useCallback(async () => {
    if (!essay) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeQuality({ essay });
      setMetrics(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze quality');
    } finally {
      setIsAnalyzing(false);
    }
  }, [essay]);

  // Generate variants
  const handleGenerateVariants = useCallback(async () => {
    setIsGeneratingVariants(true);
    setError(null);

    try {
      const result = await generateVariants({
        topic,
        complexityLevel,
        targetWordCount,
      });

      setVariants(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate variants');
    } finally {
      setIsGeneratingVariants(false);
    }
  }, [topic, complexityLevel, targetWordCount]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Control Panel */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-6">
            <ControlPanel
              topic={topic}
              setTopic={setTopic}
              complexityLevel={complexityLevel}
              setComplexityLevel={setComplexityLevel}
              targetWordCount={targetWordCount}
              setTargetWordCount={setTargetWordCount}
              generateVariantsFlag={generateVariantsFlag}
              setGenerateVariantsFlag={setGenerateVariantsFlag}
              onGenerate={handleGenerate}
              isLoading={isGenerating}
              error={error}
            />

            {/* Tone Transformations - Show when essay exists */}
            {essay && (
              <ToneTransformations
                onTransform={handleTransformTone}
                isLoading={isTransforming}
                currentTone={currentTone}
              />
            )}
          </aside>

          {/* Main Content */}
          <section className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Essay Preview */}
            {essay ? (
              <SectionCard
                title="Generated Essay"
                subtitle="Your AI-generated essay is ready"
                headerAction={
                  <span className="badge text-xs">
                    {complexityLevel} Level
                  </span>
                }
              >
                <EssayPreview essay={essay} />
              </SectionCard>
            ) : (
              <EmptyState />
            )}

            {/* Tools Section - Only show when essay exists */}
            {essay && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Outline Editor */}
                <OutlineEditor
                  essay={essay}
                  onRegenerate={handleRegenerateOutline}
                  isLoading={isRegenerating}
                />

                {/* Quality Analysis */}
                <QualityAnalysis
                  metrics={metrics}
                  onAnalyze={handleAnalyzeQuality}
                  isLoading={isAnalyzing}
                />
              </div>
            )}

            {/* Variant Comparison */}
            {essay && (
              <VariantComparison
                variants={variants}
                onGenerateVariants={handleGenerateVariants}
                isLoading={isGeneratingVariants}
              />
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>Built with multi-agent AI technology</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span>🔬</span> Research
              </span>
              <span className="flex items-center gap-1">
                <span>✏️</span> Writer
              </span>
              <span className="flex items-center gap-1">
                <span>📝</span> Editor
              </span>
              <span className="flex items-center gap-1">
                <span>🎨</span> Tone
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
