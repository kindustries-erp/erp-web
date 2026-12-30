import { expect, it, vi } from "vitest";

const post = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: { post } }));

import { cashflowQuestionApi } from "./cashflowQuestionApi";

it("gửi câu hỏi trong body và trả nguyên câu trả lời", async () => {
  post.mockResolvedValue({ data: { type: "NOT_FOUND" } });
  expect(await cashflowQuestionApi.ask("500.000")).toEqual({
    type: "NOT_FOUND",
  });
  expect(post).toHaveBeenCalledWith(
    "/api/v2/cashflow-vouchers-management/ask",
    { question: "500.000" },
  );
});
