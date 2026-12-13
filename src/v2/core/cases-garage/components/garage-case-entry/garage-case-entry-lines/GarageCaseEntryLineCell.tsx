import * as React from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2Input,
  V2NumberInput,
  V2Stack,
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
  garageLineTypeOfItem,
  GARAGE_LINE_TYPE_SERVICE,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import { GarageEntryLineColumn as C } from "./GarageCaseEntryLines.columns";

export interface GarageCaseEntryLineCellProps {
  column: string;
  draft: GarageCaseEntryLineDraft;
  index: number;
  /** Dòng đang lưu (bỏ trống với dòng mới). */
  original?: GarageCaseLine;
  editing: boolean;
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
  onChange,
  onRemove,
  onRevert,
}: GarageCaseEntryLineCellProps) {
  const { t } = useV2Translation();
  const label = (key: string, fallback: string) =>
    `${t(`v2.garageCaseEntry.columns.${key}`, fallback)} ${index + 1}`;
  const numberField = NUMBER_FIELDS[column];
  const [discountMode, setDiscountMode] = React.useState<"amount" | "percent">(
    "amount",
  );
  const [discountPct, setDiscountPct] = React.useState<number | null>(null);

  if (column === C.INDEX) return index + 1;
  if (column === C.AMOUNT) {
    return formatQuoteNumber(
      computeGarageEntryLineAmount(draft, original).beforeTax,
    );
  }
  if (column === C.DISCOUNT) {
    if (!editing) return formatQuoteNumber(draft.lineDiscountAmount);
    const base = (draft.quantity ?? 0) * (draft.unitPrice ?? 0);
    return (
      <V2Stack gap="xs" className="flex-row items-center">
        <V2NumberInput
          aria-label={label(column, column)}
          sizeVariant="xs"
          min={0}
          max={discountMode === "percent" ? 100 : undefined}
          decimals={2}
          value={
            discountMode === "percent" ? discountPct : draft.lineDiscountAmount
          }
          onValueChange={(value) => {
            if (discountMode === "percent") {
              setDiscountPct(value);
              onChange({
                ...draft,
                lineDiscountAmount:
                  value === null
                    ? null
                    : Math.round(((base * value) / 100) * 100) / 100,
              });
            } else {
              onChange({ ...draft, lineDiscountAmount: value });
            }
          }}
        />
        <V2Button
          type="button"
          size="xs"
          variant="ghost"
          className="h-6 shrink-0 px-1 text-[10px] text-muted-fg"
          aria-label={`${label(column, column)} mode`}
          onClick={() => {
            if (discountMode === "amount") {
              const nextPct =
                base > 0 && draft.lineDiscountAmount != null
                  ? Math.round((draft.lineDiscountAmount / base) * 10000) / 100
                  : null;
              setDiscountPct(nextPct);
              setDiscountMode("percent");
            } else {
              setDiscountMode("amount");
            }
          }}
        >
          {discountMode === "percent"
            ? t("v2.garageCaseEntry.discountModePercent", "%")
            : t("v2.garageCaseEntry.discountModeAmount", "đ")}
        </V2Button>
      </V2Stack>
    );
  }
  if (numberField) {
    if (!editing) return formatQuoteNumber(draft[numberField]);
    return (
      <V2NumberInput
        aria-label={label(column, column)}
        sizeVariant="xs"
        min={0}
        max={numberField === "taxRate" ? 100 : undefined}
        decimals={numberField === "quantity" ? 4 : 2}
        value={draft[numberField]}
        onValueChange={(value) => onChange({ ...draft, [numberField]: value })}
      />
    );
  }
  if (column === C.TYPE) {
    const isService = draft.productTypeCode === GARAGE_LINE_TYPE_SERVICE;
    const code = isService ? GARAGE_LINE_TYPE_SERVICE : GARAGE_LINE_TYPE_PARTS;
    const text = t(`v2.garageCaseEntry.lineTypes.${code}`, code);
    if (!editing) return text;
    return (
      <V2Button
        size="sm"
        variant="outline"
        aria-label={label("type", "Loại")}
        onClick={() =>
          onChange({
            ...draft,
            productTypeCode: isService
              ? GARAGE_LINE_TYPE_PARTS
              : GARAGE_LINE_TYPE_SERVICE,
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
    // Gõ mã hoặc tên đều tìm trong danh mục; chọn thì điền mã, tên, ĐVT, loại dòng
    // và đơn giá theo danh mục (mã chưa có giá thì giữ đơn giá đang nhập).
    const pick = (item: LineItemSearchPick) =>
      onChange({
        ...draft,
        productCode: item.itemCode,
        productName: item.itemName || draft.productName,
        unitName: item.unit ?? draft.unitName,
        productTypeCode: garageLineTypeOfItem(item.itemType),
        unitPrice: item.unitPrice ?? draft.unitPrice,
      });
    return (
      <LineItemSearchInput
        ariaLabel={isCode ? label("code", "Mã SP") : label(column, column)}
        field={
          isCode ? LineItemSearchFieldKind.CODE : LineItemSearchFieldKind.NAME
        }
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
