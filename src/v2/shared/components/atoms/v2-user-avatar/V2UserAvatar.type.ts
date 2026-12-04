export type V2UserAvatarSize = "xs" | "sm" | "md" | "lg";

export interface V2UserAvatarProps {
  /** Tên hiển thị (dùng sinh chữ cái đầu nếu không truyền `initials`) */
  name?: string | null;
  /** Email (fallback nếu không có `name`) */
  email?: string | null;
  /** Chữ cái đầu truyền sẵn */
  initials?: string;
  /** Đường dẫn ảnh đại diện */
  avatarUrl?: string | null;
  /** Kích thước avatar */
  size?: V2UserAvatarSize;
  /** Nội dung tooltip khi hover */
  tooltip?: string;
  /** Viền tách nền khi xếp chồng nhiều avatar */
  stacked?: boolean;
  /** ClassName bổ sung */
  className?: string;
}
