/**
 * KGara đã ngừng hoạt động (2026-12-20, KINDU-5634): ẩn mọi nút, menu và drawer đồng bộ.
 * Code đồng bộ vẫn giữ; bật lại cùng `KGARA_API_ENABLED=true` ở API khi cần cứu dữ liệu.
 */
export const KGARA_SYNC_UI_ENABLED: boolean = false;

/**
 * Tài khoản KGara vẫn được đồng bộ trên V2 dù `KGARA_SYNC_UI_ENABLED` tắt (KINDU-5733):
 * `OJ` là TK2 (KGara CN2), chỉ ở tab KGara CN2 và nút đồng bộ lại của phiếu GN-*.
 * API chỉ nhận khi tài khoản có trong `KGARA_SYNC_ACCOUNTS`.
 */
export const KGARA_SYNC_UI_ACCOUNTS: readonly string[] = ["OJ"];
