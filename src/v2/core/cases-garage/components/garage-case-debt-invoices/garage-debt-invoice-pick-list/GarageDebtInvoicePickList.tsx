import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { V2TablePagination } from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  type GarageDebtInvoiceDraft,
  toggleDraftInvoice,
} from "../garageCaseDebtInvoices.helper";
import type { GarageDebtInvoiceCandidates } from "../garageCaseDebtInvoices.type";
import { GarageDebtInvoicePickRow } from "./GarageDebtInvoicePickRow";

const KEY = "v2.garageCaseDebtInvoices.pick";
const PAGE_SIZES = [20, 50] as const;

export interface GarageDebtInvoicePickQuery {
  search: string;
  page: number;
  pageSize: number;
}

export interface GarageDebtInvoicePickListProps {
  draft: GarageDebtInvoiceDraft;
  /** Số khoản còn thiếu hóa đơn, để điền sẵn số cấn. */
  missingAmount: number;
  data?: GarageDebtInvoiceCandidates;
  query: GarageDebtInvoicePickQuery;
  loading: boolean;
  failed: boolean;
  disabled: boolean;
  onQueryChange: (query: GarageDebtInvoicePickQuery) => void;
  onChange: (draft: GarageDebtInvoiceDraft) => void;
}

/**
 * Danh sách hóa đơn cấn được cho một khoản. Hóa đơn đang chọn luôn đứng đầu, giữ nguyên khi tìm kiếm hoặc sang
 * trang.
 */
export function GarageDebtInvoicePickList({
  draft,
  missingAmount,
  data,
  query,
  loading,
  failed,
  disabled,
  onQueryChange,
  onChange,
}: GarageDebtInvoicePickListProps) {
  const { t } = useV2Translation();
  const items = data?.items ?? [];
  const shown = new Set(items.map((i) => i.invoiceId));
  const rows = [
    ...Object.values(draft)
      .map((d) => d.invoice)
      .filter((i) => !shown.has(i.invoiceId)),
    ...items,
  ];
  const message = failed
    ? "failed"
    : loading
      ? "loading"
      : items.length
        ? null
        : "empty";

  return (
    <V2Stack gap="xs" data-testid="debt-invoice-pick">
      <V2SearchInput
        value={query.search}
        placeholder={t(`${KEY}.search`)}
        showTooltip={false}
        className="sm:w-full lg:w-full sm:focus-within:w-full"
        onChange={(search) => onQueryChange({ ...query, search, page: 1 })}
      />
      {rows.length > 0 && (
        <ul className="max-h-64 overflow-y-auto">
          {rows.map((invoice) => {
            const row = draft[invoice.invoiceId];
            return (
              <GarageDebtInvoicePickRow
                key={invoice.invoiceId}
                invoice={invoice}
                selected={!!row}
                match={invoice.remaining === missingAmount}
                amount={row?.amount ?? null}
                disabled={disabled}
                onToggle={() =>
                  onChange(toggleDraftInvoice(draft, invoice, missingAmount))
                }
                onAmountChange={(amount) =>
                  onChange({
                    ...draft,
                    [invoice.invoiceId]: { invoice, amount },
                  })
                }
              />
            );
          })}
        </ul>
      )}
      {message && (
        <V2Text
          variant="body-sm"
          color={failed ? "destructive" : "muted"}
          role={failed ? "alert" : "status"}
        >
          {t(`${KEY}.${message}`)}
        </V2Text>
      )}
      {data && data.pagination.total > PAGE_SIZES[0] && (
        <V2TablePagination
          page={query.page}
          pageSize={query.pageSize}
          total={data.pagination.total}
          pageSizeOptions={PAGE_SIZES}
          onPageChange={(page) => onQueryChange({ ...query, page })}
          onPageSizeChange={(pageSize) =>
            onQueryChange({ ...query, pageSize, page: 1 })
          }
        />
      )}
    </V2Stack>
  );
}
