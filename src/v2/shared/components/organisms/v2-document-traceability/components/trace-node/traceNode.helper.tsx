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
import {
  AppTooltip,
  type V2TooltipProps,
} from "@/v2/shared/components/atoms/v2-tooltip";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { NodeProps } from "@xyflow/react";
import type { TraceabilityNodeType } from "../../types/traceability.type";
import type { TraceDocFlowNode } from "../../types/traceability.flow.type";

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
  side = "top",
  children,
}: {
  content?: React.ReactNode;
  side?: V2TooltipProps["side"];
  children: React.ReactNode;
}) {
  return (
    <AppTooltip
      content={content}
      side={side}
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
  const restingShadow =
    "shadow-[0_8px_22px_-8px_rgba(15,23,42,0.16),0_2px_6px_-1px_rgba(15,23,42,0.08)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_12px_28px_-6px_rgba(0,0,0,0.62),0_4px_10px_-2px_rgba(0,0,0,0.42)]";
  const hoverCls =
    "hover:-translate-y-1 hover:shadow-[0_18px_36px_-10px_rgba(15,23,42,0.22),0_8px_16px_-6px_rgba(15,23,42,0.12)] dark:hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_20px_40px_-8px_rgba(0,0,0,0.75),0_8px_18px_-4px_rgba(0,0,0,0.5)]";
  const stateCls = selected
    ? "-translate-y-0.5 border-[color-mix(in_srgb,var(--primary)_50%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_6%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--primary)_12%,color-mix(in_srgb,var(--surface)_90%,var(--foreground)_10%))] shadow-[0_20px_42px_-10px_color-mix(in_srgb,var(--primary)_38%,transparent),0_10px_20px_-6px_rgba(0,0,0,0.22)]"
    : isCurrent
      ? cn(
          "border-[color-mix(in_srgb,var(--primary)_40%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_4%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--primary)_9%,color-mix(in_srgb,var(--surface)_90%,var(--foreground)_10%))]",
          restingShadow,
          hoverCls,
          "hover:bg-[color-mix(in_srgb,var(--primary)_7%,var(--surface))]",
        )
      : cn(
          "border-[color-mix(in_srgb,var(--foreground)_13%,var(--border))] dark:border-[color-mix(in_srgb,var(--foreground)_16%,var(--border))] dark:bg-[color-mix(in_srgb,var(--surface)_90%,var(--foreground)_10%)]",
          restingShadow,
          hoverCls,
          "hover:bg-[color-mix(in_srgb,var(--surface)_97%,var(--foreground)_3%)]",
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

/** Bộ so sánh memo cho thẻ chứng từ để tránh render lại không cần thiết khi pan/zoom */
export function areTraceNodePropsEqual(
  prev: NodeProps<TraceDocFlowNode>,
  next: NodeProps<TraceDocFlowNode>,
): boolean {
  return (
    prev.selected === next.selected &&
    prev.dragging === next.dragging &&
    prev.data.node === next.data.node &&
    prev.data.allowEdit === next.data.allowEdit &&
    prev.data.isExpanded === next.data.isExpanded &&
    prev.data.handleRole === next.data.handleRole &&
    prev.data.direction === next.data.direction &&
    prev.data.collapsedChildrenCount === next.data.collapsedChildrenCount &&
    prev.data.collapsedGroupId === next.data.collapsedGroupId &&
    prev.data.branchGroupId === next.data.branchGroupId &&
    prev.data.branchLinksCount === next.data.branchLinksCount &&
    prev.data.isBranchCollapsed === next.data.isBranchCollapsed
  );
}
