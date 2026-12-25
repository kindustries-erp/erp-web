import {
  V2Badge,
  V2RadioCardGroup,
  V2SearchInput,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatReceiptDay } from "../../../domain/receiptInvoice";
import type { ReceiptInvoiceOptions } from "../../../domain/receiptInvoiceDocument";

const P = "v2.receiptInvoices.document";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

export interface ReceiptInvoiceOptionListProps {
  data?: ReceiptInvoiceOptions;
  loading?: boolean;
  search: string;
  onSearch: (value: string) => void;
  value: string | null;
  onChange: (invoiceId: string) => void;
}

/** Bước 1: chọn một hóa đơn của nhà cung cấp cho cả phiếu, hóa đơn phù hợp nhất đứng đầu */
export function ReceiptInvoiceOptionList({
  data,
  loading = false,
  search,
  onSearch,
  value,
  onChange,
}: ReceiptInvoiceOptionListProps) {
  const { t } = useV2Translation();
  const items = data?.items ?? [];
  return (
    <V2Stack gap="sm">
      {data && (
        <V2Text variant="body-sm" className="font-medium">
          {[
            data.supplierName,
            `${num(data.openLines)} ${t(`${P}.waitingItems`, "món chờ hóa đơn")}`,
            num(data.openAmount),
          ]
            .filter(Boolean)
            .join(" · ")}
        </V2Text>
      )}
      <V2SearchInput
        value={search}
        onChange={onSearch}
        placeholder={t(`${P}.search`, "Tìm số hóa đơn...")}
        showTooltip={false}
        className="sm:w-full lg:w-full sm:focus-within:w-full"
      />
      {items.length === 0 ? (
        <V2Text variant="body-sm" className="py-6 text-center text-muted-fg">
          {loading
            ? t("v2.common.loading", "Đang tải...")
            : t(`${P}.${search ? "notFound" : "empty"}`)}
        </V2Text>
      ) : (
        <div className="max-h-[50vh] overflow-y-auto">
          <V2RadioCardGroup
            name="receipt-invoice"
            ariaLabel={t(`${P}.title`, "Chọn hóa đơn")}
            value={value ?? ""}
            onValueChange={onChange}
            options={items.map((row) => ({
              value: row.invoiceId,
              label: (
                <V2Text
                  as="span"
                  variant="body-sm"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {`${row.invoiceNo} · ${formatReceiptDay(row.invoiceDate)} · ${num(row.amount)}`}
                  {row.recommended && (
                    <V2Badge variant="success" size="sm">
                      {t(`${P}.best`, "Phù hợp nhất")}
                    </V2Badge>
                  )}
                  {row.linkedToOrder && (
                    <V2Badge variant="outline" size="sm">
                      {t(`${P}.ofOrder`, "Hóa đơn của đơn mua")}
                    </V2Badge>
                  )}
                </V2Text>
              ),
              description: `${t(`${P}.fits`, "Hợp")} ${num(row.matchedLines)}/${num(data?.openLines ?? 0)} ${t(`${P}.items`, "món")}`,
            }))}
          />
        </div>
      )}
    </V2Stack>
  );
}
