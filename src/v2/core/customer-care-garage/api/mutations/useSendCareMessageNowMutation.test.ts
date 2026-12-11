import { describe, expect, it } from "vitest";
import type { CareSendNowResult } from "../../domain/customerCare";
import { careSendNowToast } from "./useSendCareMessageNowMutation";

const result = (over: Partial<CareSendNowResult>): CareSendNowResult => ({
  id: "m1",
  status: "SENT",
  errorCode: null,
  errorMessage: null,
  skipReason: null,
  ...over,
});

describe("careSendNowToast", () => {
  it("đã gửi: thành công", () => {
    expect(careSendNowToast(result({}))).toMatchObject({
      variant: "success",
      key: "sendNowSent",
    });
  });

  it("Zalo báo lỗi trong response 200: toast lỗi kèm mã", () => {
    expect(
      careSendNowToast(
        result({
          status: "FAILED",
          errorCode: -131,
          errorMessage: "Template not approved",
        }),
      ),
    ).toEqual({
      variant: "destructive",
      key: "sendNowFailed",
      fallback: "Gửi tin thất bại",
      description: "[-131] Template not approved",
    });
  });

  it("bị chặn khi kiểm lại (cờ không nhận tin): toast lỗi kèm lý do", () => {
    expect(
      careSendNowToast(
        result({
          status: "SKIPPED_OPT_OUT",
          skipReason: "Khách có cờ không nhận tin",
        }),
      ).description,
    ).toBe("Khách có cờ không nhận tin");
  });

  it("còn chờ (hoãn/thử lại): cảnh báo", () => {
    expect(careSendNowToast(result({ status: "PENDING" })).variant).toBe(
      "warning",
    );
  });
});
