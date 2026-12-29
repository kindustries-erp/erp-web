import { V2Switch } from "@/v2/shared/components/atoms/v2-switch";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import type { InvoiceDebtsPageState } from "./useInvoiceDebtsPage";

const K = "v2.invoiceDebts";

/** Bộ lọc chung của Phải thu, Phải trả: gộp đối tác liên kết và lọc theo Y. */
export function InvoiceDebtsFilters({
  state,
}: {
  state: InvoiceDebtsPageState;
}) {
  const { t } = state;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <V2Switch
        data-testid="invoice-debts-group-links"
        checked={state.groupLinks}
        onCheckedChange={state.setGroupLinks}
        label={t(`${K}.groupLinks`, "Gộp đối tác liên kết")}
      />
      <div className="w-52" data-testid="invoice-debts-flag-filter">
        <V2Combobox
          searchable={false}
          clearable={false}
          value={state.invoiceFlag || "all"}
          onValueChange={(value) =>
            state.setInvoiceFlag(value === "1" || value === "0" ? value : "")
          }
          options={[
            {
              value: "all",
              label: t(`${K}.flags.all`, "Tất cả (Y=1 và Y=0)"),
            },
            {
              value: "1",
              label: t(`${K}.flags.withInvoice`, "Có hóa đơn (Y=1)"),
            },
            {
              value: "0",
              label: t(`${K}.flags.noInvoice`, "Không hóa đơn (Y=0)"),
            },
          ]}
          aria-label={t(`${K}.flags.label`, "Lọc theo hóa đơn")}
        />
      </div>
    </div>
  );
}
