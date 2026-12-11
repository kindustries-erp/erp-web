import { OpexCostGroup } from "@/v2/core/operating-expenses";

export const OPEX_GARAGE_TABLE_ID = "erp-operating-expenses-garage-table";

/** Tab "Tất cả" và một tab cho mỗi nhóm chi phí. */
export const OPEX_GARAGE_ALL_TAB = "all";
export type OpexGarageTabKey = typeof OPEX_GARAGE_ALL_TAB | OpexCostGroup;
