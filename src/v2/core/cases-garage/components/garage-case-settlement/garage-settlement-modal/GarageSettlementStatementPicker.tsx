import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2RadioCardGroup } from "@/v2/shared/components/molecules/v2-radio-card-group";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { V2TablePagination } from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatDebtInvoiceDate,
  formatDebtInvoiceMoney as money,
} from "../../garage-case-debt-invoices";
import type {
  GarageSettlementStatement,
  GarageSettlementStatements,
} from "../garageCaseSettlement.type";

const KEY = "v2.garageCaseSettlement.modal";
export const SETTLEMENT_STATEMENT_PAGE_SIZES = [10, 20, 50] as const;

export interface GarageSettlementStatementPickerProps {
  data?: GarageSettlementStatements;
  query: { search: string; page: number; pageSize: number };
  loading: boolean;
  failed: boolean;
  selected: GarageSettlementStatement | null;
  onQueryChange: (query: GarageSettlementStatementPickerProps["query"]) => void;
  onSelect: (statement: GarageSettlementStatement) => void;
}

/** Chọn dòng sao kê, sổ quỹ. Dòng khớp tiền đứng trước; dòng không dùng được hiện lý do. */
export function GarageSettlementStatementPicker({
  data,
  query,
  loading,
  failed,
  selected,
  onQueryChange,
  onSelect,
}: GarageSettlementStatementPickerProps) {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`${KEY}.${key}`, options);
  const items = data?.items ?? [];
  const message = failed
    ? "statementFailed"
    : loading
      ? "statementLoading"
      : items.length
        ? null
        : "statementEmpty";

  const toOption = (line: GarageSettlementStatement) => ({
    value: line.id,
    disabled: !line.selectable,
    label: (
      <V2Text
        as="span"
        variant="body-sm"
        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums"
      >
        {`${line.voucherCode} · ${formatDebtInvoiceDate(line.transDate)} · ${money(line.amount)}`}
        {line.isMatch && (
          <V2Badge variant="success" size="xs">
            {k("suggested")}
          </V2Badge>
        )}
      </V2Text>
    ),
    description: [
      line.correspondentName,
      line.description,
      line.remainingAmount < line.amount &&
        k("remaining", { amount: money(line.remainingAmount) }),
      line.blockedReason ?? (!line.selectable && k("notEnough")),
    ]
      .filter(Boolean)
      .join(" · "),
  });

  return (
    <V2Stack gap="xs" data-testid="settlement-statements">
      <V2SearchInput
        className="sm:w-full sm:focus-within:w-full lg:w-full"
        showTooltip={false}
        value={query.search}
        placeholder={k("statementSearch")}
        onChange={(search) => onQueryChange({ ...query, search, page: 1 })}
      />
      {message ? (
        <V2Text
          variant="body-sm"
          color={failed ? "destructive" : "muted"}
          role={failed ? "alert" : "status"}
        >
          {k(message)}
        </V2Text>
      ) : (
        <V2RadioCardGroup
          name="settlement-statement"
          ariaLabel={k("source.STATEMENT")}
          className="max-h-64 overflow-y-auto"
          options={items.map(toOption)}
          value={selected?.id ?? ""}
          onValueChange={(id) => {
            const line = items.find((i) => i.id === id);
            if (line) onSelect(line);
          }}
        />
      )}
      {data && data.pagination.total > SETTLEMENT_STATEMENT_PAGE_SIZES[0] && (
        <V2TablePagination
          page={query.page}
          pageSize={query.pageSize}
          total={data.pagination.total}
          pageSizeOptions={SETTLEMENT_STATEMENT_PAGE_SIZES}
          onPageChange={(page) => onQueryChange({ ...query, page })}
          onPageSizeChange={(pageSize) =>
            onQueryChange({ ...query, pageSize, page: 1 })
          }
        />
      )}
    </V2Stack>
  );
}
