/** Nhóm trạng thái của danh sách phiếu; khóa khác `all` là giá trị bộ lọc `statusTab` của API. */
export enum GarageCaseStatusGroup {
  ALL = "all",
  QUOTATION = "quotation",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
}

const LABELS: Record<GarageCaseStatusGroup, [string, string]> = {
  [GarageCaseStatusGroup.ALL]: ["all", "Tất cả"],
  [GarageCaseStatusGroup.QUOTATION]: ["quotation", "Báo giá"],
  [GarageCaseStatusGroup.IN_PROGRESS]: ["inProgress", "Đang làm"],
  [GarageCaseStatusGroup.COMPLETED]: ["completed", "Kết thúc"],
};

export const parseGarageCaseStatusGroup = (
  value: string | null | undefined,
): GarageCaseStatusGroup =>
  Object.values(GarageCaseStatusGroup).find((key) => key === value) ??
  GarageCaseStatusGroup.ALL;

/** Mục cho `filterGroup` của toolbar bảng. */
export const garageCaseStatusGroupItems = (
  t: (key: string, fallback: string) => string,
) =>
  Object.values(GarageCaseStatusGroup).map((key) => ({
    key,
    label: t(`v2.garageCases.statusGroup.${LABELS[key][0]}`, LABELS[key][1]),
  }));
