import { QualityMetrics } from '@/lib/api';
import { MetricCard } from './MetricCard';
import { LoadingSpinner } from './LoadingSpinner';

interface QualityAnalysisProps {
  metrics: QualityMetrics | null;
  onAnalyze: () => void;
  isLoading: boolean;
}

export const QualityAnalysis = ({ metrics, onAnalyze, isLoading }: QualityAnalysisProps) => {
  const getScoreColor = (score: number): 'success' | 'warning' | 'destructive' => {
    if (score >= 70) return 'success';
    if (score >= 40) return 'warning';
    return 'destructive';
  };

  return (
    <div className="card-elevated p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="text-xl">📊</span>
          </div>
          <div>
            <h3 className="section-title">Grammar & Clarity Analysis</h3>
            <p className="section-subtitle">Analyze readability and writing quality</p>
          </div>
        </div>
        <button
          onClick={onAnalyze}
          disabled={isLoading}
          className="btn-secondary flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>🔍</span>
              <span>Analyze</span>
            </>
          )}
        </button>
      </div>

      {metrics && (
        <div className="space-y-6 animate-fade-in">
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard
              label="Readability Score"
              value={metrics.readability_score}
              unit="/100"
              color={getScoreColor(metrics.readability_score)}
            />
            <MetricCard
              label="Vocabulary Richness"
              value={metrics.vocabulary_richness}
              unit="/100"
              color={getScoreColor(metrics.vocabulary_richness)}
            />
            <MetricCard
              label="Passive Voice"
              value={metrics.passive_voice_percent}
              unit="%"
              color={metrics.passive_voice_percent > 20 ? 'warning' : 'success'}
            />
            <MetricCard
              label="Avg. Sentence Length"
              value={metrics.avg_sentence_length}
              unit=" words"
              color="default"
            />
          </div>

          {/* Overall Comment */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border/50">
            <p className="text-sm font-medium text-foreground mb-2">Overall Assessment</p>
            <p className="text-sm text-muted-foreground">{metrics.overall_comment}</p>
          </div>

          {/* Suggestions */}
          {metrics.suggestions && metrics.suggestions.length > 0 && (
            <div>
              <p className="text-sm font-medium text-foreground mb-3">Suggestions</p>
              <ul className="space-y-2">
                {metrics.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-primary mt-0.5">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!metrics && !isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">Click "Analyze" to get quality metrics for your essay</p>
        </div>
      )}
    </div>
  );
};
