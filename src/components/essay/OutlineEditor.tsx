import { useState, useEffect } from 'react';
import { Essay } from '@/lib/api';
import { LoadingSpinner } from './LoadingSpinner';

interface OutlineEditorProps {
  essay: Essay;
  onRegenerate: (outline: string[]) => void;
  isLoading: boolean;
}

export const OutlineEditor = ({ essay, onRegenerate, isLoading }: OutlineEditorProps) => {
  const [outline, setOutline] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Initialize outline from essay
  useEffect(() => {
    const headings = essay.paragraphs.map((p) => p.sub_header);
    setOutline(headings.join('\n'));
    setError(null);
  }, [essay]);

  const handleRegenerate = () => {
    const lines = outline
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      setError('Please provide at least one heading in the outline');
      return;
    }

    setError(null);
    onRegenerate(lines);
  };

  return (
    <div className="card-elevated p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <span className="text-xl">📋</span>
        </div>
        <div>
          <h3 className="section-title">Outline Editor & Regeneration</h3>
          <p className="section-subtitle">Modify headings and regenerate the essay</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Section Headings
          </label>
          <textarea
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
            placeholder="Enter one heading per line..."
            rows={6}
            className="input-field resize-none font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-2">
            One heading per line. Reorder, edit, add, or remove headings.
          </p>
        </div>

        {error && (
          <div className="alert-error animate-fade-in">
            <div className="flex items-center gap-2">
              <span>⚠️</span>
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}

        <button
          onClick={handleRegenerate}
          disabled={isLoading}
          className="btn-secondary w-full flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              <span>Regenerating...</span>
            </>
          ) : (
            <>
              <span>🔁</span>
              <span>Regenerate essay using this outline</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
