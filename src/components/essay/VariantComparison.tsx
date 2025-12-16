import { useState } from 'react';
import { EssayVariants } from '@/lib/api';
import { EssayPreview } from './EssayPreview';
import { LoadingSpinner } from './LoadingSpinner';

interface VariantComparisonProps {
  variants: EssayVariants | null;
  onGenerateVariants: () => void;
  isLoading: boolean;
}

type VariantTab = 'simple' | 'analytical' | 'creative';

export const VariantComparison = ({
  variants,
  onGenerateVariants,
  isLoading,
}: VariantComparisonProps) => {
  const [activeTab, setActiveTab] = useState<VariantTab>('simple');

  const tabs: { id: VariantTab; label: string; icon: string }[] = [
    { id: 'simple', label: 'Simple', icon: '✨' },
    { id: 'analytical', label: 'Analytical', icon: '🔬' },
    { id: 'creative', label: 'Creative', icon: '🎨' },
  ];

  return (
    <div className="card-elevated p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="text-xl">📑</span>
          </div>
          <div>
            <h3 className="section-title">Compare Essay Variants</h3>
            <p className="section-subtitle">View different writing styles</p>
          </div>
        </div>
        {!variants && (
          <button
            onClick={onGenerateVariants}
            disabled={isLoading}
            className="btn-secondary flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <span>✨</span>
                <span>Generate 3 variants</span>
              </>
            )}
          </button>
        )}
      </div>

      {variants && (
        <>
          {/* Tabs */}
          <div className="flex gap-2 mb-4 p-1 bg-muted rounded-lg">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-button flex-1 flex items-center justify-center gap-2 ${
                  activeTab === tab.id ? 'tab-button-active' : ''
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Variant Info */}
          <div className="bg-primary/5 rounded-lg px-3 py-2 mb-4">
            <p className="text-xs text-primary">
              📌 Variant preview only – main essay stays unchanged
            </p>
          </div>

          {/* Variant Content */}
          <div className="border border-border rounded-lg p-4 max-h-[500px] overflow-y-auto">
            <EssayPreview essay={variants[activeTab]} isCompact />
          </div>
        </>
      )}

      {!variants && !isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">
            Generate variants to compare different writing styles for your topic
          </p>
        </div>
      )}
    </div>
  );
};
