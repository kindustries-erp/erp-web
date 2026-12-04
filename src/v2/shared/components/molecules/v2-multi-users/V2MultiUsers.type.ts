import type { V2UserAvatarSize } from "@/v2/shared/components/atoms/v2-user-avatar";

export interface V2MultiUserItem {
  id: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}

export interface V2MultiUsersProps {
  users: V2MultiUserItem[];
  size?: V2UserAvatarSize;
  emptyFallback?: React.ReactNode;
  popoverTitle?: string;
  searchPlaceholder?: string;
  emptySearchText?: string;
  countUnit?: string;
  showCount?: boolean;
  className?: string;
  renderItemActions?: (user: V2MultiUserItem) => React.ReactNode;
}
