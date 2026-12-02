import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { GarageCaseOpenIntent } from "../components/garage-case-customer-panel";
import { useGarageCaseSelection } from "./useGarageCaseSelection";

const open = vi.fn();
vi.mock("./useGarageCaseOpenParam", () => ({
  GarageCaseDrawerTab: { DETAIL: "detail", FINANCIALS: "financials" },
  useGarageCaseOpenParam: () => ({ open }),
}));

const view = {
  section: "customer" as never,
  detailView: "quote" as never,
  quoteMode: "entry" as never,
  setSection: vi.fn(),
  setDetailView: vi.fn(),
  setQuoteMode: vi.fn(),
};
const select = () =>
  renderHook(() => useGarageCaseSelection("case-1", view)).result.current;

describe("useGarageCaseSelection", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chọn phiếu đang mở thì chuyển tab tại chỗ", () => {
    select()("case-1", GarageCaseOpenIntent.FINANCIALS);
    expect(view.setSection).toHaveBeenCalledWith("detail");
    expect(view.setDetailView).toHaveBeenCalledWith("financials");
    expect(open).not.toHaveBeenCalled();
  });

  it("chọn phiếu khác thì mở theo đúng ý định", () => {
    select()("case-2", GarageCaseOpenIntent.FINANCIALS);
    select()("case-3", GarageCaseOpenIntent.EDIT);
    expect(open).toHaveBeenNthCalledWith(1, "case-2", {
      tab: "financials",
      edit: false,
    });
    expect(open).toHaveBeenNthCalledWith(2, "case-3", {
      tab: undefined,
      edit: true,
    });
    expect(view.setSection).not.toHaveBeenCalled();
  });
});
