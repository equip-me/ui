import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  message: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export function EmptyState({ message, ctaLabel, onCtaClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-muted/60 px-5 py-16 text-center wrap-anywhere gap-4">
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
      {ctaLabel && onCtaClick && (
        <Button variant="outline" onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}
