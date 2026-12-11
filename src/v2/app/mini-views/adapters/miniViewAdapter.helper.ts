import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import type { MiniViewEntry } from "@/v2/shared/stores/useV2MiniViewStore";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";

export function formatMiniMoney(value?: number | string | null): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(num)) return String(value);
  return formatFullCurrency(num);
}

export function formatMiniDate(value?: string | null): string {
  if (!value) return "—";
  return value.slice(0, 10);
}

export function useMiniViewLabels() {
  return useV2Translation();
}

export function buildFullOpener(entry: MiniViewEntry) {
  return (tabKey?: string) => {
    if (entry.docType === "generic" && entry.onOpenFull) {
      entry.onOpenFull(tabKey);
      return;
    }
    useV2GlobalDocumentDrawerStore.getState().openGlobalDocument({
      docType: entry.docType,
      recordId: entry.recordId,
      tabKey,
    });
  };
}
