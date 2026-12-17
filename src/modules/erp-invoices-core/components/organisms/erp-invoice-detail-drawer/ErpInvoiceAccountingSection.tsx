import React from "react";
import { useTranslation } from "react-i18next";
import { BookOpen } from "lucide-react";
import { DrawerSection } from "@/v2/shared/components";
import { Badge } from "@/v2/shared/ui/badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { PostedAccountingSummary } from "@/shared/components/accounting/PostedAccountingSummary";
import type {
  ErpInvoice,
  CreateErpInvoicePayload,
} from "@/modules/erp-invoices-core/api/erpInvoicesCoreApi";

export interface ErpInvoiceAccountingSectionProps {
  detailInvoice: ErpInvoice | null;
  form?: CreateErpInvoicePayload;
  editMode?: boolean;
  fieldSet?: (key: string, value: unknown) => void;
  pendingUnpost?: boolean;
  className?: string;
}

/** Bút toán sổ cũ của hóa đơn: chỉ xem và gỡ. Bút toán mới nằm ở Nhật ký chung (v2). */
export function ErpInvoiceAccountingSection({
  detailInvoice,
  form,
  editMode = false,
  fieldSet,
  pendingUnpost = false,
  className,
}: ErpInvoiceAccountingSectionProps) {
  const { t } = useTranslation("erpInvoices");

  if (!detailInvoice) return null;

  const isPosted = detailInvoice.postingStatus === "POSTED" && !pendingUnpost;
  const keepEntry = Boolean((form as any)?.accountingEnabled);

  return (
    <DrawerSection
      title={
        <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-foreground">
          <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
          <span>
            {t("accountingEntryTitle", "Định khoản nghiệp vụ kế toán")}
          </span>
        </div>
      }
      titleExtra={
        <Badge
          variant={isPosted ? "success" : "outline"}
          className="text-[10px] font-mono"
        >
          {isPosted
            ? t("statusPosted", "✓ ĐÃ HẠCH TOÁN")
            : t("statusUnposted", "CHƯA HẠCH TOÁN")}
        </Badge>
      }
      collapsible={true}
      defaultCollapsed={false}
      className={`mb-0 ${className || ""}`}
    >
      <div className="w-full space-y-3 pt-1">
        <p className="text-xs text-muted-foreground">
          {t(
            "legacyPostingNotice",
            "Sổ cũ không nhận bút toán mới. Bút toán mới nằm ở Nhật ký chung (v2).",
          )}
        </p>
        {editMode && isPosted && (
          <V2Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-xs cursor-pointer"
            onClick={() => fieldSet?.("accountingEnabled", !keepEntry)}
          >
            {keepEntry
              ? t("disableAccounting", "Hủy hạch toán")
              : t("keepAccounting", "Giữ bút toán")}
          </V2Button>
        )}
        <PostedAccountingSummary
          isPosted={isPosted}
          journalEntryId={detailInvoice.journalEntryId}
          postingDate={detailInvoice.postingDate}
        />
      </div>
    </DrawerSection>
  );
}
