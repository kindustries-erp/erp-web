import type { GarageCaseListResponse } from "./garageCaseList.type";

/** Thẻ tổng công nợ của khách (tab Khách hàng). */
export interface GarageCaseCustomerDebt {
  caseCount: number;
  totalReceivable: number;
  collected: number;
  outstanding: number;
  maxAgeDays: number | null;
  recoveryRate: number | null;
  aging: {
    days0To30: number;
    days31To60: number;
    days61To90: number;
    daysOver90: number;
    unknownAge: number;
  };
}

export interface GarageCaseCustomerCasesResponse extends GarageCaseListResponse {
  extraData: {
    customer: {
      accountKey: string;
      /** Null khi phiếu không có mã khách. */
      code: string | null;
      name: string | null;
      caseCount: number;
    };
    debt: GarageCaseCustomerDebt;
  };
}
