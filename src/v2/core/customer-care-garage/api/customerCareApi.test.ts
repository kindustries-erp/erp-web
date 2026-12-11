import { beforeEach, describe, expect, it, vi } from "vitest";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  CARE_MESSAGE_FILTERS,
  customerCareApi,
  toCareListParams,
} from "./customerCareApi";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

const query = (over: Partial<V2TableQuery> = {}): V2TableQuery => ({
  page: 2,
  pageSize: 20,
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  ...over,
});

describe("customerCareApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("toCareListParams: chỉ gửi lọc cột được hỗ trợ, nhiều giá trị nối bằng dấu phẩy", () => {
    expect(
      toCareListParams(
        query({
          search: "  51A ",
          columnFilters: {
            status: ["PENDING", "SENT"],
            campaign: [],
            customer: ["x"],
          },
        }),
        CARE_MESSAGE_FILTERS,
      ),
    ).toEqual({ page: 2, pageSize: 20, search: "51A", status: "PENDING,SENT" });
  });

  it("listMessages: đọc items và pagination.total", async () => {
    http.get.mockResolvedValue({
      data: { items: [{ id: "m1" }], pagination: { total: 7 } },
    });
    await expect(customerCareApi.listMessages(query())).resolves.toEqual({
      items: [{ id: "m1" }],
      total: 7,
    });
    expect(http.get).toHaveBeenCalledWith(
      "/api/v2/customer-care-garage/messages",
      { params: { page: 2, pageSize: 20, search: undefined } },
    );
  });

  it("listOptOuts: gửi includeRevoked", async () => {
    http.get.mockResolvedValue({
      data: { items: [], pagination: { total: 0 } },
    });
    await customerCareApi.listOptOuts(query(), true);
    expect(http.get.mock.calls[0][1].params.includeRevoked).toBe("true");
  });

  it("testSend và createOptOut: đổi SĐT 9 số sang dạng 84", async () => {
    http.post.mockResolvedValue({ data: { data: { messageId: "x" } } });
    await customerCareApi.testSend("THANKS_AFTER_SERVICE", "912345678");
    expect(http.post).toHaveBeenLastCalledWith(
      "/api/v2/customer-care-garage/settings/THANKS_AFTER_SERVICE/test-send",
      { phone: "84912345678" },
    );
    await customerCareApi.createOptOut({
      phoneLocal: "912345678",
      reason: " ",
    });
    expect(http.post).toHaveBeenLastCalledWith(
      "/api/v2/customer-care-garage/opt-outs",
      { phone: "84912345678", reason: undefined },
    );
  });

  it("sendNow: POST đúng route, trả data", async () => {
    http.post.mockResolvedValue({
      data: { data: { id: "m1", status: "SENT" } },
    });
    await expect(customerCareApi.sendNow("m1")).resolves.toEqual({
      id: "m1",
      status: "SENT",
    });
    expect(http.post).toHaveBeenCalledWith(
      "/api/v2/customer-care-garage/messages/m1/send-now",
    );
  });

  it("revokeOptOut: gửi lý do trong body của DELETE", async () => {
    http.delete.mockResolvedValue({ data: { data: { id: "o1" } } });
    await customerCareApi.revokeOptOut("o1", " khách gọi lại ");
    expect(http.delete).toHaveBeenCalledWith(
      "/api/v2/customer-care-garage/opt-outs/o1",
      { data: { reason: "khách gọi lại" } },
    );
  });
});
