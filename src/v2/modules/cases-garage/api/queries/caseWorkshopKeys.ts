import {
  GARAGE_WORKSHOP_BOARD_QUERY_KEY,
  GARAGE_WORKSHOP_QUERY_ROOT,
} from "@/v2/core/cases-garage";
import type { CaseWorkshopBoardParams } from "../../domain/caseWorkshop.type";

/** Khóa React Query của trang tiến độ xưởng; mọi khóa bắt đầu bằng `cases-garage-workshop`. */
export const caseWorkshopKeys = {
  all: GARAGE_WORKSHOP_QUERY_ROOT,
  boards: () => GARAGE_WORKSHOP_BOARD_QUERY_KEY,
  board: (params: CaseWorkshopBoardParams, branchId?: string) =>
    [...caseWorkshopKeys.boards(), branchId ?? null, params] as const,
  timeline: (caseId: string, branchId?: string) =>
    [...caseWorkshopKeys.all, "timeline", branchId ?? null, caseId] as const,
  candidates: (search: string, branchId?: string) =>
    [...caseWorkshopKeys.all, "candidates", branchId ?? null, search] as const,
  workers: (search: string, branchId?: string) =>
    [...caseWorkshopKeys.all, "workers", branchId ?? null, search] as const,
};
