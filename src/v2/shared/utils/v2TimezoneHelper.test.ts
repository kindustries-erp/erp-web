import { describe, expect, it } from "vitest";
import {
  V2_SYSTEM_TIMEZONE,
  formatUtcOffset,
  formatV2FooterDateTime,
  getV2TimezoneOptions,
  isValidTimezoneSetting,
  resolveEffectiveTimezone,
  toV2BusinessDay,
} from "./v2TimezoneHelper";

describe("v2TimezoneHelper", () => {
  it("validates 'system' and valid IANA timezones while rejecting invalid strings", () => {
    expect(isValidTimezoneSetting(V2_SYSTEM_TIMEZONE)).toBe(true);
    expect(isValidTimezoneSetting("Asia/Ho_Chi_Minh")).toBe(true);
    expect(isValidTimezoneSetting("America/New_York")).toBe(true);
    expect(isValidTimezoneSetting("")).toBe(false);
    expect(isValidTimezoneSetting("Invalid/Timezone")).toBe(false);
    expect(isValidTimezoneSetting(null)).toBe(false);
  });

  it("resolves effective timezone from 'system' or explicit IANA setting", () => {
    expect(resolveEffectiveTimezone("Asia/Tokyo")).toBe("Asia/Tokyo");
    const systemTz = resolveEffectiveTimezone(V2_SYSTEM_TIMEZONE);
    expect(isValidTimezoneSetting(systemTz)).toBe(true);
    expect(resolveEffectiveTimezone("Invalid/Zone")).toBe(systemTz);
  });

  it("formats footer date and time differently by locale and timezone", () => {
    const sample = new Date("2026-12-01T16:25:12.000Z");

    const viParts = formatV2FooterDateTime(sample, "vi", "Asia/Ho_Chi_Minh");
    expect(viParts.effectiveTimezone).toBe("Asia/Ho_Chi_Minh");
    expect(viParts.isSystem).toBe(false);
    expect(viParts.timeText).toBe("23:25:12");
    expect(viParts.dateText).toContain("01/12/2026");

    const enParts = formatV2FooterDateTime(sample, "en", "Asia/Ho_Chi_Minh");
    expect(enParts.timeText).toBe("23:25:12");
    expect(enParts.dateText).toContain("Dec");
    expect(enParts.dateText).toContain("2026");

    const tokyoParts = formatV2FooterDateTime(sample, "en", "Asia/Tokyo");
    expect(tokyoParts.timeText).toBe("01:25:12");
    expect(tokyoParts.dateText).toContain("Dec 02, 2026");
  });

  it("returns timezone options with UTC offset labels", () => {
    const options = getV2TimezoneOptions(new Date("2026-12-01T00:00:00Z"));
    const hcm = options.find((opt) => opt.value === "Asia/Ho_Chi_Minh");
    expect(hcm).toBeDefined();
    expect(hcm?.label).toContain("Asia/Ho_Chi_Minh");
    expect(formatUtcOffset("Asia/Ho_Chi_Minh")).toContain("GMT");
  });
});

describe("toV2BusinessDay", () => {
  it("lấy ngày theo giờ Việt Nam, giữ nguyên chuỗi chỉ có ngày", () => {
    expect(toV2BusinessDay("2026-12-25T17:00:00.000Z")).toBe("2026-12-26");
    expect(toV2BusinessDay("2026-12-25T16:59:59.000Z")).toBe("2026-12-25");
    expect(toV2BusinessDay("2026-12-26")).toBe("2026-12-26");
  });
});
