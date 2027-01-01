const CHANNEL = "garage-case-data";
/** Mỗi tab một mã, để tab vừa đổi không tự nhận lại tin của mình. */
const TAB = Math.random().toString(36).slice(2);

/** Báo các tab khác cùng trình duyệt: dữ liệu phiếu dịch vụ vừa đổi ở tab này. */
export function announceCaseDataChanged() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(TAB);
  channel.close();
}

/** Nghe thay đổi từ tab khác; trả hàm để ngừng nghe. */
export function listenCaseDataChanged(onChanged: () => void, tab = TAB) {
  if (typeof BroadcastChannel === "undefined") return () => undefined;
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = ({ data }) => data !== tab && onChanged();
  return () => channel.close();
}
