import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { printDateParts } from "../../../domain/rules/receptionPrintLayout.rule";

export interface ReceptionPrintSignaturesProps {
  receivedAt: string | null;
  deliveredAt: string | null;
}

const CELL = "border border-black px-1";

/** Dòng ký cuối phiếu như mẫu: Tiếp nhận / Giao xe, mỗi bên Khách hàng và Tư vấn dịch vụ ký tay. */
export const ReceptionPrintSignatures: React.FC<
  ReceptionPrintSignaturesProps
> = ({ receivedAt, deliveredAt }) => {
  const { t } = useV2Translation();
  const p = (key: string) => t(`v2.vehicleReceptions.print.${key}`);
  const dateLine = (iso: string | null) => {
    const parts = printDateParts(iso);
    return parts
      ? t("v2.vehicleReceptions.print.dateLine", parts)
      : p("dateBlank");
  };
  return (
    <table className="mt-2 w-full table-fixed border-collapse break-inside-avoid">
      <tbody>
        <tr>
          {[
            [p("receptionAt"), dateLine(receivedAt)],
            [p("deliveryAt"), dateLine(deliveredAt)],
          ].map(([label, line]) => (
            <td
              key={label}
              colSpan={2}
              className={`${CELL} bg-neutral-200 text-center`}
            >
              <b>{label}:</b> {line}
            </td>
          ))}
        </tr>
        <tr>
          {["customerSign", "advisorSign", "customerSign", "advisorSign"].map(
            (k, n) => (
              <td key={n} className={`${CELL} h-[22mm] text-center align-top`}>
                {p(k)}
              </td>
            ),
          )}
        </tr>
      </tbody>
    </table>
  );
};
ReceptionPrintSignatures.displayName = "ReceptionPrintSignatures";
