import { act, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useGarageDebtsDrawers } from "./useGarageDebtsDrawers";

describe("useGarageDebtsDrawers", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x"));

  it("mở drawer thu/chi vượt có sẵn trên URL, không mở drawer khác", () => {
    window.history.replaceState(null, "", "/x?excess=over-paid");
    const { result } = renderHook(() => useGarageDebtsDrawers("vehicle"));
    render(
      <>
        {result.current.renderExcessDrawers((kind) => (
          <p>vượt {kind}</p>
        ))}
        {result.current.renderHorizonDrawers(() => (
          <p>mốc</p>
        ))}
      </>,
    );
    expect(screen.getByText("vượt over-paid")).toBeInTheDocument();
    expect(screen.queryByText("mốc")).not.toBeInTheDocument();
  });

  it("đóng tất cả thì không còn drawer nào", () => {
    window.history.replaceState(null, "", "/x?excess=over-paid");
    const { result } = renderHook(() => useGarageDebtsDrawers("vehicle"));
    act(() => result.current.closeDrawers());
    render(
      <>
        {result.current.renderExcessDrawers(() => (
          <p>vượt</p>
        ))}
      </>,
    );
    expect(screen.queryByText("vượt")).not.toBeInTheDocument();
  });
});
