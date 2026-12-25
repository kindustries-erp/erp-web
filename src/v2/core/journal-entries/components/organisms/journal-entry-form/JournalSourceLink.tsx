import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  useV2GlobalDocumentDrawerStore,
  type OpenGlobalDocumentInput,
} from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import type {
  JournalEntry,
  JournalSourceType,
} from "../../../domain/journalEntry";

type Target = Pick<OpenGlobalDocumentInput, "docType" | "tabKey">;

/** Cửa sổ chứng từ của từng loại nguồn; loại không có ở đây chỉ hiện nhãn. */
const SOURCE_TARGETS: Partial<Record<JournalSourceType, Target>> = {
  INVOICE: { docType: "invoice" },
  SERVICE_CASE: { docType: "garage_case" },
  GOODS_RECEIPT: {
    docType: "garage_stock_voucher",
    tabKey: "PURCHASE_RECEIPT",
  },
  STOCK_RECEIPT: { docType: "garage_stock_voucher", tabKey: "OTHER_RECEIPT" },
  STOCK_ISSUE: { docType: "garage_stock_voucher", tabKey: "ISSUE" },
  STOCK_ADJUSTMENT: { docType: "garage_stock_voucher", tabKey: "ADJUSTMENT" },
  STOCK_TRANSFER: { docType: "garage_stock_voucher", tabKey: "TRANSFER" },
};

/** Loại và số chứng từ nguồn của bút toán; bấm để mở chứng từ. */
export function JournalSourceLink({
  entry,
  t,
}: {
  entry: Pick<JournalEntry, "sourceType" | "sourceId" | "reference">;
  t: (key: string, fallback?: string) => string;
}) {
  const open = useV2GlobalDocumentDrawerStore((s) => s.openGlobalDocument);
  const text = [
    t(`v2.journalEntries.sources.${entry.sourceType}`, entry.sourceType),
    entry.reference,
  ]
    .filter(Boolean)
    .join(" · ");
  const target = SOURCE_TARGETS[entry.sourceType];
  const { sourceId } = entry;
  if (!target || !sourceId) return <V2Text as="span">{text}</V2Text>;
  return (
    <V2Button
      variant="link"
      size="sm"
      title={t("v2.journalEntries.openSource", "Mở chứng từ nguồn")}
      onClick={() => open({ ...target, recordId: sourceId })}
    >
      {text}
    </V2Button>
  );
}
