import { describe, expect, it } from "vitest";
import type { PostingRule } from "./postingRule";
import { findPostingRule, prefillRuleForm } from "./ruleLookup";

const rule = (patch: Partial<PostingRule>): PostingRule => ({
  id: "r",
  scope: "INVOICE",
  direction: "IN",
  classificationCode: "*",
  note: null,
  isActive: true,
  lines: [],
  updatedAt: "",
  ...patch,
});

const rules = [
  rule({ id: "default" }),
  rule({ id: "parts", classificationCode: "PARTS" }),
  rule({ id: "off", classificationCode: "OFF", isActive: false }),
];
const key = (classificationCode: string | null) => ({
  scope: "INVOICE" as const,
  direction: "IN" as const,
  classificationCode,
});

describe("findPostingRule", () => {
  it("lấy quy tắc đúng mã", () => {
    const found = findPostingRule(rules, key("PARTS"));
    expect(found.rule?.id).toBe("parts");
    expect(found.isFallback).toBe(false);
  });

  it.each([null, "KHAC", "OFF"])("rơi về mặc định với mã %s", (code) => {
    const found = findPostingRule(rules, key(code));
    expect(found.rule?.id).toBe("default");
    expect(found.isFallback).toBe(true);
  });

  it("không có quy tắc nào ở chiều đó", () => {
    expect(
      findPostingRule(rules, { ...key("PARTS"), direction: "OUT" }).rule,
    ).toBeNull();
  });
});

describe("prefillRuleForm", () => {
  const item = {
    label: null,
    documentCount: 1,
    inactiveRuleId: null,
  };

  it("thu chi đặt sẵn tài khoản tiền đúng vế", () => {
    const form = prefillRuleForm({
      ...item,
      scope: "CASHFLOW",
      direction: "OUT",
      classificationCode: "OPERATING:RENT",
    });
    expect(form.classificationCode).toBe("OPERATING:RENT");
    expect(form.lines.map((l) => [l.side, l.accountSource])).toEqual([
      ["DEBIT", "FIXED"],
      ["CREDIT", "MONEY"],
    ]);
  });

  it("hóa đơn giữ hai dòng tài khoản cố định", () => {
    const form = prefillRuleForm({
      ...item,
      scope: "INVOICE",
      direction: "IN",
      classificationCode: "PARTS",
    });
    expect(form.lines.every((l) => l.accountSource === "FIXED")).toBe(true);
  });
});
