import * as React from "react";
import type { GarageCaseQuickFocus } from "../components/garage-case-side-panel";

/** Bấm một ô ở chế độ xem (ví dụ Phân loại) thì bật sửa và mở sẵn ô đó; thoát sửa thì bỏ focus. */
export function useGarageCaseQuickFocus(
  editing: boolean,
  startEdit?: () => void,
) {
  const [focusField, setFocusField] =
    React.useState<GarageCaseQuickFocus | null>(null);
  if (!editing && focusField !== null) setFocusField(null);
  const onQuickEdit = startEdit
    ? (field: GarageCaseQuickFocus) => {
        setFocusField(field);
        startEdit();
      }
    : undefined;
  return { focusField, onQuickEdit };
}
