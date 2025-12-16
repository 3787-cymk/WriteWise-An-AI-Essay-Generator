import { LoadingSpinner } from './LoadingSpinner';

interface ToneTransformationsProps {
  onTransform: (tone: string) => void;
  isLoading: boolean;
  currentTone: string | null;
}

const tones = [
  { id: 'formal', label: 'Make it more formal', icon: '🎩' },
  { id: 'simple', label: 'Make it simpler', icon: '✨' },
  { id: 'academic', label: 'Make it more academic', icon: '📚' },
  { id: 'storytelling', label: 'Add storytelling', icon: '📖' },
  { id: 'examples', label: 'Add more examples', icon: '💡' },
  { id: 'citations', label: 'Add citations style', icon: '📝' },
];

export const ToneTransformations = ({
  onTransform,
  isLoading,
  currentTone,
}: ToneTransformationsProps) => {
  return (
    <div className="card-elevated p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <span className="text-xl">🎨</span>
        </div>
        <div>
          <h3 className="section-title">Tone Transformations</h3>
          <p className="section-subtitle">Rewrite with a different style</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {tones.map((tone) => (
          <button
            key={tone.id}
            onClick={() => onTransform(tone.id)}
            disabled={isLoading}
            className={`btn-pill flex items-center justify-center gap-2 py-2.5 ${
              isLoading && currentTone === tone.id ? 'btn-pill-active' : ''
            }`}
          >
            {isLoading && currentTone === tone.id ? (
              <>
                <LoadingSpinner size="sm" />
                <span className="text-xs">Rewriting…</span>
              </>
            ) : (
              <>
                <span>{tone.icon}</span>
                <span className="text-xs">{tone.label}</span>
              </>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
