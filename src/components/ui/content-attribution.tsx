import { cn } from "@/lib/utils";
import type { ContentAuthor, PublishStatus } from "@/types/content";

export function PublishStatusBadge({ status }: { status?: PublishStatus | null }) {
  const value = status === "published" ? "published" : "draft";

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        value === "published"
          ? "bg-success/20 text-primary"
          : "bg-accent/20 text-primary",
      )}
    >
      {value}
    </span>
  );
}

function formatAuthor(author?: ContentAuthor | null) {
  if (!author?.name) return null;
  return author.name;
}

export function ContentAttribution({
  createdBy,
  publishedBy,
  className,
}: {
  createdBy?: ContentAuthor | null;
  publishedBy?: ContentAuthor | null;
  className?: string;
}) {
  const created = formatAuthor(createdBy);
  const published = formatAuthor(publishedBy);

  if (!created && !published) return null;

  return (
    <div className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary", className)}>
      {created ? (
        <span>
          Created by <span className="font-medium text-text-primary">{created}</span>
        </span>
      ) : null}
      {published ? (
        <span>
          Published by <span className="font-medium text-text-primary">{published}</span>
        </span>
      ) : null}
    </div>
  );
}
