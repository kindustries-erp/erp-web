import React from "react";
import { useTranslation } from "react-i18next";
import { BookOpen } from "lucide-react";
import { DrawerSection } from "@/shared/components/DrawerModal";
import { PostedAccountingSummary } from "@/shared/components/accounting/PostedAccountingSummary";
import type { BankTransactionAccountingSectionProps } from "./BankTransactionDetailDrawer.type";

export const BankTransactionAccountingSection = React.memo(
  function BankTransactionAccountingSection({
    transaction,
    editMode,
    isPosted,
    accountingEnabled,
    onToggleAccounting,
  }: BankTransactionAccountingSectionProps) {
    const { t } = useTranslation();

    return (
      <div className="space-y-4">
        <DrawerSection
          title={
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-primary" />
              <span>
                {t("bankStatement.tabAccountingTitle", {
                  defaultValue: "Hạch toán & Định khoản kế toán",
                })}
              </span>
            </div>
          }
          collapsible={true}
          defaultCollapsed={false}
        >
          <div className="py-1 space-y-2">
            <p className="text-xs text-muted-foreground">
              {t("bankStatement.legacyPostingNotice", {
                defaultValue:
                  "Sổ cũ không nhận bút toán mới. Bút toán mới nằm ở Nhật ký chung (v2).",
              })}
            </p>
            {editMode && isPosted && (
              <button
                type="button"
                onClick={onToggleAccounting}
                className="px-3 py-[5px] rounded-lg text-xs font-medium border border-border transition-colors hover:bg-muted"
              >
                {accountingEnabled
                  ? t("bankStatement.cancelPostingBtn", {
                      defaultValue: "Hủy hạch toán",
                    })
                  : t("bankStatement.keepPostingBtn", {
                      defaultValue: "Giữ bút toán",
                    })}
              </button>
            )}
            <PostedAccountingSummary
              isPosted={isPosted}
              journalEntryId={transaction?.journalEntryId}
              postingDate={transaction?.postingDate}
            />
          </div>
        </DrawerSection>
      </div>
    );
  },
);
