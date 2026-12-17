import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  fetchGarageCompanyAccounts,
  GARAGE_COMPANY_ACCOUNTS_URL,
} from "./garageCashflowAccountsApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
  V2_API_BASE_URL: "",
}));

const acc = (over: object) => ({
  id: "a1",
  bankCode: "VCB",
  bankName: "Vietcombank",
  accountNumber: "0011",
  accountName: "CONG TY",
  ...over,
});

describe("fetchGarageCompanyAccounts", () => {
  beforeEach(() => vi.mocked(v2HttpClient.get).mockReset());

  it("gọi danh mục tài khoản của API V2", () => {
    expect(GARAGE_COMPANY_ACCOUNTS_URL).toBe(
      "/api/v2/cashflow-vouchers-management/bank-accounts",
    );
  });

  it("bỏ tài khoản ngừng dùng hoặc đã xóa, khớp BIN", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: [
        acc({}),
        acc({ id: "a2", isActive: false }),
        acc({ id: "a3", isDeleted: true }),
      ],
    });
    const out = await fetchGarageCompanyAccounts();
    expect(v2HttpClient.get).toHaveBeenCalledWith(GARAGE_COMPANY_ACCOUNTS_URL);
    expect(out.map((a) => a.id)).toEqual(["a1"]);
    expect(out[0]).toMatchObject({ bin: "970436", label: "VCB - 0011" });
  });

  it("chấp nhận response bọc trong data", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: { data: [acc({})] },
    });
    expect(await fetchGarageCompanyAccounts()).toHaveLength(1);
  });
});
