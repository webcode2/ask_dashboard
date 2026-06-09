import { BookOpen } from "lucide-react";
import { PhasePlaceholder } from "@/components/layout/phase-placeholder";

export default function PrayersPage() {
  return (
    <PhasePlaceholder
      icon={BookOpen}
      title="Prayer Theme Management"
      description="This section is ready for theme ordering, availability toggles, theme editing, and daily prayer content editing."
    />
  );
}
