/** Mặt nổi chung cho Sheet (drawer) và Dialog mobile: nền đặc solid 100%, không blur, shadow */
export const FLOATING_SURFACE_CLASS =
  "bg-[var(--drawer-bg,#ffffff)] backdrop-blur-[var(--drawer-blur,0px)] shadow-[var(--drawer-shadow,var(--panel-shadow,0_12px_30px_rgba(15,23,42,0.16)))]";

/** Thanh kính (header/footer drawer, tab bar) dùng chung */
export const GLASS_BAR_CLASS =
  "bg-[var(--table-header-bg,rgba(244,246,248,0.65))] backdrop-blur-[16px] backdrop-saturate-200";

/** Thanh kính header bảng (tách biến riêng khỏi Drawer/TabBar) */
export const TABLE_HEADER_GLASS_CLASS =
  "bg-[var(--table-glass-header-bg,rgba(244,246,248,0.65))] backdrop-blur-[var(--table-glass-blur,16px)] backdrop-saturate-[var(--table-glass-saturate,200%)]";

/** Thanh kính footer / hàng tổng bảng */
export const TABLE_FOOTER_GLASS_CLASS =
  "bg-[var(--table-glass-footer-bg,rgba(244,246,248,0.7))] backdrop-blur-[var(--table-glass-blur,16px)] backdrop-saturate-[var(--table-glass-saturate,200%)]";

/** Lớp phủ nền của drawer (Sheet): màu theo theme, nhạt hơn modal, không blur để nhẹ GPU */
export const FLOATING_OVERLAY_CLASS =
  "bg-[var(--overlay-bg,rgba(15,23,42,0.2))]";

/** Lớp phủ nền của modal (Dialog): chỉ phủ màu theo theme, không blur để nhẹ GPU */
export const MODAL_OVERLAY_CLASS =
  "bg-[var(--modal-overlay-bg,rgba(15,23,42,0.32))]";

/** Bóng nổi của modal, đậm hơn bóng drawer */
export const MODAL_SHADOW_CLASS =
  "shadow-[var(--modal-shadow,0_24px_64px_-12px_rgba(15,23,42,0.32))]";

/** Mặt nổi của V2Modal: nền như drawer, bóng riêng của modal */
export const MODAL_SURFACE_CLASS = `bg-[var(--drawer-bg,#ffffff)] ${MODAL_SHADOW_CLASS}`;

/** Bộ lọc hiệu ứng kính mờ chuẩn V2 (blur 16px + saturate 180% + contrast 102%) */
export const GLASS_BACKDROP_FILTER_CLASS =
  "backdrop-blur-[var(--glass-blur,16px)] backdrop-saturate-[180%] backdrop-contrast-[102%]";

/** Hiệu ứng mặt kính nổi (kèm bộ lọc kính + đổ bóng 3D + viền sáng phản quang nội tại) */
export const GLASS_PILL_BASE_CLASS =
  "backdrop-blur-[var(--glass-blur,16px)] backdrop-saturate-[180%] backdrop-contrast-[102%] shadow-[0_8px_20px_-4px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)]";
