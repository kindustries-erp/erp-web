import React from "react";
import {
  BookOpen,
  Building2,
  CreditCard,
  Factory,
  Layers,
  Package,
  PackageCheck,
  PackageMinus,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  User,
  Wrench,
} from "lucide-react";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { TraceabilityNodeType } from "../../types/traceability.type";

/** Trả về icon phân hệ tương ứng cho từng loại chứng từ */
export function getDocTypeIcon(
  docType?: TraceabilityNodeType,
): React.ReactNode {
  switch (docType) {
    case "INVOICE":
      return <Receipt className="h-3 w-3 shrink-0 opacity-90" />;
    case "BANK_TXN":
      return <CreditCard className="h-3 w-3 shrink-0 opacity-90" />;
    case "PURCHASE_ORDER":
      return <ShoppingCart className="h-3 w-3 shrink-0 opacity-90" />;
    case "SALES_ORDER":
      return <ShoppingBag className="h-3 w-3 shrink-0 opacity-90" />;
    case "GOODS_RECEIPT":
      return <PackageCheck className="h-3 w-3 shrink-0 opacity-90" />;
    case "GOODS_ISSUE":
      return <PackageMinus className="h-3 w-3 shrink-0 opacity-90" />;
    case "GARAGE_CASE":
      return <Wrench className="h-3 w-3 shrink-0 opacity-90" />;
    case "INVENTORY_ITEM":
      return <Package className="h-3 w-3 shrink-0 opacity-90" />;
    case "PRODUCTION_ORDER":
      return <Factory className="h-3 w-3 shrink-0 opacity-90" />;
    case "BOM":
      return <Layers className="h-3 w-3 shrink-0 opacity-90" />;
    case "JOURNAL_ENTRY":
      return <BookOpen className="h-3 w-3 shrink-0 opacity-90" />;
    default:
      return null;
  }
}

/** Icon phân biệt đối tác Nhà Cung Cấp hoặc Khách Hàng */
export function getPartnerIcon(
  isSupplier?: boolean,
  isCustomer?: boolean,
): React.ReactNode {
  if (isSupplier) {
    return <Building2 className="h-3.5 w-3.5 shrink-0 text-muted-fg" />;
  }
  if (isCustomer) {
    return <User className="h-3.5 w-3.5 shrink-0 text-muted-fg" />;
  }
  return null;
}

/** Tooltip chuẩn ứng dụng nổi trên cả Drawer và chế độ Toàn màn hình */
export function V2TraceTooltip({
  content,
  children,
}: {
  content?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <AppTooltip
      content={content}
      delayDuration={250}
      className="z-[800] max-w-[320px] whitespace-normal break-words"
      triggerOnFocus={false}
    >
      {children}
    </AppTooltip>
  );
}

const COMPACT_DIVIDER =
  "border-t border-[color-mix(in_srgb,var(--border)_75%,transparent)] pt-2";

/** Hàng chân thẻ gọn: ngày bên trái, giá trị tiền hoặc dấu bảo mật bên phải */
export function CompactDateAmountRow({
  dateText,
  value,
  valueClassName,
}: {
  dateText: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between font-mono text-[13px]",
        COMPACT_DIVIDER,
      )}
    >
      <V2Text as="span" className="font-sans text-xs text-muted-fg">
        {dateText}
      </V2Text>
      <V2Text as="span" className={valueClassName}>
        {value}
      </V2Text>
    </div>
  );
}

/** Tính class CSS cho vỏ thẻ node theo trạng thái selected / current / hover / dragging */
export function getTraceNodeCardClassName({
  selected,
  isCurrent,
  dragging,
  restricted,
}: {
  selected?: boolean;
  isCurrent?: boolean;
  dragging?: boolean;
  restricted?: boolean;
}): string {
  const hoverCls =
    "hover:-translate-y-1 hover:shadow-[0_14px_30px_-8px_rgba(0,0,0,0.18),0_6px_14px_-4px_rgba(0,0,0,0.10)]";
  const stateCls = selected
    ? "-translate-y-0.5 border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_6%,var(--surface))] shadow-[0_18px_38px_-10px_color-mix(in_srgb,var(--primary)_38%,transparent),0_8px_18px_-6px_rgba(0,0,0,0.16)]"
    : isCurrent
      ? cn(
          "border-border bg-[color-mix(in_srgb,var(--primary)_3%,var(--surface))] shadow-[var(--item-shadow),0_4px_12px_-3px_rgba(0,0,0,0.08)]",
          hoverCls,
          "hover:bg-[color-mix(in_srgb,var(--primary)_6%,var(--surface))]",
        )
      : cn(
          "border-border shadow-[var(--item-shadow),0_4px_12px_-3px_rgba(0,0,0,0.08)]",
          hoverCls,
          "hover:bg-[color-mix(in_srgb,var(--surface)_96%,var(--foreground)_4%)]",
        );

  const motionCls = dragging
    ? "!transition-none shadow-none"
    : "transition-all duration-200 ease-out will-change-transform";

  return cn(
    "relative flex items-stretch overflow-hidden rounded-xl border bg-surface text-left",
    stateCls,
    motionCls,
    restricted && "border-dashed bg-muted opacity-85",
  );
}
