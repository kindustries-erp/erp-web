import { V2Text } from "@/v2/shared/components/atoms/v2-text";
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
  result: SyncResult;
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
              <V2Text as="span">{result[key]}</V2Text>
            </dd>
          </div>
        ))}
      </dl>
      {result.errors.length > 0 && (
        <ul className="max-h-40 overflow-auto">
          {result.errors.map((error) => (
            <li key={error.sourceId}>
              <V2Text as="span" className="text-destructive">
                {error.message}
              </V2Text>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
