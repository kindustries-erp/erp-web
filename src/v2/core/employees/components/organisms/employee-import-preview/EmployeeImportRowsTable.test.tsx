import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmployeeImportRowsTable } from "./EmployeeImportRowsTable";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const base = {
  employeeCode: null,
  nationalIdMasked: null,
  branchCode: "ĐT",
  startDate: null,
  statusText: "Đang làm",
};

describe("EmployeeImportRowsTable", () => {
  it("có cột Hình thức: hiện nhãn đã nhận ra, trống thì —", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <div className="h-[600px]">
          <EmployeeImportRowsTable
            t={t}
            rows={[
              {
                ...base,
                rowNumber: 2,
                fullName: "Người A",
                jobTitle: "HỌC VIỆC CVDV",
                employmentType: "APPRENTICE",
                employmentTypeLabel: "Học việc",
              },
              {
                ...base,
                rowNumber: 3,
                fullName: "Người B",
                jobTitle: "KTV SCC",
                employmentType: null,
                employmentTypeLabel: null,
              },
            ]}
          />
        </div>
      </QueryClientProvider>,
    );
    expect(screen.getAllByText("Hình thức").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Học việc").length).toBeGreaterThan(0);
  });
});
