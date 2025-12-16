export const Header = () => {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm">
              <span className="text-xl">🧠</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">
                Agentic Essay Writer
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Multi-agent essay generator with tone, outline & quality tools
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="badge text-xs">
              AI-Powered
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
