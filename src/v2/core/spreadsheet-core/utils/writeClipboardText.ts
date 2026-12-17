/**
 * Ghi văn bản vào clipboard hệ thống từ một thao tác của người dùng (menu chuột phải).
 * `navigator.clipboard` chỉ có trong secure context (https, localhost); trên origin `http`
 * (IP LAN, domain không TLS) thì dùng `document.execCommand("copy")` kèm listener `copy`
 * để tự đặt nội dung. Trả `true` khi đã ghi được.
 */
export async function writeClipboardText(text: string): Promise<boolean> {
  if (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    navigator.clipboard?.writeText
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Bị chặn quyền: thử cách cũ bên dưới.
    }
  }
  return copyWithExecCommand(text);
}

function copyWithExecCommand(text: string): boolean {
  if (typeof document === "undefined" || !document.execCommand) return false;
  const onCopy = (e: ClipboardEvent) => {
    if (!e.clipboardData) return;
    e.clipboardData.setData("text/plain", text);
    e.preventDefault();
    // Không để handler copy của lưới ghi đè nội dung.
    e.stopImmediatePropagation();
  };
  document.addEventListener("copy", onCopy, true);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.removeEventListener("copy", onCopy, true);
  }
}
