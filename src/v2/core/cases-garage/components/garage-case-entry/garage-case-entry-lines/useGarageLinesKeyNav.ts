import * as React from "react";
import { moveGarageLineFocus } from "./garageCaseEntryLinesNav";

/**
 * Bàn phím của bảng hạng mục: mũi tên chuyển ô như bảng tính; Enter ở dòng cuối
 * (khi không đang chọn gợi ý) thì thêm dòng mới. Dòng vừa thêm được focus ô đầu tiên.
 */
export function useGarageLinesKeyNav(rowCount: number, onAdd?: () => void) {
  const container = React.useRef<HTMLDivElement>(null);
  const focusNew = React.useRef(false);
  const add = () => {
    focusNew.current = true;
    onAdd?.();
  };

  // Dòng vừa thêm: đưa con trỏ vào ô đầu tiên (Mã SP) để gõ tiếp, không cần chuột.
  React.useEffect(() => {
    if (!focusNew.current) return;
    focusNew.current = false;
    const lastRow = container.current?.querySelector("tbody tr:last-of-type");
    lastRow?.querySelector<HTMLInputElement>("input")?.focus();
  }, [rowCount]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (moveGarageLineFocus(event)) {
      event.preventDefault();
      return;
    }
    if (event.key !== "Enter" || event.defaultPrevented) return;
    const target = event.target as HTMLElement;
    // Ô tên giãn nhiều dòng nhưng vẫn là một dòng dữ liệu: Enter không xuống dòng.
    if (target.tagName === "TEXTAREA") event.preventDefault();
    else if (target.tagName !== "INPUT") return;
    if (!onAdd) return;
    const row = target.closest("tr");
    const rowsInBody = container.current?.querySelectorAll("tbody tr");
    if (!row || !rowsInBody || row !== rowsInBody[rowsInBody.length - 1])
      return;
    event.preventDefault();
    add();
  };

  return { container, add, onKeyDown };
}
