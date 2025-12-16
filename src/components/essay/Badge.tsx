interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'muted';
  className?: string;
}

export const Badge = ({ children, variant = 'default', className = '' }: BadgeProps) => {
  const variantClasses = variant === 'muted' ? 'badge-muted' : 'badge';
  
  return (
    <span className={`${variantClasses} ${className}`}>
      {children}
    </span>
  );
};
