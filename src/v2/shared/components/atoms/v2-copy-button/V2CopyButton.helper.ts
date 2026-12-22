/** Sao chép vào clipboard, có phương án dự phòng cho môi trường không an toàn (http) hoặc bên trong Dialog */
export const copyTextToClipboard = async (text: string): Promise<boolean> => {
  if (!text) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // rơi xuống phương án dự phòng
  }

  if (typeof document === "undefined" || !document.execCommand) return false;

  // Ưu tiên listener `copy` để không bị Radix Dialog FocusScope chặn focus/select textarea
  const onCopy = (e: ClipboardEvent) => {
    if (!e.clipboardData) return;
    e.clipboardData.setData("text/plain", text);
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  document.addEventListener("copy", onCopy, true);
  try {
    if (document.execCommand("copy")) return true;
  } catch {
    // thử fallback textarea bên dưới
  } finally {
    document.removeEventListener("copy", onCopy, true);
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
};
