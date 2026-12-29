import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageCaseEinvoiceRole } from "@/v2/core/cases-garage";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseEinvoiceDraftsApi } from "./caseEinvoiceDraftsApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  V2_API_BASE_URL: "",
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);
const URL = "/api/v2/cases-garage/c1/einvoice-drafts";
const BRANCH = { headers: { "x-erp-branch-id": "b1" } };

beforeEach(() => {
  for (const fn of [http.get, http.post])
    fn.mockReset().mockResolvedValue({ data: { ok: 1 } } as never);
});

describe("caseEinvoiceDraftsApi", () => {
  it("list: GET theo phiếu, trả body", async () => {
    await expect(caseEinvoiceDraftsApi.list("c1", "b1")).resolves.toEqual({
      ok: 1,
    });
    expect(http.get).toHaveBeenCalledWith(URL, BRANCH);
  });

  it("create và preview gửi buyerRole", async () => {
    await caseEinvoiceDraftsApi.create("c1", GarageCaseEinvoiceRole.INSURER);
    expect(http.post).toHaveBeenCalledWith(URL, { buyerRole: "INSURER" }, {});
    await caseEinvoiceDraftsApi.preview("c1", GarageCaseEinvoiceRole.CUSTOMER);
    expect(http.post).toHaveBeenCalledWith(
      `${URL}/preview`,
      { buyerRole: "CUSTOMER" },
      {},
    );
  });

  it("pdf và refresh theo id nháp", async () => {
    await caseEinvoiceDraftsApi.pdf("c1", "d1");
    expect(http.get).toHaveBeenCalledWith(`${URL}/d1/pdf`, {});
    await caseEinvoiceDraftsApi.refresh("c1", "d1");
    expect(http.post).toHaveBeenCalledWith(`${URL}/d1/refresh`, undefined, {});
  });
});
