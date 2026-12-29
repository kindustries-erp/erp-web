import * as React from "react";
import { ExternalLink } from "lucide-react";
import { V2Button, V2CopyButton } from "@/v2/shared/components/atoms";
import { openErpDocument } from "@/v2/shared/components/organisms/v2-document-traceability/utils/traceability.openDocument";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { cn } from "@/v2/shared/utils/cn";

/** Chứng từ mở được từ chat. `invoiceV1`: hóa đơn chỉ có ở bảng cũ, mở bằng màn hình hóa đơn cũ. */
export type DebtDiagnosisDocKind =
  | "case"
  | "receipt"
  | "bankLine"
  | "invoice"
  | "invoiceV1";

const DOC_TYPE = {
  case: "garage_case",
  receipt: "cashflow_voucher",
  bankLine: "cashflow_management",
  invoice: "invoice",
} as const;

/** Mở drawer chứng từ ở cấp app (store tự kiểm quyền xem). Trả false khi không mở được. */
export function openDebtDiagnosisDoc(
  kind: DebtDiagnosisDocKind,
  id: string,
): boolean {
  if (kind === "invoiceV1") return openErpDocument("INVOICE", id);
  return useV2GlobalDocumentDrawerStore
    .getState()
    .openGlobalDocument({ docType: DOC_TYPE[kind], recordId: id });
}

export interface DebtDiagnosisDocLinkProps {
  kind: DebtDiagnosisDocKind;
  id: string;
  /** Mã chứng từ, dùng cho chữ hiển thị và nhãn trợ năng. */
  label: string;
  /** Chữ hiển thị khác mã (vd. "Xem sao kê"). */
  children?: React.ReactNode;
  className?: string;
  /** Lớp cho khung bọc mã và nút sao chép (vd. chiếm phần còn lại của hàng). */
  wrapperClassName?: string;
}

/**
 * Mã chứng từ bấm được trong chat: mở drawer ngay trên trang, đóng drawer thì quay lại chat.
 * Khi chữ hiển thị chính là mã thì có thêm nút sao chép mã bên cạnh.
 */
export const DebtDiagnosisDocLink: React.FC<DebtDiagnosisDocLinkProps> = ({
  kind,
  id,
  label,
  children,
  className,
  wrapperClassName,
}) => {
  const { t } = useV2Translation();
  const title = t("v2.debts.diagnosis.open", { code: label });
  const link = (
    <V2Button
      type="button"
      variant="link"
      size="sm"
      title={title}
      aria-label={title}
      data-testid={`debt-diagnosis-open-${kind}`}
      rightIcon={<ExternalLink aria-hidden className="h-3 w-3 shrink-0" />}
      onClick={() => openDebtDiagnosisDoc(kind, id)}
      className={cn(
        "h-auto min-h-0 gap-1 p-0 text-left break-all whitespace-normal",
        className,
      )}
    >
      {children ?? label}
    </V2Button>
  );
  if (children) return link;
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-0.5",
        wrapperClassName,
      )}
    >
      {link}
      <V2CopyButton
        value={label}
        label={t("v2.debts.diagnosis.copy", { code: label })}
        className="shrink-0"
      />
    </span>
  );
};
DebtDiagnosisDocLink.displayName = "DebtDiagnosisDocLink";
