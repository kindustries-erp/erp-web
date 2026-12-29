import * as React from "react";
import { formatGarageMoney } from "@/v2/core/cases-garage";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Badge,
  V2Button,
  V2EmptyState,
  V2LinkSelectionModal,
  V2Skeleton,
  V2Text,
} from "@/v2/shared/components";
import { formatIsoDateForDisplay } from "@/v2/shared/components/molecules/v2-form-field";
import { V2RadioCardGroup } from "@/v2/shared/components/molecules/v2-radio-card-group";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { V2TablePagination } from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageStatementCandidate,
  GarageStatementVoucherRef,
} from "../../api";
import {
  STATEMENT_PICKER_PAGE_SIZES,
  useGarageCashflowStatementPicker,
} from "./GarageCashflowStatementPicker.hook";

export interface GarageCashflowStatementPickerProps {
  /** Phiếu đã lưu (id) hoặc phiếu đang soạn. */
  voucher: GarageStatementVoucherRef;
  /** Dòng phụ dưới tiêu đề: mã phiếu, số tiền. */
  description?: string;
  /** Phiếu chi theo đơn mua: báo trước hạch toán chuyển sang dòng tiền. */
  affectsPosting: boolean;
  saving: boolean;
  onClose: () => void;
  onConfirm: (line: GarageStatementCandidate) => void;
}

/** Hộp chọn dòng sao kê, sổ quỹ: gợi ý trước, rồi các dòng cùng chiều khác. */
export const GarageCashflowStatementPicker: React.FC<
  GarageCashflowStatementPickerProps
> = ({ voucher, description, affectsPosting, saving, onClose, onConfirm }) => {
  const { t } = useV2Translation();
  const k = (key: string, params?: Record<string, unknown>) =>
    t(`v2.garageCashflow.statementLink.picker.${key}`, params);
  const picker = useGarageCashflowStatementPicker(voucher);
  const { query, selected, suggested, others } = picker;

  const toOption = (line: GarageStatementCandidate) => ({
    value: line.id,
    disabled: !line.selectable,
    label: (
      <V2Text
        as="span"
        variant="body-sm"
        className="flex flex-wrap items-center gap-x-2 gap-y-0.5"
      >
        <V2Text as="span" variant="body-sm" className="font-semibold">
          {line.voucherCode}
        </V2Text>
        <V2Text as="span" variant="body-sm">
          {formatIsoDateForDisplay(line.transDate)}
        </V2Text>
        <V2Text
          as="span"
          variant="body-sm"
          className="font-semibold tabular-nums"
        >
          {formatGarageMoney(line.amount)}
        </V2Text>
        {line.isMatch && (
          <V2Badge variant="success" size="xs" className="whitespace-nowrap">
            {k("match")}
          </V2Badge>
        )}
      </V2Text>
    ),
    description: [
      line.correspondentName,
      line.description,
      (!line.selectable || line.remainingAmount !== line.amount) &&
        k(line.selectable ? "remaining" : "notEnough", {
          amount: formatGarageMoney(line.remainingAmount),
        }),
    ]
      .filter(Boolean)
      .join(" · "),
  });
  const group = (key: "suggested" | "others", lines: typeof others) =>
    !!lines.length && (
      <section className="flex flex-col gap-1.5">
        <V2Text variant="label">{k(key)}</V2Text>
        <V2RadioCardGroup
          name={`garage-statement-${key}`}
          ariaLabel={k(key)}
          options={lines.map(toOption)}
          value={selected?.id ?? ""}
          onValueChange={picker.select}
        />
      </section>
    );

  return (
    <V2LinkSelectionModal
      open
      onClose={onClose}
      size="xl"
      className="z-[700]"
      overlayClassName="z-[699]"
      title={k("title")}
      description={description}
      footerActions={
        <V2Button
          disabled={!selected || picker.stale}
          isLoading={saving}
          onClick={() => selected && onConfirm(selected)}
        >
          {k("confirm")}
        </V2Button>
      }
    >
      <V2SearchInput
        className="sm:w-full sm:focus-within:w-full lg:w-full"
        value={query.search}
        placeholder={k("search")}
        onChange={(search) => picker.change({ search })}
      />
      {affectsPosting && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {k("posting")}
        </V2AlertBanner>
      )}
      {picker.loading && <V2Skeleton className="h-40 w-full" />}
      {group("suggested", suggested)}
      {group("others", others)}
      {!picker.loading && !suggested.length && !others.length && (
        <V2EmptyState title={k(picker.failed ? "loadError" : "empty")} />
      )}
      {picker.total > STATEMENT_PICKER_PAGE_SIZES[0] && (
        <V2TablePagination
          page={query.page}
          pageSize={query.pageSize}
          total={picker.total}
          pageSizeOptions={STATEMENT_PICKER_PAGE_SIZES}
          onPageChange={(page) => picker.change({ page })}
          onPageSizeChange={(pageSize) => picker.change({ pageSize })}
        />
      )}
    </V2LinkSelectionModal>
  );
};
GarageCashflowStatementPicker.displayName = "GarageCashflowStatementPicker";
