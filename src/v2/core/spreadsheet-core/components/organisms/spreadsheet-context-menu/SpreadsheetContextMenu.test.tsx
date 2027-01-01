import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  SpreadsheetContextAction as Action,
  SpreadsheetContextTarget as Target,
} from "../../../model";
import { SpreadsheetContextMenu } from "./SpreadsheetContextMenu";
import type { SpreadsheetContextMenuController } from "./useSpreadsheetContextMenu";

function controller(
  target: Target,
  overrides: Partial<SpreadsheetContextMenuController> = {},
): SpreadsheetContextMenuController {
  const actions = Object.fromEntries(
    Object.values(Action).map((a) => [a, vi.fn()]),
  ) as unknown as Record<Action, () => void>;
  return {
    position: { x: 20, y: 20 },
    target,
    open: vi.fn(),
    close: vi.fn(),
    actions,
    disabled: {},
    isPivot: false,
    ...overrides,
  };
}

describe("SpreadsheetContextMenu", () => {
  it("menu ô có cắt/chép/dán kèm phím tắt và gọi đúng hành động", () => {
    const menu = controller(Target.CELL);
    render(<SpreadsheetContextMenu menu={menu} />);
    const copy = screen.getByRole("menuitem", { name: /Sao chép/ });
    expect(copy).toHaveAttribute("aria-keyshortcuts", "Ctrl+C");
    fireEvent.click(
      screen.getByRole("menuitem", { name: /Chèn dòng phía trên/ }),
    );
    expect(menu.actions[Action.INSERT_ROW_ABOVE]).toHaveBeenCalled();
    expect(menu.close).toHaveBeenCalled();
    expect(
      screen.getByRole("menuitem", { name: /Lọc theo giá trị ô/ }),
    ).toBeInTheDocument();
  });

  it("menu tiêu đề cột chỉ có thao tác cột, không có thao tác dòng", () => {
    render(<SpreadsheetContextMenu menu={controller(Target.COL_HEADER)} />);
    expect(
      screen.getByRole("menuitem", { name: /Chèn cột bên trái/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: /Chèn dòng/ })).toBeNull();
  });

  it("sheet pivot chỉ còn sao chép và xem dòng gốc", () => {
    const menu = controller(Target.CELL, { isPivot: true });
    render(<SpreadsheetContextMenu menu={menu} />);
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    fireEvent.click(screen.getByRole("menuitem", { name: /dòng gốc/ }));
    expect(menu.actions[Action.PIVOT_DRILL]).toHaveBeenCalled();
  });

  it("đóng thì không render", () => {
    render(
      <SpreadsheetContextMenu
        menu={controller(Target.CELL, { position: null })}
      />,
    );
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
