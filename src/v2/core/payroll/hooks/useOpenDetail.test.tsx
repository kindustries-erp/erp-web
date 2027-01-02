import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import "../payroll.locale";
import { useOpenDetail } from "./useOpenDetail";

it("mở bằng bấm dòng hoặc menu thẻ, dòng bị chặn thì không", () => {
  const onOpen = vi.fn();
  const { result } = renderHook(() =>
    useOpenDetail<number>(onOpen, (n) => n > 0),
  );
  result.current.onRowClick(0);
  expect(result.current.rowActions(0)).toEqual([]);
  expect(onOpen).not.toHaveBeenCalled();
  const [item] = result.current.rowActions(1)[0].items;
  expect(item.label).toBe("Xem chi tiết");
  item.onClick();
  result.current.onRowClick(2);
  expect(onOpen.mock.calls).toEqual([[1], [2]]);
});
