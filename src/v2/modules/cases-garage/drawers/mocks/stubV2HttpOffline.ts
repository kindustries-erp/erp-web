import { afterAll, beforeAll } from "vitest";
import { AxiosError, AxiosHeaders, type AxiosAdapter } from "axios";

import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

/**
 * Request chưa mock (chi nhánh, nhân viên, gợi ý khách...) trả 404 ngay, không ra mạng.
 * Không có stub này, lỗi mạng làm v2HttpClient thử lại 1s + 2s và test Lưu quá thời gian chờ
 * khi API local tắt hoặc chạy trên CI.
 */
export const stubV2HttpOffline = () => {
  const original = v2HttpClient.defaults.adapter;
  const offline: AxiosAdapter = (config) =>
    Promise.reject(
      new AxiosError("offline", AxiosError.ERR_BAD_REQUEST, config, null, {
        status: 404,
        statusText: "Not Found",
        headers: {},
        config: { ...config, headers: new AxiosHeaders() },
        data: null,
      }),
    );
  beforeAll(() => {
    v2HttpClient.defaults.adapter = offline;
  });
  afterAll(() => {
    v2HttpClient.defaults.adapter = original;
  });
};
