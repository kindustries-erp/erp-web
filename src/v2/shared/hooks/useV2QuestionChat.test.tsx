import type * as React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2QuestionChat } from "./useV2QuestionChat";

const request = vi.fn();
const setup = () => {
  const client = new QueryClient();
  return renderHook(
    () =>
      useV2QuestionChat<string>({ ask: request, errorText: "Chưa tra được" }),
    {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
};

describe("useV2QuestionChat", () => {
  beforeEach(() => request.mockReset());

  it("gửi câu hỏi, hiện nhãn riêng khi có, gắn trả lời đúng lượt", async () => {
    request.mockResolvedValueOnce("một").mockResolvedValueOnce("hai");
    const { result } = setup();
    act(() => result.current.ask("câu 1"));
    await waitFor(() => expect(result.current.entries[0].answer).toBe("một"));
    act(() => result.current.ask("MA-2", "Dòng 2"));
    await waitFor(() => expect(result.current.entries[1].answer).toBe("hai"));
    expect(request).toHaveBeenLastCalledWith("MA-2");
    expect(result.current.entries.map((e) => e.question)).toEqual([
      "câu 1",
      "Dòng 2",
    ]);
  });

  it("lỗi dùng thông báo của server, không có thì dùng câu mặc định", async () => {
    request
      .mockRejectedValueOnce({ response: { data: { message: "Lỗi thử" } } })
      .mockRejectedValueOnce({});
    const { result } = setup();
    act(() => result.current.ask("a"));
    await waitFor(() =>
      expect(result.current.entries[0].error).toBe("Lỗi thử"),
    );
    act(() => result.current.ask("b"));
    await waitFor(() =>
      expect(result.current.entries[1].error).toBe("Chưa tra được"),
    );
  });

  it("chọn theo id: gửi kèm id, hỏi lại dùng đúng câu và id đã gửi", async () => {
    request.mockResolvedValueOnce("cũ").mockResolvedValueOnce("mới");
    const { result } = setup();
    act(() => result.current.ask("MA-1", "Phiếu 1", "id-1"));
    await waitFor(() => expect(result.current.entries[0].answer).toBe("cũ"));
    act(() => result.current.resend(result.current.entries[0]));
    await waitFor(() => expect(result.current.entries[0].answer).toBe("mới"));
    expect(request.mock.calls).toEqual([
      ["MA-1", "id-1"],
      ["MA-1", "id-1"],
    ]);
    expect(result.current.entries).toHaveLength(1);
  });

  it("patch thay câu trả lời của đúng một lượt", async () => {
    request.mockResolvedValue("cũ");
    const { result } = setup();
    act(() => result.current.ask("a"));
    await waitFor(() => expect(result.current.entries[0].answer).toBe("cũ"));
    act(() =>
      result.current.patch(result.current.entries[0].id, { answer: "mới" }),
    );
    expect(result.current.entries[0]).toMatchObject({
      question: "a",
      answer: "mới",
    });
  });
});
