"use client";

import { use, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PrayerEditor } from "@/components/prayers/prayer-editor";

function EditPrayerPageInner({
  params,
}: {
  params: Promise<{ themeId: string; prayerId: string }>;
}) {
  const resolvedParams = use(params);
  const themeId = decodeURIComponent(resolvedParams.themeId);
  const prayerId = decodeURIComponent(resolvedParams.prayerId);

  return (
    <PrayerEditor themeId={themeId} prayerId={prayerId} isCreate={false} />
  );
}

export default function EditPrayerPage({
  params,
}: {
  params: Promise<{ themeId: string; prayerId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      }
    >
      <EditPrayerPageInner params={params} />
    </Suspense>
  );
}
