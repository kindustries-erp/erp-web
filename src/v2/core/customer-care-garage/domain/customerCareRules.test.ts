import { describe, expect, it } from "vitest";
import type { CareSetting } from "./customerCare";
import {
  currentCareMonth,
  isDisabling,
  shiftCareMonth,
  toCareSettingForm,
  toCareSettingPatch,
  validateCareSettingForm,
} from "./customerCareRules";

const setting: CareSetting = {
  id: "s1",
  key: "THANKS_AFTER_SERVICE",
  enabled: false,
  delayDays: 3,
  daysBefore: null,
  sendHourFrom: 8,
  sendHourTo: 21,
  skipSunday: true,
  templateId: "678505",
  templateParamMap: { customer_name: "customerName", plate: "unknownSource" },
  activeFrom: null,
  dedupeDays: 7,
  maxPerPhone30d: 2,
  lowRatingThreshold: 3,
  lowRatingNotifyUserIds: [],
  updatedAt: "2026-12-05T00:00:00Z",
};

describe("customerCareRules", () => {
  it("toCareSettingForm: map tham số thành dòng, nguồn lạ để trống", () => {
    const form = toCareSettingForm(setting);
    expect(form.params).toEqual([
      { param: "customer_name", source: "customerName" },
      { param: "plate", source: "" },
    ]);
    expect(form.templateId).toBe("678505");
  });

  it("validate: báo lỗi số ngày, khung giờ, tham số", () => {
    const base = toCareSettingForm({ ...setting, templateParamMap: {} });
    expect(validateCareSettingForm(base)).toBeNull();
    expect(validateCareSettingForm({ ...base, delayDays: 0 })).toBe(
      "delayDays",
    );
    expect(validateCareSettingForm({ ...base, delayDays: null })).toBe(
      "delayDays",
    );
    expect(
      validateCareSettingForm({ ...base, sendHourFrom: 21, sendHourTo: 8 }),
    ).toBe("sendHours");
    expect(
      validateCareSettingForm({
        ...base,
        params: [{ param: "bad name", source: "customerName" }],
      }),
    ).toBe("paramName");
    expect(
      validateCareSettingForm({
        ...base,
        params: [{ param: "a", source: "" }],
      }),
    ).toBe("paramSource");
    expect(
      validateCareSettingForm({
        ...base,
        params: [
          { param: "a", source: "caseCode" },
          { param: "a", source: "licensePlate" },
        ],
      }),
    ).toBe("paramDuplicate");
  });

  it("validate: bật cần template và ít nhất một tham số", () => {
    const base = toCareSettingForm({ ...setting, templateParamMap: {} });
    expect(
      validateCareSettingForm({ ...base, enabled: true, templateId: " " }),
    ).toBe("enableTemplate");
    expect(validateCareSettingForm({ ...base, enabled: true })).toBe(
      "enableParams",
    );
    expect(
      validateCareSettingForm({
        ...base,
        enabled: true,
        params: [{ param: "name", source: "customerName" }],
      }),
    ).toBeNull();
  });

  it("toCareSettingPatch: gom tham số thành object, cắt khoảng trắng", () => {
    const form = {
      ...toCareSettingForm(setting),
      templateId: " 678505 ",
      params: [{ param: " name ", source: "customerName" as const }],
    };
    expect(toCareSettingPatch(form)).toMatchObject({
      templateId: "678505",
      templateParamMap: { name: "customerName" },
      delayDays: 3,
    });
  });

  it("isDisabling: chỉ khi đang bật mà form tắt", () => {
    const on = { ...setting, enabled: true };
    expect(isDisabling(on, { ...toCareSettingForm(on), enabled: false })).toBe(
      true,
    );
    expect(isDisabling(setting, toCareSettingForm(setting))).toBe(false);
    expect(isDisabling(undefined, toCareSettingForm(setting))).toBe(false);
  });

  it("tháng: định dạng YYYY-MM và lùi qua năm", () => {
    expect(currentCareMonth(new Date(2026, 11, 5))).toBe("2026-12");
    expect(shiftCareMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftCareMonth("2026-12", 1)).toBe("2027-01");
  });

  it("chiến dịch xác nhận nhận xe: không kiểm và không gửi các trường riêng của tin cảm ơn", () => {
    const form = {
      ...toCareSettingForm({
        ...setting,
        key: "RECEPTION_RECEIVED",
        delayDays: null,
        templateParamMap: { ma_phieu: "receptionNo" },
      }),
      enabled: true,
    };
    expect(validateCareSettingForm(form)).toBe("delayDays");
    expect(validateCareSettingForm(form, "RECEPTION_RECEIVED")).toBeNull();
    const patch = toCareSettingPatch(form, "RECEPTION_RECEIVED");
    expect(patch).toMatchObject({
      enabled: true,
      templateId: "678505",
      templateParamMap: { ma_phieu: "receptionNo" },
    });
    expect(patch).not.toHaveProperty("delayDays");
    expect(patch).not.toHaveProperty("maxPerPhone30d");
    expect(patch).not.toHaveProperty("lowRatingNotifyUserIds");
  });
});
