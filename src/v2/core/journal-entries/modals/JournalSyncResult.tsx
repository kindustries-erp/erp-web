import type { FlowResult } from "@/v2/shared/api/flowResult";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import type { SyncResult } from "../domain/journalEntry";

type Translate = (key: string, fallback?: string) => string;

const COUNTS = [
  ["created", "Tạo mới"],
  ["updated", "Cập nhật"],
  ["unchanged", "Giữ nguyên"],
  ["stale", "Lệch nguồn"],
  ["skippedRejected", "Bỏ qua (đã từ chối)"],
  ["missingRules", "Thiếu quy tắc"],
] as const;

export function JournalSyncResult({
  result,
  t,
}: {
  result: FlowResult<SyncResult>;
  t: Translate;
}) {
  return (
    <div className="space-y-2 rounded-md border p-3">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        {COUNTS.map(([key, fallback]) => (
          <div key={key} className="flex justify-between gap-2">
            <dt>
              <V2Text as="span">
                {t(`v2.journalEntries.sync.counts.${key}`, fallback)}
              </V2Text>
            </dt>
            <dd>
              <V2Text as="span">{result.data[key]}</V2Text>
            </dd>
          </div>
        ))}
      </dl>
      <V2FlowIssues issues={result.issues} />
    </div>
  );
}
