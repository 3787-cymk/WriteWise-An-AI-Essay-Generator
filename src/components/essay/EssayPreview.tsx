import { Essay } from '@/lib/api';
import { Badge } from './Badge';

interface EssayPreviewProps {
  essay: Essay;
  isCompact?: boolean;
}

export const EssayPreview = ({ essay, isCompact = false }: EssayPreviewProps) => {
  return (
    <div className={`animate-fade-in ${isCompact ? 'text-sm' : ''}`}>
      {/* Header */}
      <h2 className={isCompact ? 'text-lg font-bold mb-3' : 'essay-title mb-4'}>
        {essay.header}
      </h2>

      {/* Entry/Introduction */}
      <p className={`essay-body mb-6 ${isCompact ? 'text-sm' : ''}`}>
        {essay.entry}
      </p>

      {/* Body Paragraphs */}
      {essay.paragraphs.map((para, index) => (
        <div key={index} className="mb-6">
          <h3 className={isCompact ? 'text-base font-semibold mb-2' : 'essay-heading'}>
            {para.sub_header}
          </h3>
          <p className={`essay-body whitespace-pre-line ${isCompact ? 'text-sm' : ''}`}>
            {para.paragraph}
          </p>
        </div>
      ))}

      {/* Conclusion */}
      <div className="mb-6">
        <h3 className={isCompact ? 'text-base font-semibold mb-2' : 'essay-heading'}>
          Conclusion
        </h3>
        <p className={`essay-body ${isCompact ? 'text-sm' : ''}`}>
          {essay.conclusion}
        </p>
      </div>

      {/* SEO Keywords */}
      {essay.seo_keywords && essay.seo_keywords.length > 0 && (
        <div className="pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Keywords</p>
          <div className="flex flex-wrap gap-2">
            {essay.seo_keywords.map((keyword, index) => (
              <Badge key={index} variant="muted">
                {keyword}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
