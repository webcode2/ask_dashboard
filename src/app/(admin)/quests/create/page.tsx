"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Calendar, BookOpen, Video, Edit2, Check, X, Upload, Loader2 } from "lucide-react";
import { type QuestContent } from "@/types/quests";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useCreateQuest } from "@/lib/api/quests";
import { uploadQuestIntroImage } from "@/lib/uploadMedia";

export default function CreateQuestPage() {
  const router = useRouter();
  const createQuest = useCreateQuest();

  // Week editing state
  const [isEditingWeek, setIsEditingWeek] = useState(true);
  const [weekEditForm, setWeekEditForm] = useState({
    weekNumber: 1,
    status: "draft" as "draft" | "published",
    levelTracker: "",
    weeklyChapterSpan: "",
    weekIntro: "",
    introImageUrl: "",
  });

  const [quest, setQuest] = useState<Partial<QuestContent>>({
    weekNumber: 1,
    status: "draft",
    levelTracker: "",
    weeklyChapterSpan: "",
    weekIntro: "",
    introImageUrl: "",
    days: {},
  });

  // Day editing state
  const [editingDay, setEditingDay] = useState<string | null>(null);
  const [dayEditForm, setDayEditForm] = useState<any>({});

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

  const handleEditWeekClick = () => {
    setIsEditingWeek(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(objectUrl);
    setIsUploadingImage(true);
    setUploadError("");

    try {
      const finalUrl = await uploadQuestIntroImage(file, weekEditForm.weekNumber);
      setWeekEditForm((prev) => ({ ...prev, introImageUrl: finalUrl }));
    } catch (err) {
      const error = err as Error;
      setUploadError(error.message || "Failed to upload image");
    } finally {
      setIsUploadingImage(false);
      setLocalPreviewUrl(null);
      URL.revokeObjectURL(objectUrl);
      e.target.value = '';
    }
  };

  const handleSaveWeek = () => {
    setQuest((prev) => ({
      ...prev,
      ...weekEditForm,
      introImageUrl: weekEditForm.introImageUrl || "https://via.placeholder.com/600x400?text=Placeholder",
    }));
    setIsEditingWeek(false);
  };

  const startEditDay = (dayKey: string) => {
    setEditingDay(dayKey);
    const dayData = (quest.days as any)?.[dayKey] || {};
    setDayEditForm({ ...dayData });
  };

  const saveDay = (dayKey: string) => {
    const updatedDays: any = {
      ...quest.days,
      [dayKey]: { ...dayEditForm }
    };
    
    // Clean empty strings
    Object.keys(updatedDays[dayKey]).forEach(k => {
      if (updatedDays[dayKey][k] === "") {
        delete updatedDays[dayKey][k];
      }
    });

    setQuest((prev) => ({ ...prev, days: updatedDays }));
    setEditingDay(null);
    setDayEditForm({});
  };

  const handleCreateQuest = () => {
    const finalQuest = {
      ...quest,
      introImageUrl: quest.introImageUrl || "https://via.placeholder.com/600x400?text=Placeholder",
    } as QuestContent;

    createQuest.mutate(finalQuest, {
      onSuccess: () => {
        router.push('/quests');
      }
    });
  };

  const daysConfig = [
    { key: 'monday', label: 'MONDAY', fields: [
      { name: 'readingPortion', label: 'Reading Portion' },
      { name: 'videoLink', label: 'Video Link (URL)' },
      { name: 'mondayEncouragement', label: 'Monday Encouragement', type: 'textarea' }
    ]},
    { key: 'tuesday', label: 'TUESDAY', fields: [
      { name: 'tuesdaySummary', label: 'Tuesday Summary', type: 'textarea' },
      { name: 'reflectionQuote', label: 'Reflection Quote', type: 'textarea' }
    ]},
    { key: 'wednesday', label: 'WEDNESDAY', fields: [
      { name: 'readingPortion', label: 'Reading Portion' },
      { name: 'videoLink', label: 'Video Link (URL)' },
      { name: 'wednesdaySummary', label: 'Wednesday Summary', type: 'textarea' },
      { name: 'estimatedTime', label: 'Estimated Time' },
      { name: 'signOff', label: 'Sign Off' }
    ]},
    { key: 'thursday', label: 'THURSDAY', fields: [
      { name: 'readingPortion', label: 'Reading Portion' },
      { name: 'thursdaySummary', label: 'Thursday Summary', type: 'textarea' }
    ]},
    { key: 'friday', label: 'FRIDAY', fields: [
      { name: 'readingPortion', label: 'Reading Portion' },
      { name: 'videoLink', label: 'Video Link (URL)' },
      { name: 'fridayEncouragement', label: 'Friday Encouragement', type: 'textarea' },
      { name: 'weeklySummary', label: 'Weekly Summary', type: 'textarea' }
    ]},
    { key: 'saturday', label: 'SATURDAY', fields: [
      { name: 'quizGreeting', label: 'Quiz Greeting' },
      { name: 'quizLinks', label: 'Quiz Links (Text)', type: 'textarea' },
      { name: 'saturdayEncouragement', label: 'Saturday Encouragement', type: 'textarea' }
    ]},
    { key: 'sunday', label: 'SUNDAY', fields: [
      { name: 'sundaySummary', label: 'Sunday Summary', type: 'textarea' }
    ]}
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/quests"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-primary"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back to Quests
        </Link>
        {!isEditingWeek && (
          <button
            onClick={handleCreateQuest}
            disabled={createQuest.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {createQuest.isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            Publish / Save New Quest
          </button>
        )}
      </div>

      <section className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8 rounded-xl border border-border bg-bg-secondary p-6 shadow-sm">
        <div className="flex-1">
          {isEditingWeek ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  New Quest
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Week Number</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-primary outline-none focus:border-accent"
                    value={weekEditForm.weekNumber}
                    onChange={(e) => setWeekEditForm({...weekEditForm, weekNumber: parseInt(e.target.value) || weekEditForm.weekNumber})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Level Tracker</label>
                  <input
                    type="text"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-primary outline-none focus:border-accent"
                    value={weekEditForm.levelTracker}
                    onChange={(e) => setWeekEditForm({...weekEditForm, levelTracker: e.target.value})}
                    placeholder="e.g. LEVEL 3.2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Weekly Chapter Span</label>
                  <input
                    type="text"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-primary outline-none focus:border-accent"
                    value={weekEditForm.weeklyChapterSpan}
                    onChange={(e) => setWeekEditForm({...weekEditForm, weeklyChapterSpan: e.target.value})}
                    placeholder="e.g. Exodus 8-24"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">
                  Introduction <span className="font-normal italic">(Sent on Monday before the daily activity)</span>
                </label>
                <textarea
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-primary outline-none focus:border-accent min-h-[100px] resize-none"
                  value={weekEditForm.weekIntro}
                  onChange={(e) => setWeekEditForm({...weekEditForm, weekIntro: e.target.value})}
                  placeholder="e.g. Welcome to Week 1..."
                />
              </div>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wider",
                    quest.status === "published" ? "bg-green-500/10 text-green-600" : "bg-orange-500/10 text-orange-600"
                  )}>
                    {quest.status}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                    Week {quest.weekNumber}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                    <BookOpen className="size-4" />
                    {quest.weeklyChapterSpan}
                  </span>
                </div>
                <button
                  onClick={handleEditWeekClick}
                  className="text-text-secondary hover:text-accent transition-colors p-1"
                >
                  <Edit2 className="size-4" />
                </button>
              </div>
              <h1 className="text-2xl font-bold text-primary sm:text-3xl">
                {quest.levelTracker}
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">
                {quest.weekIntro}
              </p>
            </>
          )}
        </div>
        
        {isEditingWeek ? (
          <div className="w-full lg:w-1/3 shrink-0">
            <div className="rounded-xl border border-border bg-background p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">
                  Intro Image <span className="font-normal italic">(Sent on Monday)</span>
                </label>
                {(localPreviewUrl || weekEditForm.introImageUrl) ? (
                  <div className="relative w-full aspect-video mb-4 overflow-hidden rounded-md border border-border bg-bg-secondary">
                    <img src={localPreviewUrl || weekEditForm.introImageUrl} className={cn("h-full w-full object-cover transition-all", isUploadingImage && "blur-sm opacity-50")} />
                    {isUploadingImage && <div className="absolute inset-0 flex items-center justify-center bg-black/5"><Loader2 className="size-8 animate-spin text-primary" /></div>}
                  </div>
                ) : (
                  <div className="w-full aspect-video mb-4 rounded-md border border-dashed border-border flex flex-col items-center justify-center text-text-secondary bg-surface">
                    <Upload className="size-6 mb-2 opacity-50" />
                    <span className="text-xs">No image selected</span>
                  </div>
                )}
                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploadingImage} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" />
                    <button type="button" disabled={isUploadingImage} className="flex w-full items-center justify-center gap-2 rounded-lg bg-surface border border-border px-3 py-2 text-sm font-medium text-primary hover:bg-accent/10 disabled:opacity-50">
                      {isUploadingImage ? <Loader2 className="size-4 animate-spin text-accent" /> : <Upload className="size-4 text-text-secondary" />}
                      {isUploadingImage ? "Uploading..." : "Upload to R2"}
                    </button>
                  </div>
                </div>
                {uploadError && <p className="mt-2 text-xs text-error">{uploadError}</p>}
                <div className="mt-4 pt-4 border-t border-border">
                  <label className="block text-xs font-medium text-text-secondary mb-1">Or Provide Image URL:</label>
                  <input type="text" className="w-full bg-surface border border-border rounded-md px-3 py-1.5 text-sm text-primary outline-none focus:border-accent" value={weekEditForm.introImageUrl} onChange={(e) => setWeekEditForm({...weekEditForm, introImageUrl: e.target.value})} placeholder="https://..." />
                </div>
              </div>
            </div>
          </div>
        ) : quest.introImageUrl && (
          <div className="w-full lg:w-1/3 shrink-0 overflow-hidden rounded-xl border border-border shadow-sm">
            <img src={quest.introImageUrl} className="w-full h-48 lg:h-full object-cover aspect-video" />
          </div>
        )}
      </section>

      {isEditingWeek && (
        <section className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 bg-background border border-border p-3 rounded-md w-fit">
            <button
              type="button"
              onClick={() => setWeekEditForm({ ...weekEditForm, status: weekEditForm.status === "published" ? "draft" : "published" })}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background",
                weekEditForm.status === "published" ? "bg-green-500" : "bg-border"
              )}
              role="switch"
              aria-checked={weekEditForm.status === "published"}
            >
              <span className="sr-only">Published status</span>
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none inline-block size-5 transform rounded-full bg-background shadow ring-0 transition duration-200 ease-in-out",
                  weekEditForm.status === "published" ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
            <span className={cn("text-sm font-medium", weekEditForm.status === "published" ? "text-green-600" : "text-text-secondary")}>
              {weekEditForm.status === "published" ? "Published" : "Draft Mode"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => handleSaveWeek()} className="px-4 py-2 rounded-md bg-primary text-sm font-medium text-background hover:bg-primary/90 transition-colors">Save Details</button>
          </div>
        </section>
      )}

      {!isEditingWeek && (
        <section className="space-y-4 pt-8">
          <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
            <Calendar className="size-5 text-accent" />
            Daily Content Configuration
          </h2>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {daysConfig.map((dayConfig) => {
              const isEditing = editingDay === dayConfig.key;
              const dayData = (quest.days as any)?.[dayConfig.key] || {};
              const hasData = Object.keys(dayData).length > 0;

              return (
                <div key={dayConfig.key} className={cn("flex flex-col rounded-lg border bg-surface p-5 shadow-sm transition-all", isEditing ? "border-accent ring-1 ring-accent" : "border-border", !hasData && !isEditing ? "opacity-60" : "")}>
                  <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                    <span className="font-semibold text-primary">{dayConfig.label}</span>
                    {!isEditing ? (
                      <button onClick={() => startEditDay(dayConfig.key)} className="text-text-secondary hover:text-accent transition-colors p-1">
                        <Edit2 className="size-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditingDay(null)} className="text-text-secondary hover:text-error transition-colors p-1"><X className="size-4" /></button>
                        <button onClick={() => saveDay(dayConfig.key)} className="text-accent hover:text-primary transition-colors p-1"><Check className="size-4" /></button>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-3 text-sm flex-1">
                    {isEditing ? (
                      <div className="space-y-3">
                        {dayConfig.fields.map(f => (
                          <div key={f.name}>
                            <label className="block text-xs font-medium text-text-secondary mb-1">{f.label}</label>
                            {f.type === 'textarea' ? (
                              <textarea
                                className="w-full bg-background border border-border rounded-md px-2 py-1.5 text-primary outline-none focus:border-accent min-h-[60px] resize-y"
                                value={dayEditForm[f.name] || ''}
                                onChange={e => setDayEditForm({...dayEditForm, [f.name]: e.target.value})}
                              />
                            ) : (
                              <input
                                type="text"
                                className="w-full bg-background border border-border rounded-md px-2 py-1.5 text-primary outline-none focus:border-accent"
                                value={dayEditForm[f.name] || ''}
                                onChange={e => setDayEditForm({...dayEditForm, [f.name]: e.target.value})}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : hasData ? (
                      <div className="space-y-2">
                        {dayConfig.fields.map(f => {
                          const val = dayData[f.name];
                          if (!val) return null;
                          return (
                            <div key={f.name} className="flex flex-col gap-0.5">
                              <span className="text-[10px] uppercase font-semibold text-text-secondary tracking-wider">{f.label}</span>
                              {f.name === 'videoLink' ? (
                                <a href={val} target="_blank" rel="noreferrer" className="text-accent hover:underline flex items-center gap-1"><Video className="size-3" /> Watch Video</a>
                              ) : (
                                <span className="text-primary break-words whitespace-pre-wrap">{val}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-text-secondary italic text-xs">Not configured</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
