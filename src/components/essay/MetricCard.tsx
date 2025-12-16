interface MetricCardProps {
  label: string;
  value: number | string;
  unit?: string;
  color?: 'default' | 'success' | 'warning' | 'destructive';
}

export const MetricCard = ({ label, value, unit, color = 'default' }: MetricCardProps) => {
  const colorClasses = {
    default: 'text-foreground',
    success: 'text-success',
    warning: 'text-warning',
    destructive: 'text-destructive',
  };

  return (
    <div className="metric-card animate-scale-in">
      <div className={`text-2xl font-bold ${colorClasses[color]}`}>
        {value}{unit && <span className="text-sm font-normal ml-1">{unit}</span>}
      </div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
};
