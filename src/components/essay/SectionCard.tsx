import { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  headerAction?: ReactNode;
}

export const SectionCard = ({ 
  title, 
  subtitle, 
  children, 
  className = '',
  headerAction 
}: SectionCardProps) => {
  return (
    <div className={`card-elevated p-6 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="section-title">{title}</h3>
          {subtitle && <p className="section-subtitle mt-1">{subtitle}</p>}
        </div>
        {headerAction}
      </div>
      {children}
    </div>
  );
};
