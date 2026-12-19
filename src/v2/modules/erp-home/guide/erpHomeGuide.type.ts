/** Hướng dẫn của một thẻ. Nhãn nút, tab trong ngoặc “ ” phải khớp nhãn thật trên màn hình. */
export interface ErpHomeGuideEntry {
  /** Trang này dùng để làm gì. */
  purpose: string;
  /** Các bước thao tác, theo thứ tự. */
  steps: string[];
  notes: string[];
  /** Khác biệt của bản v2, chỉ hiện với admin. */
  adminNotes?: string[];
}

/** Hướng dẫn theo id thẻ trên sơ đồ. */
export type ErpHomeGuideMap = Record<string, ErpHomeGuideEntry>;

export interface ErpHomeGuideLink {
  id: string;
  title: string;
}

/** Một luồng đi qua thẻ; mỗi bước là một trang và các trang nó dẫn tới. */
export interface ErpHomeGuideFlow {
  id: string;
  letter: string;
  title: string;
  description: string;
  steps: { from: string; to: string }[];
}

/** Hướng dẫn đã dịch và ghép với sơ đồ, dùng chung cho drawer và PDF. */
export interface ErpHomeCardGuide {
  id: string;
  title: string;
  laneId: string;
  laneTitle: string;
  purpose: string;
  steps: string[];
  notes: string[];
  previous: ErpHomeGuideLink[];
  next: ErpHomeGuideLink[];
  flows: ErpHomeGuideFlow[];
}
