/** Sự kiện phát ra mỗi khi V2 đổi query string, để các hook cùng tab nhận biết (popstate chỉ bắn khi bấm Back/Forward) */
export const V2_URL_CHANGE_EVENT = "v2:urlchange";

export type V2UrlWriteMode = "push" | "replace";

export const readV2SearchParams = (): URLSearchParams =>
  new URLSearchParams(
    typeof window === "undefined" ? "" : window.location.search,
  );

/** `:` `,` `;` hợp lệ trong query string, để nguyên cho URL dễ đọc */
const toReadableQuery = (params: URLSearchParams): string =>
  params
    .toString()
    .replace(/%3A/g, ":")
    .replace(/%2C/g, ",")
    .replace(/%3B/g, ";");

/** Sửa query string hiện tại, giữ nguyên đường dẫn và hash. Không làm gì nếu kết quả không đổi */
export const updateV2SearchParams = (
  mutate: (params: URLSearchParams) => void,
  mode: V2UrlWriteMode = "replace",
): void => {
  if (typeof window === "undefined") return;
  const params = readV2SearchParams();
  mutate(params);
  const text = toReadableQuery(params);
  const nextSearch = text ? `?${text}` : "";
  if (nextSearch === window.location.search) return;
  const url = `${window.location.pathname}${nextSearch}${window.location.hash}`;
  if (mode === "push") window.history.pushState(window.history.state, "", url);
  else window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(V2_URL_CHANGE_EVENT));
};

/**
 * Chuyển sang đường dẫn khác (pushState) rồi phát popstate để các listener URL tự đồng bộ.
 * Dùng khi đích có thể đang mở sẵn trang hiện tại (V2 không dùng router thư viện).
 */
export const navigateV2Url = (href: string): void => {
  if (typeof window === "undefined") return;
  window.history.pushState(null, "", href);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

export const subscribeV2Url = (listener: () => void): (() => void) => {
  window.addEventListener("popstate", listener);
  window.addEventListener(V2_URL_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(V2_URL_CHANGE_EVENT, listener);
  };
};
