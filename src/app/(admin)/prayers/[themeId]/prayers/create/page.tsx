"use client";

import { use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PrayerEditor } from "@/components/prayers/prayer-editor";

function CreatePrayerPageInner({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const resolvedParams = use(params);
  const themeId = decodeURIComponent(resolvedParams.themeId);
  const searchParams = useSearchParams();
  const index = Number(searchParams.get("index") || "1");
  const prayerId = `prayer-${index}`;

  return (
    <PrayerEditor
      themeId={themeId}
      prayerId={prayerId}
      isCreate
      defaultIndex={index}
    />
  );
}

export default function CreatePrayerPage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      }
    >
      <CreatePrayerPageInner params={params} />
    </Suspense>
  );
}
