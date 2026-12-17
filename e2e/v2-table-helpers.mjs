/**
 * Helper E2E cho bảng V2 (`V2StandardTable`).
 *
 * Ô tìm kiếm của bảng có placeholder riêng theo từng trang, nên không tìm theo chữ placeholder.
 * Bấm Ctrl+F (hook `useV2SearchShortcut`) để focus ô tìm kiếm của tab đang mở, rồi trả về ô đang focus.
 * Shortcut bị bỏ qua khi đang mở drawer/modal: đóng chúng trước khi gọi.
 */
export async function focusTableSearch(page) {
  await page.keyboard.press("Control+F");
  const box = page.locator("input:focus");
  await box.waitFor({ timeout: 10000 });
  return box;
}
