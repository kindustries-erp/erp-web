import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  RECEPTIONS_BASE,
  vehicleReceptionsGarageApi as api,
} from "./vehicleReceptionsGarageApi";

describe("vehicleReceptionsGarageApi: liên kết phiếu dịch vụ", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("createCase gửi chi nhánh đang chọn; không chọn thì không gửi header", async () => {
    const post = vi
      .spyOn(v2HttpClient, "post")
      .mockResolvedValue({ data: { data: { id: "r1" } } });
    await api.createCase("r1", { a: 1 }, "b1");
    expect(post).toHaveBeenLastCalledWith(
      `${RECEPTIONS_BASE}/r1/create-case`,
      { a: 1 },
      { headers: { "x-erp-branch-id": "b1" } },
    );
    await api.createCase("r1", { a: 1 });
    expect(post.mock.lastCall?.[2]).toBeUndefined();
  });

  it("listByCase lọc theo caseId", async () => {
    const get = vi
      .spyOn(v2HttpClient, "get")
      .mockResolvedValue({ data: { items: [{ id: "r1" }] } });
    expect(await api.listByCase("k1")).toEqual([{ id: "r1" }]);
    expect(get.mock.lastCall?.[0]).toBe(RECEPTIONS_BASE);
    expect(get.mock.lastCall?.[1]?.params).toMatchObject({ caseId: "k1" });
  });
});
