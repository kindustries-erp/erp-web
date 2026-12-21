import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  flowRequest,
  hasFlowErrors,
  readFlowIssues,
  type FlowIssue,
} from "./flowResult";
import { v2HttpClient } from "./v2HttpClient";

const result = {
  operation: "x.apply",
  dryRun: false,
  replayed: false,
  data: { id: "d1" },
  balances: [],
  issues: [],
};
const issue: FlowIssue = {
  code: "OVER",
  severity: "error",
  message: "Vượt số dư",
  ref: null,
  rowNumber: null,
};

type Step = number | "network" | "timeout";
const originalAdapter = v2HttpClient.defaults.adapter;
let steps: Step[] = [];
let sent: InternalAxiosRequestConfig[] = [];

const keys = () => sent.map((c) => c.headers["Idempotency-Key"] as string);
/** Chờ lệnh chạy xong, kể cả các lần tự gửi lại có độ trễ. */
const settle = async <T>(promise: Promise<T>) => {
  const guarded = promise.then(
    (value) => ({ value, error: undefined }),
    (error: unknown) => ({ value: undefined, error }),
  );
  await vi.runAllTimersAsync();
  return guarded;
};

beforeEach(() => {
  vi.useFakeTimers();
  steps = [];
  sent = [];
  v2HttpClient.defaults.adapter = (config) => {
    sent.push(config);
    const step = steps.shift() ?? 201;
    if (step === "network") {
      return Promise.reject(new AxiosError("mạng", "ERR_NETWORK", config));
    }
    if (step === "timeout") {
      return Promise.reject(new AxiosError("chậm", "ECONNABORTED", config));
    }
    const data =
      step < 400 ? result : { message: "Vượt số dư", issues: [issue] };
    const response = {
      data,
      status: step,
      statusText: "",
      headers: {},
      config,
    };
    return step < 400
      ? Promise.resolve(response)
      : Promise.reject(
          new AxiosError("lỗi", undefined, config, undefined, response),
        );
  };
});

afterEach(() => {
  v2HttpClient.defaults.adapter = originalAdapter;
  // Hết hạn các khóa còn giữ để test sau không dùng lại.
  vi.advanceTimersByTime(60 * 60 * 1000);
  vi.useRealTimers();
});

describe("flowRequest", () => {
  it("gửi kèm khóa và nội dung, trả FlowResult; hai lệnh thành công có hai khóa", async () => {
    const send = () => flowRequest({ url: "/a", body: { amount: 1 } });
    expect((await settle(send())).value).toEqual(result);
    await settle(send());

    expect(sent[0]).toMatchObject({ url: "/a", method: "post" });
    expect(JSON.parse(sent[0].data as string)).toEqual({ amount: 1 });
    expect(keys()[0]).toBeTruthy();
    expect(keys()[0].length).toBeLessThanOrEqual(100);
    expect(keys()[1]).not.toBe(keys()[0]);
  });

  it("DELETE, PATCH cũng gửi body và khóa", async () => {
    await settle(
      flowRequest({ url: "/a/1", method: "DELETE", body: { note: "sai" } }),
    );
    await settle(flowRequest({ url: "/a/1", method: "PATCH" }));
    expect(sent.map((c) => c.method)).toEqual(["delete", "patch"]);
    expect(sent[0].data).toBe('{"note":"sai"}');
    expect(sent[1].data).toBe("{}");
    expect(keys().every(Boolean)).toBe(true);
  });

  it("mất mạng, 503: tự gửi lại với cùng khóa", async () => {
    steps = ["network", 503, 201];
    const out = await settle(flowRequest({ url: "/a" }));
    expect(out.value).toEqual(result);
    expect(sent).toHaveLength(3);
    expect(new Set(keys()).size).toBe(1);
  });

  it("hết lượt gửi lại thì ném lỗi; bấm lại đúng lệnh dùng khóa cũ, khác nội dung thì khóa mới", async () => {
    steps = ["network", "network", "network"];
    const body = { amount: 1 };
    expect((await settle(flowRequest({ url: "/a", body }))).error).toBeTruthy();
    expect(sent).toHaveLength(3);
    await settle(flowRequest({ url: "/a", body: { amount: 2 } }));
    await settle(flowRequest({ url: "/a", body: { ...body } }));
    const [first, , , other, again] = keys();
    expect(other).not.toBe(first);
    expect(again).toBe(first);
  });

  it("hết giờ chờ, 500: không tự gửi lại nhưng giữ khóa cho lần bấm sau", async () => {
    for (const step of ["timeout", 500] as const) {
      sent = [];
      steps = [step];
      const send = () => flowRequest({ url: `/slow-${step}` });
      expect((await settle(send())).error).toBeTruthy();
      expect(sent).toHaveLength(1);
      await settle(send());
      expect(keys()[1]).toBe(keys()[0]);
    }
  });

  it("quá 10 phút thì lệnh giống hệt là lệnh mới", async () => {
    steps = ["timeout"];
    await settle(flowRequest({ url: "/a" }));
    vi.advanceTimersByTime(10 * 60 * 1000);
    await settle(flowRequest({ url: "/a" }));
    expect(keys()[1]).not.toBe(keys()[0]);
  });

  it("bị từ chối 400: ném lỗi đọc được issues, lần sau khóa mới", async () => {
    steps = [400];
    const { error } = await settle(flowRequest({ url: "/a" }));
    expect(readFlowIssues(error)).toEqual([issue]);
    expect(extractV2ApiError(error, "x")).toBe("Vượt số dư");
    await settle(flowRequest({ url: "/a" }));
    expect(sent).toHaveLength(2);
    expect(keys()[1]).not.toBe(keys()[0]);
  });

  it("bấm đúp: hai lệnh giống nhau đang gửi dùng chung một khóa", async () => {
    await settle(
      Promise.all([flowRequest({ url: "/a" }), flowRequest({ url: "/a" })]),
    );
    expect(keys()[1]).toBe(keys()[0]);
  });

  it("không có randomUUID (mở web qua http) vẫn có khóa", async () => {
    vi.stubGlobal("crypto", {});
    await settle(flowRequest({ url: "/a" }));
    vi.unstubAllGlobals();
    expect(keys()[0]).toMatch(/^flow-/);
  });
});

describe("readFlowIssues, hasFlowErrors", () => {
  it("lỗi không có issues trả mảng rỗng; cảnh báo không phải lỗi chặn", () => {
    expect(readFlowIssues(new Error("x"))).toEqual([]);
    expect(readFlowIssues({ response: { data: { message: "x" } } })).toEqual(
      [],
    );
    expect(hasFlowErrors([{ ...issue, severity: "warning" }])).toBe(false);
    expect(hasFlowErrors([issue])).toBe(true);
  });
});
