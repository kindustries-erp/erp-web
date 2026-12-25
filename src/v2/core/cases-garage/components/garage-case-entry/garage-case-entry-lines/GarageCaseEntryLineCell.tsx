import * as React from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2Input,
  V2NumberInput,
  V2Text,
  V2ToolbarIconButton,
} from "@/v2/shared/components";
import {
  LineItemSearchFieldKind,
  LineItemSearchInput,
  type LineItemSearchPick,
} from "@/v2/shared/context/LineItemSearchFieldContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseLine } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import {
  computeGarageEntryLineAmount,
  GARAGE_LINE_TYPE_PARTS,
  GARAGE_LINE_TYPE_SERVICE,
  isGarageServiceDraft,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import { applyGarageItemPickToLine } from "../garageCaseEntryLinePick.helper";
import { GarageEntryLineColumn as C } from "./GarageCaseEntryLines.columns";
import {
  GarageCaseEntryLineDiscountCell,
  GarageCaseEntryLineDiscountPair,
} from "./GarageCaseEntryLineDiscountCell";

export interface GarageCaseEntryLineCellProps {
  column: string;
  draft: GarageCaseEntryLineDraft;
  index: number;
  /** Dòng đang lưu (bỏ trống với dòng mới). */
  original?: GarageCaseLine;
  editing: boolean;
  /** Tô đỏ ô thuế suất. */
  taxInvalid?: boolean;
  onChange: (draft: GarageCaseEntryLineDraft) => void;
  onRemove: () => void;
  onRevert?: () => void;
}

type NumberField = "quantity" | "unitPrice" | "taxRate";

const NUMBER_FIELDS: Partial<Record<string, NumberField>> = {
  [C.QUANTITY]: "quantity",
  [C.UNIT_PRICE]: "unitPrice",
  [C.TAX_RATE]: "taxRate",
};

/** Một ô của bảng nhập dòng: chữ khi xem, ô nhập khi sửa. */
export function GarageCaseEntryLineCell({
  column,
  draft,
  index,
  original,
  editing,
  taxInvalid = false,
  onChange,
  onRemove,
  onRevert,
}: GarageCaseEntryLineCellProps) {
  const { t } = useV2Translation();
  const label = (key: string, fallback: string) =>
    `${t(`v2.garageCaseEntry.columns.${key}`, fallback)} ${index + 1}`;
  const numberField = NUMBER_FIELDS[column];

  if (column === C.INDEX) return index + 1;
  if (
    column === C.AMOUNT ||
    column === C.TAX_AMOUNT ||
    column === C.AFTER_TAX_AMOUNT
  ) {
    const amounts = computeGarageEntryLineAmount(draft, original);
    const value =
      column === C.AMOUNT
        ? amounts.beforeTax
        : column === C.TAX_AMOUNT
          ? amounts.taxAmount
          : amounts.withTax;
    return formatQuoteNumber(value);
  }
  if (
    column === C.DISCOUNT_RATE ||
    column === C.DISCOUNT ||
    column === C.DISCOUNT_PAIR
  ) {
    const discount = {
      base: (draft.quantity ?? 0) * (draft.unitPrice ?? 0),
      amount: draft.lineDiscountAmount,
      editing,
      onChange: (lineDiscountAmount: number | null) =>
        onChange({ ...draft, lineDiscountAmount }),
    };
    const rateLabel = label(C.DISCOUNT_RATE, "CK (%)");
    const amountLabel = label(C.DISCOUNT, "Chiết khấu");
    if (column === C.DISCOUNT_PAIR)
      return (
        <GarageCaseEntryLineDiscountPair
          {...discount}
          rateLabel={rateLabel}
          amountLabel={amountLabel}
        />
      );
    const isRate = column === C.DISCOUNT_RATE;
    return (
      <GarageCaseEntryLineDiscountCell
        {...discount}
        mode={isRate ? "rate" : "amount"}
        label={isRate ? rateLabel : amountLabel}
      />
    );
  }
  if (numberField) {
    if (!editing) return formatQuoteNumber(draft[numberField]);
    const invalid = taxInvalid && numberField === "taxRate";
    return (
      <V2NumberInput
        aria-label={label(column, column)}
        aria-invalid={invalid || undefined}
        className={invalid ? "border-destructive" : undefined}
        sizeVariant="xs"
        min={0}
        max={numberField === "taxRate" ? 100 : undefined}
        decimals={numberField === "quantity" ? 4 : 2}
        // Ô hẹp: nút máy tính chiếm chỗ của số, chỉ giữ ở đơn giá.
        showCalculator={numberField === "unitPrice"}
        value={draft[numberField]}
        onValueChange={(value) => onChange({ ...draft, [numberField]: value })}
      />
    );
  }
  if (column === C.TYPE) {
    const isService = isGarageServiceDraft(draft);
    const code = isService ? GARAGE_LINE_TYPE_SERVICE : GARAGE_LINE_TYPE_PARTS;
    const text = t(`v2.garageCaseEntry.lineTypes.${code}`, code);
    if (!editing) return text;
    return (
      <V2Button
        size="xs"
        variant="outline"
        aria-label={label("type", "Loại")}
        onClick={() =>
          onChange({
            ...draft,
            productTypeCode: isService
              ? GARAGE_LINE_TYPE_PARTS
              : GARAGE_LINE_TYPE_SERVICE,
            isOutsourced: false,
          })
        }
      >
        {text}
      </V2Button>
    );
  }
  if (column === C.CODE || column === C.NAME) {
    const isCode = column === C.CODE;
    const key = isCode ? "productCode" : "productName";
    if (!editing) return draft[key] || "—";
    // Gõ mã hoặc tên đều tìm trong danh mục; chọn thì điền theo danh mục (`applyGarageItemPickToLine`).
    const pick = (item: LineItemSearchPick) =>
      onChange(applyGarageItemPickToLine(draft, item));
    return (
      <LineItemSearchInput
        ariaLabel={isCode ? label("code", "Mã SP") : label(column, column)}
        field={
          isCode ? LineItemSearchFieldKind.CODE : LineItemSearchFieldKind.NAME
        }
        multiline={!isCode}
        value={draft[key]}
        onTextChange={(value) => onChange({ ...draft, [key]: value })}
        onPick={pick}
      />
    );
  }
  if (column === C.UNIT) {
    const key = "unitName";
    if (!editing) return draft[key] || "—";
    return (
      <V2Input
        sizeVariant="xs"
        aria-label={label(column, column)}
        value={draft[key]}
        onChange={(event) => onChange({ ...draft, [key]: event.target.value })}
      />
    );
  }
  if (editing) {
    return (
      <V2ToolbarIconButton
        label={`${t("v2.garageCaseEntry.removeLine", "Xóa dòng")} ${index + 1}`}
        icon={<Trash2 className="size-3.5" />}
        onClick={onRemove}
      />
    );
  }
  if (!original?.overriddenFields?.length) return null;
  return (
    <V2Text variant="caption" className="inline-flex items-center gap-1">
      <V2Badge variant="warning">
        {t("v2.garageCaseEntry.overridden", "Đã sửa ở ERP")}
      </V2Badge>
      {onRevert && (
        <V2ToolbarIconButton
          label={`${t("v2.garageCaseEntry.revert", "Về giá trị KGara")} ${index + 1}`}
          icon={<RotateCcw className="size-3.5" />}
          onClick={onRevert}
        />
      )}
    </V2Text>
  );
}
