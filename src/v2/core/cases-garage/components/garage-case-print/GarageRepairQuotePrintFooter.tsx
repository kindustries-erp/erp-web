import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { moneyToWords } from "@/v2/shared/utils/v2MoneyWords";
import {
  formatQuotePrintNumber,
  type GarageRepairQuotePrintModel,
} from "./garageCasePrint.helper";
import { hasGarageOverPayment } from "./garageCasePrintPayment.helper";
import { QUOTE_BOX, QUOTE_SMALL } from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

export interface GarageRepairQuotePrintFooterProps {
  totals: GarageRepairQuotePrintModel["totals"];
  advisorName: string;
  /** Ghi chú sửa chữa khi hoàn thành; trống thì không in dòng ghi chú. */
  completionNote?: string | null;
}

/** Chiều cao từng dòng tổng tiền theo mẫu (pt); mẫu không chia đều. Dòng thêm ngoài mẫu dùng `EXTRA_ROW_HEIGHT`. */
const TOTAL_ROW_HEIGHTS = [12.2, 12.2, 13, 13.2, 10.4, 12.3, 12.3];
const EXTRA_ROW_HEIGHT = 12.2;
/** Ba ô chữ ký đặt theo tâm cột của mẫu (không chia đều). */
const SIGN_GRID = "grid grid-cols-[182pt_145pt_1fr] text-center";

/** Cuối báo giá: ô ghi chú bảo hành, khối tổng tiền, số tiền bằng chữ và ba ô chữ ký. */
export function GarageRepairQuotePrintFooter({
  totals,
  advisorName,
  completionNote,
}: GarageRepairQuotePrintFooterProps) {
  const { t, locale } = useV2Translation();
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
  const internal: [string, number][] =
    totals.internalPaid > 0
      ? [[q("internalPaid", "Nội bộ thanh toán"), totals.internalPaid]]
      : [];
  const rows: [string, number, boolean?][] = [
    [q("subtotal", "Cộng"), totals.subtotal],
    [q("discount", "Tổng CK"), totals.discount],
    ...internal,
    [q("vat", "Thuế VAT"), totals.vat],
    [q("grandTotal", "Tổng cộng"), totals.total],
    [q("paid", "Đã TT"), totals.paid, true],
    [q("remaining", "Còn phải TT"), totals.remaining, true],
  ];
  if (hasGarageOverPayment(totals))
    rows.push([q("over", "Thu dư"), totals.over, true]);
  const heights = [...TOTAL_ROW_HEIGHTS];
  if (internal.length) heights.splice(2, 0, EXTRA_ROW_HEIGHT);
  const note = completionNote?.trim();
  const signers = [
    q("signAdvisor", "CỐ VẤN DỊCH VỤ"),
    q("signDirector", "GIÁM ĐỐC DỊCH VỤ"),
    q("signCustomer", "KHÁCH HÀNG"),
  ];
  return (
    <>
      <div className="mt-[11.1pt] flex items-start justify-between pl-[0.15pt] pr-[3.85pt]">
        <div
          className={`${QUOTE_BOX} ${QUOTE_SMALL} flex min-h-[64.7pt] w-[396.1pt] flex-col justify-center pb-[1.3pt] pl-[2.2pt] leading-[9.8pt]`}
        >
          <p>
            {q(
              "note",
              "Báo giá có giá trị trong 7 ngày từ thời điểm báo giá. Bảo hành 1 năm hoặc 20.000 km theo tiêu chuẩn của điều kiện bảo hành.",
            )}
          </p>
          {note ? (
            <p
              data-testid="print-quote-completion-note"
              className="mt-[3pt] whitespace-pre-line"
            >
              <span className="font-bold">
                {q("completionNote", "Ghi chú")}:
              </span>{" "}
              {note}
            </p>
          ) : null}
        </div>
        <dl
          className="mt-[0.4pt] w-[122.8pt] font-bold"
          data-testid="print-quote-totals"
        >
          {rows.map(([label, value, large], index) => (
            <div
              key={label}
              className="flex items-center justify-between"
              style={{ height: `${heights[index]}pt` }}
            >
              <dt className={`italic ${large ? "text-[10.36pt]" : ""}`}>
                {label}:
              </dt>
              <dd>{formatQuotePrintNumber(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className={`${QUOTE_SMALL} mt-[0.8pt] pr-[1.5pt] text-right`}>
        {q("inWords", "Số tiền bằng chữ")}:{" "}
        <i>{moneyToWords(totals.total, locale)}</i>
      </p>
      <div className={`${SIGN_GRID} -ml-[0.5pt] mt-[5pt]`}>
        {signers.map((label, index) => (
          <div key={label} className={index === 2 ? "pl-[25.6pt]" : ""}>
            <p className="font-bold">{label}</p>
            <p className={`${QUOTE_SMALL} mt-[2.1pt] italic`}>
              {q("signNote", "(Ký, họ tên)")}
            </p>
            {index === 0 && advisorName ? (
              <p className="mt-[38.5pt] font-bold">{advisorName}</p>
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}
