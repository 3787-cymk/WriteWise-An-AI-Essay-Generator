import { LoadingSpinner } from './LoadingSpinner';

interface ControlPanelProps {
  topic: string;
  setTopic: (topic: string) => void;
  complexityLevel: string;
  setComplexityLevel: (level: string) => void;
  targetWordCount: number;
  setTargetWordCount: (count: number) => void;
  generateVariantsFlag: boolean;
  setGenerateVariantsFlag: (flag: boolean) => void;
  onGenerate: () => void;
  isLoading: boolean;
  error: string | null;
}

export const ControlPanel = ({
  topic,
  setTopic,
  complexityLevel,
  setComplexityLevel,
  targetWordCount,
  setTargetWordCount,
  generateVariantsFlag,
  setGenerateVariantsFlag,
  onGenerate,
  isLoading,
  error,
}: ControlPanelProps) => {
  return (
    <div className="card-elevated p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <span className="text-xl">⚙️</span>
        </div>
        <div>
          <h3 className="section-title">Essay Configuration</h3>
          <p className="section-subtitle">Set your preferences for the essay</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Topic Input */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Topic <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Impact of Artificial Intelligence on jobs"
            className="input-field"
          />
        </div>

        {/* Complexity Level */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Complexity level (audience)
          </label>
          <select
            value={complexityLevel}
            onChange={(e) => setComplexityLevel(e.target.value)}
            className="select-field"
          >
            <option value="School">School</option>
            <option value="College">College</option>
            <option value="Masters">Masters</option>
          </select>
        </div>

        {/* Word Count */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Target word count
          </label>
          <select
            value={targetWordCount}
            onChange={(e) => setTargetWordCount(parseInt(e.target.value))}
            className="select-field"
          >
            <option value={150}>150 words</option>
            <option value={300}>300 words</option>
            <option value={500}>500 words</option>
            <option value={1000}>1000 words</option>
            <option value={2000}>2000+ words</option>
          </select>
        </div>

        {/* Variants Toggle */}
        <div className="flex items-center gap-3 py-2">
          <input
            type="checkbox"
            id="variants"
            checked={generateVariantsFlag}
            onChange={(e) => setGenerateVariantsFlag(e.target.checked)}
            className="w-4 h-4 rounded border-input text-primary focus:ring-primary/30"
          />
          <label htmlFor="variants" className="text-sm text-foreground cursor-pointer">
            Also generate 3 variants (simple / analytical / creative)
          </label>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert-error animate-fade-in">
            <div className="flex items-center gap-2">
              <span>⚠️</span>
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={onGenerate}
          disabled={isLoading || !topic.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <span>🚀</span>
              <span>Generate Essay</span>
            </>
          )}
        </button>

        {!topic.trim() && (
          <p className="text-xs text-muted-foreground text-center">
            Enter a topic to enable generation
          </p>
        )}
      </div>
    </div>
  );
};
