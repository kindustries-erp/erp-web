import { GarageCaseSource } from "../domain/caseQuery.type";
import {
  GARAGE_CASES_TAB_KEY,
  GARAGE_KGARA_CN2_TAB_KEY,
} from "../hooks/useGarageCaseStatusGroup";

export const GARAGE_CASES_TABLE_ID = "v2-garage-cases-table";
export const GARAGE_KGARA_CN2_TABLE_ID = "v2-garage-cases-kgara-cn2-table";

/** Cấu hình một tab danh sách phiếu: khóa URL, bảng, nhóm phiếu và nhãn. */
export interface GarageCasesListTabConfig {
  tabKey: string;
  tableId: string;
  caseSource: GarageCaseSource;
  labelKey: string;
  labelFallback: string;
  /** Tab có nút Thêm phiếu dịch vụ (tab KGara CN2 thì không). */
  allowCreate: boolean;
}

export const GARAGE_CASES_TAB_CONFIG: GarageCasesListTabConfig = {
  tabKey: GARAGE_CASES_TAB_KEY,
  tableId: GARAGE_CASES_TABLE_ID,
  caseSource: GarageCaseSource.REGULAR,
  labelKey: "v2.garageCasesPage.tabs.cases",
  labelFallback: "Phiếu dịch vụ",
  allowCreate: true,
};

/** Tab phiếu đồng bộ từ TK2 KGara (account `OJ`, mã GN-*), KINDU-5733. */
export const GARAGE_KGARA_CN2_TAB_CONFIG: GarageCasesListTabConfig = {
  tabKey: GARAGE_KGARA_CN2_TAB_KEY,
  tableId: GARAGE_KGARA_CN2_TABLE_ID,
  caseSource: GarageCaseSource.KGARA_OJ,
  labelKey: "v2.garageCasesPage.tabs.kgaraCn2",
  labelFallback: "KGara CN2",
  allowCreate: false,
};
