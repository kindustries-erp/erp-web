import * as React from "react";
import { readBlobErrorMessage, saveBlob } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { cashflowImportApi } from "../../api/cashflowImportApi";
import type {
  CashflowBankAccount,
  CashflowCashBook,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";
import { templateFileName } from "./CashflowImportDrawer.helper";

/** Tải file mẫu import của tài khoản đang chọn (API dựng, dùng cho mọi ngân hàng và sổ quỹ). */
export function useCashflowImportTemplate(
  sourceType: CashflowSourceType,
  account?: CashflowBankAccount | CashflowCashBook,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const [downloading, setDownloading] = React.useState(false);

  const download = async () => {
    if (!account) return;
    setDownloading(true);
    try {
      const blob = await cashflowImportApi.downloadTemplate({
        sourceType,
        accountId: account.id,
      });
      saveBlob(blob, templateFileName(account));
    } catch (error) {
      showToast({
        title:
          (await readBlobErrorMessage(error)) ||
          t("v2.cashflowManagement.import.templateError"),
        variant: "destructive",
      });
    } finally {
      setDownloading(false);
    }
  };

  return { downloading, download };
}
