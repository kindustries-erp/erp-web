import * as React from "react";
import type { ReceptionCheckSection } from "../../../domain/types/vehicleReception.types";
import { ReceptionPrintCheckTable } from "./ReceptionPrintCheckTable";

export interface ReceptionPrintChecksProps {
  sections: ReceptionCheckSection[];
}

/** Các khối thêm trong cấu hình (không có vị trí trên mẫu): xếp 2 cột cuối trang. */
export const ReceptionPrintChecks: React.FC<ReceptionPrintChecksProps> = ({
  sections,
}) => {
  if (!sections.length) return null;
  return (
    <div className="grid grid-cols-2 items-start gap-2">
      {sections.map((s) => (
        <ReceptionPrintCheckTable key={s.sectionCode} section={s} />
      ))}
    </div>
  );
};
ReceptionPrintChecks.displayName = "ReceptionPrintChecks";
