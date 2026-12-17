import { describe, expect, it } from "vitest";
import {
  createRuleLine,
  emptyPostingRuleForm,
  toPostingRulePayload,
  validatePostingRuleForm,
} from "./postingRule";

const form = (patch = {}) => ({
  ...emptyPostingRuleForm(),
  classificationCode: "VF_PARTS",
  lines: [
    createRuleLine({ side: "DEBIT", accountId: "a", amountBase: "PRE_VAT" }),
    createRuleLine({ side: "DEBIT", accountId: "v", amountBase: "VAT" }),
    createRuleLine({ side: "CREDIT", accountId: "p" }),
  ],
  ...patch,
});

describe("validatePostingRuleForm", () => {
  it("nhận quy tắc mua vào tách thuế", () => {
    expect(validatePostingRuleForm(form())).toBeNull();
  });

  it("chặn thiếu mã, lệch phần tiền và thiếu tài khoản", () => {
    expect(validatePostingRuleForm(form({ classificationCode: " " }))).toBe(
      "code",
    );
    expect(
      validatePostingRuleForm(form({ lines: form().lines.slice(1) })),
    ).toBe("coverage");
    expect(
      validatePostingRuleForm(form({ lines: emptyPostingRuleForm().lines })),
    ).toBe("account");
  });

  it("dòng tiền chỉ nhận tài khoản tiền đúng phía", () => {
    const lines = [
      createRuleLine({ side: "DEBIT", accountId: "a" }),
      createRuleLine({ side: "CREDIT", accountSource: "MONEY" }),
    ];
    const cash = form({ scope: "CASHFLOW", direction: "OUT", lines });
    expect(validatePostingRuleForm(cash)).toBeNull();
    expect(validatePostingRuleForm({ ...cash, direction: "IN" })).toBe(
      "cashShape",
    );
    expect(toPostingRulePayload(cash).lines[1].accountId).toBeNull();
  });
});
