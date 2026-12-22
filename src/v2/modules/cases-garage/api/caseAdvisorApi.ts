import type { EmployeeListResultDto } from "@/v2/core/employees";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { compactParams } from "./garageRequest";

const EMPLOYEES = "/api/v2/employees";
const PAGE_SIZE = 30;

/** Nhân viên để chọn làm Cố vấn dịch vụ. */
export interface GarageCaseAdvisorOption {
  code: string;
  name: string;
  jobTitle: string | null;
}

/** Danh sách nhân viên đang làm (`GET /api/v2/employees`, quyền `employees:read`), tìm theo tên hoặc mã. */
export const caseAdvisorApi = {
  list: async (search: string): Promise<GarageCaseAdvisorOption[]> => {
    const { data } = await v2HttpClient.get<EmployeeListResultDto>(EMPLOYEES, {
      params: compactParams({
        status: "ACTIVE",
        search: search.trim(),
        page: 1,
        pageSize: PAGE_SIZE,
      }),
    });
    return (data.items ?? []).map((e) => ({
      code: e.employeeCode,
      name: e.fullName,
      jobTitle: e.jobTitle ?? null,
    }));
  },
};
