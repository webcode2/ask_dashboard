import { Users } from "lucide-react";
import { PhasePlaceholder } from "@/components/layout/phase-placeholder";

export default function UserDetailPage() {
  return (
    <PhasePlaceholder
      icon={Users}
      title="User Profile"
      description="This detail route is scaffolded for journey metadata, quick actions, delete confirmation, and journal history."
    />
  );
}
