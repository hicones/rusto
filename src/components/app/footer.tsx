import { MemoryUsage } from "./memory-usage";

export const Footer = () => {
  return (
    <footer className="text-xs text-muted-foreground text-center p-2 px-6 font-mono border-t border-border flex justify-between">
      <div className="flex items-center gap-2">
        <p className="font-semibold text-foreground">
          RUSTO
        </p>
        <span className="flex items-center gap-1 opacity-45 uppercase">
          Built by&nbsp;
          <a
            href="https://github.com/hicones"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary"
          >
            Hicones
          </a>
        </span>
      </div>
      <MemoryUsage />
    </footer>
  );
};
