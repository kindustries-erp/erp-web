import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import {
  V2Button,
  V2Input,
  V2NumberInput,
  V2Text,
} from "@/v2/shared/components";
import { LineItemCodeInput } from "@/v2/shared/context/LineItemCodeFieldContext";
import { cn } from "@/v2/shared/utils/cn";
import { V2_DRAWER_FOCUS_RING_CLASS } from "@/v2/shared/utils/v2FocusRing";
import type { StockIssueLineCellContext } from "./StockIssueForm.type";

const fmt = (value: unknown) =>
  value === null || value === undefined || value === ""
    ? "—"
    : Number(value).toLocaleString("vi-VN");

const TEXT_LABEL = { itemName: "Tên hàng", unit: "ĐVT", notes: "Ghi chú" };

const text = (
  ctx: StockIssueLineCellContext,
  field: "itemName" | "unit" | "notes",
  className?: string,
) =>
  ctx.viewing ? (
    <V2Text className="text-xs">{ctx.line[field] || "—"}</V2Text>
  ) : (
    <V2Input
      sizeVariant="xs"
      aria-label={ctx.t(
        `v2.inventoryMovements.issue.lines.${field}`,
        TEXT_LABEL[field],
      )}
      value={ctx.line[field]}
      onChange={(e) => ctx.onPatch(ctx.index, { [field]: e.target.value })}
      className={cn(className, V2_DRAWER_FOCUS_RING_CLASS)}
    />
  );

/** Ô của bảng dòng phiếu xuất, tra theo id cột */
export const STOCK_ISSUE_LINE_CELLS: Record<
  string,
  (ctx: StockIssueLineCellContext) => ReactNode
> = {
  index: (ctx) => (
    <V2Text className="font-mono text-muted-fg text-xs">{ctx.index + 1}</V2Text>
  ),
  itemCode: (ctx) =>
    ctx.viewing ? (
      <V2Text className="font-mono text-xs">{ctx.line.itemCode || "—"}</V2Text>
    ) : (
      <LineItemCodeInput
        ariaLabel={ctx.t("v2.inventoryMovements.lines.itemCode", "Mã hàng")}
        value={ctx.line.itemCode}
        onPick={(pick) =>
          ctx.onPatch(ctx.index, {
            itemCode: pick.itemCode,
            ...(pick.itemName ? { itemName: pick.itemName } : {}),
            ...(pick.unit ? { unit: pick.unit } : {}),
          })
        }
        className={cn("font-mono", V2_DRAWER_FOCUS_RING_CLASS)}
      />
    ),
  itemName: (ctx) => text(ctx, "itemName"),
  unit: (ctx) => text(ctx, "unit", "text-center"),
  qty: (ctx) =>
    ctx.viewing ? (
      <V2Text className="tabular-nums font-semibold text-xs">
        {fmt(ctx.line.qty)}
      </V2Text>
    ) : (
      <V2NumberInput
        sizeVariant="xs"
        min={0}
        decimals={3}
        aria-label={ctx.t("v2.inventoryMovements.lines.qty", "Số lượng")}
        value={Number(ctx.line.qty) || 0}
        onValueChange={(val) =>
          ctx.onPatch(ctx.index, { qty: String(val ?? 0) })
        }
        className={cn(
          "text-right tabular-nums font-semibold",
          V2_DRAWER_FOCUS_RING_CLASS,
        )}
      />
    ),
  unitCost: (ctx) => (
    <V2Text className="tabular-nums text-xs">{fmt(ctx.line.unitCost)}</V2Text>
  ),
  amount: (ctx) => (
    <V2Text className="tabular-nums font-semibold text-xs">
      {fmt(ctx.line.amount)}
    </V2Text>
  ),
  notes: (ctx) => text(ctx, "notes"),
  remove: (ctx) => (
    <V2Button
      variant="ghost"
      size="icon-xs"
      onClick={() => ctx.onRemove(ctx.index)}
      aria-label={ctx.t("v2.common.remove", "Xóa")}
      className="h-7 w-7 text-muted-fg hover:text-destructive mx-auto"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </V2Button>
  ),
};
