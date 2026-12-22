import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { chartAccountInvoiceLabel } from "@/v2/core/chart-of-accounts";
import type { JournalEntryLine } from "../../../domain/journalEntry";

interface Props {
  lines: JournalEntryLine[];
  branchNames?: Map<string, string>;
  t: (key: string, fallback?: string) => string;
}

/**
 * Chi nhánh và cờ hóa đơn của từng dòng đã lưu (chỉ đọc). Ẩn khi không dòng nào
 * mang chiều, tức bút toán không dính tài khoản tách.
 */
export function JournalLineDimensions({ lines, branchNames, t }: Props) {
  const shown = lines.filter(
    (line) => line.branchId || line.invoiceFlag === 0 || line.invoiceFlag === 1,
  );
  if (!shown.length) return null;

  return (
    <section className="space-y-1">
      <V2Text as="h4" className="text-xs font-medium text-muted-foreground">
        {t(
          "v2.journalEntries.dimensions.title",
          "Chi nhánh và hóa đơn theo dòng",
        )}
      </V2Text>
      <V2DrawerRowList
        rows={shown.map((line) => ({
          key: line.id,
          label: line.accountCode ?? "—",
          labelClassName: "font-mono",
          value: [
            (line.branchId && branchNames?.get(line.branchId)) ||
              t("v2.journalEntries.dimensions.noBranch", "Chưa có chi nhánh"),
            chartAccountInvoiceLabel(t, line.invoiceFlag) ||
              t(
                "v2.journalEntries.dimensions.noInvoiceFlag",
                "Chưa rõ hóa đơn",
              ),
          ].join(" · "),
        }))}
      />
    </section>
  );
}
