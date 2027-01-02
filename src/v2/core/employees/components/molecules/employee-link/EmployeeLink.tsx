import * as React from "react";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import { EmployeeDetailContext } from "./EmployeeDetailContext";

export interface EmployeeLinkProps {
  /** Trống: người không có trong danh sách nhân viên (ví dụ chỉ có trên file C12). */
  employeeId?: string | null;
  /** Chữ hiển thị: tên, mã hoặc cả hai. */
  text: string;
  className?: string;
  textClassName?: string;
}

/**
 * Tên hoặc mã nhân viên, bấm mở hồ sơ (`EmployeeDetailProvider` đặt ở trang). Không kích hoạt thao tác
 * của dòng chứa nó. Thiếu quyền xem Nhân viên hoặc thiếu id thì là chữ thường.
 */
export function EmployeeLink({
  employeeId,
  text,
  className,
  textClassName,
}: EmployeeLinkProps) {
  const open = React.useContext(EmployeeDetailContext);
  return (
    <V2TableText
      text={text}
      className={className}
      textClassName={textClassName}
      onTextClick={open && employeeId ? () => open(employeeId) : undefined}
    />
  );
}
