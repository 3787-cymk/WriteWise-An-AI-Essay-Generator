export const EmptyState = () => {
  return (
    <div className="card-elevated p-12 text-center animate-fade-in">
      <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-6">
        <span className="text-4xl">✍️</span>
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">
        No essay generated yet
      </h3>
      <p className="text-muted-foreground max-w-md mx-auto">
        Enter a topic and configure your preferences to generate a well-structured essay
        powered by multiple AI agents.
      </p>
      
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <span className="text-lg">🔍</span>
          </div>
          <p className="text-sm font-medium text-foreground">Research</p>
          <p className="text-xs text-muted-foreground mt-1">AI gathers relevant information</p>
        </div>
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <span className="text-lg">✏️</span>
          </div>
          <p className="text-sm font-medium text-foreground">Write & Edit</p>
          <p className="text-xs text-muted-foreground mt-1">Drafting and refining content</p>
        </div>
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <span className="text-lg">🎯</span>
          </div>
          <p className="text-sm font-medium text-foreground">Polish</p>
          <p className="text-xs text-muted-foreground mt-1">Tone adjustment & quality check</p>
        </div>
      </div>
    </div>
  );
};
