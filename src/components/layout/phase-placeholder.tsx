import type { LucideIcon } from "lucide-react";

type PhasePlaceholderProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export function PhasePlaceholder({
  title,
  description,
  icon: Icon,
}: PhasePlaceholderProps) {
  return (
    <section className="rounded-lg border border-border bg-bg-secondary p-6">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold text-primary">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
