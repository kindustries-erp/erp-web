/** Khung `[x, y, rộng, cao]` theo px CSS của màn hình lúc chụp. */
export type ProcessGuideRect = readonly [
  x: number,
  y: number,
  width: number,
  height: number,
];

export interface ProcessGuideShotView {
  src: string;
  alt: string;
  /** Cỡ màn hình lúc chụp, cùng đơn vị với `crop` và `marks`. */
  width: number;
  height: number;
  crop: ProcessGuideRect;
  /** Chỗ bấm theo thứ tự thao tác; `null` cho thao tác không có chỗ bấm. */
  marks: readonly (ProcessGuideRect | null)[];
  /** Số của thao tác đầu tiên trong ảnh. */
  first: number;
}

export interface ProcessGuideOpenAction {
  label: string;
  href: string;
  onOpen: () => void;
  /** Có lý do thì nút bị khóa. */
  lockedReason?: string;
}

/** Bảng ví dụ bằng số: cột đầu là tên dòng, các cột sau là số. */
export interface ProcessGuideExample {
  head: string[];
  rows: string[][];
}

/** Một bước đã dịch và gắn quyền, sẵn sàng để hiện. */
export interface ProcessGuideStepView {
  id: string;
  no: number;
  title: string;
  /** Một dòng trong ô của sơ đồ. */
  brief: string;
  lane: string;
  auto: boolean;
  actions: string[];
  result?: string;
  example?: ProcessGuideExample;
  /** Trường hợp hay gặp ở bước này. */
  cases?: string[];
  shots: ProcessGuideShotView[];
  open?: ProcessGuideOpenAction;
  /** Màn hình thật đã đổi khác hướng dẫn, đang chờ người duyệt nội dung mới. */
  outdated?: boolean;
}
