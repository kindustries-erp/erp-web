import { GarageCaseSource } from "../domain/caseQuery.type";
import {
  GARAGE_CASES_TAB_KEY,
  GARAGE_OJ_TAB_KEY,
} from "../hooks/useGarageCaseStatusGroup";

export const GARAGE_CASES_TABLE_ID = "v2-garage-cases-table";
export const GARAGE_OJ_TABLE_ID = "v2-garage-cases-oj-table";

/** Cấu hình một tab danh sách phiếu: khóa URL, bảng, nhóm phiếu và nhãn. */
export interface GarageCasesListTabConfig {
  tabKey: string;
  tableId: string;
  caseSource: GarageCaseSource;
  labelKey: string;
  labelFallback: string;
  /** Tab có nút Thêm phiếu dịch vụ (tab Phiếu dịch vụ OJ thì không). */
  allowCreate: boolean;
  /** Menu dòng có "Tạo hóa đơn nháp" Viettel (tab Phiếu dịch vụ OJ thì không). */
  allowEinvoice: boolean;
  /** Mở tab thì lọc sẵn tháng này và trừ phiếu hủy (tab Phiếu dịch vụ OJ thì không). */
  hasDefaultFilter: boolean;
}

export const GARAGE_CASES_TAB_CONFIG: GarageCasesListTabConfig = {
  tabKey: GARAGE_CASES_TAB_KEY,
  tableId: GARAGE_CASES_TABLE_ID,
  caseSource: GarageCaseSource.REGULAR,
  labelKey: "v2.garageCasesPage.tabs.cases",
  labelFallback: "Phiếu dịch vụ",
  allowCreate: true,
  allowEinvoice: true,
  hasDefaultFilter: true,
};

/** Tab phiếu đồng bộ từ TK2 KGara (account `OJ`, mã GN-*), KINDU-5733. */
export const GARAGE_OJ_TAB_CONFIG: GarageCasesListTabConfig = {
  tabKey: GARAGE_OJ_TAB_KEY,
  tableId: GARAGE_OJ_TABLE_ID,
  caseSource: GarageCaseSource.KGARA_OJ,
  labelKey: "v2.garageCasesPage.tabs.oj",
  labelFallback: "Phiếu dịch vụ OJ",
  allowCreate: false,
  allowEinvoice: false,
  hasDefaultFilter: false,
};
