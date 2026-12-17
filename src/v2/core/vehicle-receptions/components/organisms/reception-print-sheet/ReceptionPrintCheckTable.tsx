import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { printColumns } from "../../../domain/rules/receptionPrintLayout.rule";
import {
  CheckResult,
  type ReceptionCheckSection,
} from "../../../domain/types/vehicleReception.types";

export interface ReceptionPrintCheckTableProps {
  section?: ReceptionCheckSection;
  /** Chữ nhỏ bên phải tiêu đề khối (vd. diễn giải OK/NG) */
  legend?: string;
  /** Thay tiêu đề khối ở ô đầu (vd. "Số Km: …" của khối nội thất); khi có thì hàng đầu không tô nền */
  headLabel?: React.ReactNode;
  /** Dòng ghi chú "Khác:" / "Vật dụng khác:" cuối khối */
  otherLabel?: string;
  /** Số dòng trống để in ra ô viết tay khi khối không có dữ liệu ghi chú */
  otherLines?: number;
}

const CELL = "border border-black px-1 leading-[1.35]";

/** Một khối kiểm tra kiểu bảng như mẫu Excel: tên hạng mục và cột OK/NG hoặc Có/K, đánh dấu ✓. */
export const ReceptionPrintCheckTable: React.FC<
  ReceptionPrintCheckTableProps
> = ({ section, legend, headLabel, otherLabel, otherLines = 0 }) => {
  const { t } = useV2Translation();
  if (!section) return null;
  const cols = printColumns(section.resultType);
  const colLabel = (c: CheckResult) => t(`v2.vehicleReceptions.print.col.${c}`);

  return (
    <table
      className="w-full border-collapse"
      data-print-section={section.sectionCode}
    >
      <thead>
        <tr className={headLabel ? undefined : "bg-neutral-200"}>
          <th className={`${CELL} text-left`}>
            {headLabel ?? (
              <span className="font-bold">{section.sectionName}</span>
            )}
            {legend && (
              <span className="float-right text-[8px] font-semibold italic">
                {legend}
              </span>
            )}
          </th>
          {cols.map((c) => (
            <th
              key={c}
              className={`${CELL} w-6 text-center text-[8px] font-normal`}
            >
              {colLabel(c)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {section.items.map((i) => (
          <tr key={i.itemCode}>
            <td className={CELL}>
              {i.itemName}
              {i.note && <i className="text-[8px]"> ({i.note})</i>}
            </td>
            {cols.map((c) => (
              <td key={c} className={`${CELL} text-center font-bold`}>
                {i.result === c ? "✓" : ""}
              </td>
            ))}
          </tr>
        ))}
        {otherLabel && (
          <tr>
            <td colSpan={cols.length + 1} className={CELL}>
              {otherLabel}: {section.otherNote ?? ""}
              {!section.otherNote &&
                Array.from({ length: otherLines }, (_, n) => (
                  <span
                    key={n}
                    className="block border-b border-dotted border-black"
                  >
                    &nbsp;
                  </span>
                ))}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};
ReceptionPrintCheckTable.displayName = "ReceptionPrintCheckTable";
