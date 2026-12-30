import type {
  GarageCaseAnswer,
  GarageCaseQuestionApi,
} from "@/v2/core/cases-garage";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

/** API chat hỏi về phiếu dịch vụ. Chỉ đọc; không gửi chi nhánh, giống bảng Phiếu dịch vụ. */
export const caseQuestionApi: GarageCaseQuestionApi = {
  ask: async (question, caseId) =>
    (
      await v2HttpClient.post<GarageCaseAnswer>("/api/v2/cases-garage/ask", {
        question,
        caseId,
      })
    ).data,
};
