import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { moneyToWords } from "@/v2/shared/utils/v2MoneyWords";
import {
  formatPrintNumber,
  type GarageRepairQuotePrintModel,
} from "./garageCasePrint.helper";
import "./garageCasePrint.locale";

export interface GarageRepairQuotePrintFooterProps {
  totals: GarageRepairQuotePrintModel["totals"];
  advisorName: string;
  /** Ghi chú sửa chữa khi hoàn thành; trống thì không in khung. */
  completionNote?: string | null;
}

/** Cuối báo giá: ghi chú bảo hành, ghi chú sửa chữa, tổng tiền, số tiền bằng chữ và ba ô chữ ký. */
export function GarageRepairQuotePrintFooter({
  totals,
  advisorName,
  completionNote,
}: GarageRepairQuotePrintFooterProps) {
  const { t, locale } = useV2Translation();
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
  const rows: [string, number, boolean?][] = [
    [q("subtotal", "Cộng"), totals.subtotal],
    [q("discount", "Tổng CK"), totals.discount],
    [q("vat", "Thuế VAT"), totals.vat],
    [q("grandTotal", "Tổng cộng"), totals.total, true],
    [q("paid", "Đã TT"), totals.paid],
    [q("remaining", "Còn phải TT"), totals.remaining, true],
  ];
  const note = completionNote?.trim();
  const signers = [
    q("signAdvisor", "CỐ VẤN DỊCH VỤ"),
    q("signDirector", "GIÁM ĐỐC DỊCH VỤ"),
    q("signCustomer", "KHÁCH HÀNG"),
  ];
  return (
    <>
      <div className="mt-2 flex items-start justify-between gap-4">
        <div className="flex w-1/2 flex-col gap-1">
          <p className="rounded border border-black p-1.5 italic">
            {q(
              "note",
              "Báo giá có giá trị trong 7 ngày từ thời điểm báo giá. Bảo hành 1 năm hoặc 20.000 km theo tiêu chuẩn của điều kiện bảo hành.",
            )}
          </p>
          {note ? (
            <p
              data-testid="print-quote-completion-note"
              className="whitespace-pre-line rounded border border-black p-1.5"
            >
              <span className="font-bold">
                {q("completionNote", "Ghi chú")}:
              </span>{" "}
              {note}
            </p>
          ) : null}
        </div>
        <dl className="w-5/12" data-testid="print-quote-totals">
          {rows.map(([label, value, bold]) => (
            <div
              key={label}
              className={`flex justify-between gap-2 ${bold ? "font-bold" : ""}`}
            >
              <dt>{label}</dt>
              <dd>{formatPrintNumber(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-1 italic">
        {q("inWords", "Số tiền bằng chữ")}: {moneyToWords(totals.total, locale)}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-3 text-center">
        {signers.map((label, index) => (
          <div key={label} className="min-h-24">
            <p className="font-bold">{label}</p>
            <p className="italic">{q("signNote", "(Ký, họ tên)")}</p>
            {index === 0 && advisorName ? (
              <p className="mt-14 font-bold">{advisorName}</p>
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}
