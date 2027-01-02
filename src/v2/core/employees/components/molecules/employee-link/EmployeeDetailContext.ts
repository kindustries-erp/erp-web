import * as React from "react";

/** Hàm mở hồ sơ nhân viên của trang; null khi trang không có hoặc người dùng không được xem Nhân viên. */
export const EmployeeDetailContext = React.createContext<
  ((employeeId: string) => void) | null
>(null);
