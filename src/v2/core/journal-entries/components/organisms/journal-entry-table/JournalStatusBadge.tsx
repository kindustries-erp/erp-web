import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import type { JournalStatus } from "../../../domain/journalEntry";

type Translate = (key: string, fallback?: string) => string;

const VARIANTS = {
  PENDING: "warning",
  POSTED: "success",
  REJECTED: "destructive",
  CANCELLED: "secondary",
} as const;

export function JournalStatusBadge({
  status,
  t,
}: {
  status: JournalStatus;
  t: Translate;
}) {
  return (
    <V2Badge variant={VARIANTS[status]} size="sm">
      {t(`v2.journalEntries.statuses.${status}`, status)}
    </V2Badge>
  );
}
