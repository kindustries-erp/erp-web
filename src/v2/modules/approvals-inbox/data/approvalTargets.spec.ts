import { describe, expect, it } from "vitest";
import { APPROVAL_DOC_TYPES } from "../api/approvalsInbox.dto";
import { resolveApprovalHref } from "./approvalTargets";

describe("resolveApprovalHref", () => {
  it("mỗi loại chứng từ có một trang đích kèm id", () => {
    expect(resolveApprovalHref("GARAGE_PROCUREMENT_REQUEST", "p1")).toBe(
      "/garage-procurement?tab=requests&open=p1",
    );
    expect(resolveApprovalHref("GARAGE_PROCUREMENT_ORDER", "o1")).toBe(
      "/garage-procurement?tab=orders&open=o1",
    );
    expect(resolveApprovalHref("JOURNAL_ENTRY", "j1")).toBe(
      "/journal-entries-finance?tab=pending&open=j1",
    );
    expect(resolveApprovalHref("GARAGE_CASHFLOW_VOUCHER", "c1")).toBe(
      "/cashflow-garage?open=c1",
    );
    for (const type of APPROVAL_DOC_TYPES)
      expect(resolveApprovalHref(type, "x")).toContain("open=x");
  });

  it("không gắn action=APPROVE: người duyệt xem chứng từ trước", () => {
    for (const type of APPROVAL_DOC_TYPES)
      expect(resolveApprovalHref(type, "x")).not.toContain("action=");
  });

  it("loại lạ hoặc thiếu id thì trả null, không ném lỗi", () => {
    expect(resolveApprovalHref("SOMETHING_NEW", "x")).toBeNull();
    expect(resolveApprovalHref("JOURNAL_ENTRY", "")).toBeNull();
  });

  it("mã hóa id có ký tự đặc biệt", () => {
    expect(resolveApprovalHref("JOURNAL_ENTRY", "a&b=c")).toBe(
      "/journal-entries-finance?tab=pending&open=a%26b%3Dc",
    );
  });
});
