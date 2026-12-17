import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DateRangePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useSyncJournalMutation } from "../api/mutations/useJournalEntryMutations";
import { SYNC_SOURCES, type SyncSource } from "../domain/journalEntry";
import { JournalSyncResult } from "./JournalSyncResult";

export function JournalSyncModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useV2Translation();
  const [sourceType, setSourceType] = React.useState<SyncSource>("INVOICE");
  const [range, setRange] = React.useState<{ from?: string; to?: string }>({});
  const sync = useSyncJournalMutation(t);
  const { reset } = sync;

  React.useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const submit = () => {
    if (!range.from || !range.to) return;
    sync.mutate({ sourceType, dateFrom: range.from, dateTo: range.to });
  };

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("v2.journalEntries.sync.title", "Tạo bút toán chờ duyệt")}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onClose}>
            {t("v2.common.close", "Đóng")}
          </V2Button>
          <V2Button
            size="sm"
            onClick={submit}
            disabled={!range.from || !range.to || sync.isPending}
          >
            {t("v2.journalEntries.sync.run", "Tạo bút toán")}
          </V2Button>
        </div>
      }
    >
      <div className="space-y-3">
        <label className="block space-y-1">
          <V2Text as="span">
            {t("v2.journalEntries.sync.source", "Nguồn chứng từ")}
          </V2Text>
          <V2Combobox
            searchable={false}
            value={sourceType}
            options={SYNC_SOURCES.map((value) => ({
              value,
              label: t(`v2.journalEntries.sync.sources.${value}`, value),
            }))}
            onValueChange={(value) => {
              if (value) setSourceType(value as SyncSource);
              reset();
            }}
          />
        </label>
        <label className="block space-y-1">
          <V2Text as="span">
            {t("v2.journalEntries.sync.range", "Khoảng ngày chứng từ")}
          </V2Text>
          <V2DateRangePicker
            value={range}
            onValueChange={(value) => {
              setRange(value);
              reset();
            }}
          />
        </label>
        {sync.data && <JournalSyncResult result={sync.data} t={t} />}
      </div>
    </V2Modal>
  );
}
