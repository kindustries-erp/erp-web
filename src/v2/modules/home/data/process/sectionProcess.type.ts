/** Một thẻ trong trang quy trình; `id` là id mục menu. */
export interface SectionProcessCardDef {
  id: string;
  /** Mục menu bản v2 của cùng chức năng (cùng quy tắc với `HomeCardDef.v2Id`). */
  v2Id?: string;
  /** Tab mở sẵn (`?tab=`), lấy từ cấu hình tab của trang đích. */
  tab?: string;
  /** Phòng ban phụ trách thẻ này (id trong `SectionProcessDef.departments`). */
  department?: string;
}

/** `missing`: phần mềm chưa có chức năng cho bước này. */
export type SectionProcessStepStatus = "available" | "missing";

/** Một bước; tên và mô tả ở `v2.home.process.<group>.steps.<id>`. */
export interface SectionProcessStepDef {
  id: string;
  status: SectionProcessStepStatus;
  cards: SectionProcessCardDef[];
}

/** Quy trình của một phân hệ. Thêm phân hệ mới thì thêm một file dữ liệu kiểu này. */
export interface SectionProcessDef {
  /** Giá trị `?group=` trên URL. */
  group: string;
  /** Id section của menu; tên phân hệ lấy từ menu. Đơn vị không có nhóm menu riêng thì bỏ trống. */
  sectionId?: string;
  /** Tên hiển thị thay cho tên nhóm menu (ví dụ tên đơn vị kèm chi nhánh). */
  titleKey?: string;
  /**
   * Phòng ban của đơn vị, theo thứ tự hàng trên sơ đồ; tên ở
   * `v2.home.company.org.departments.<id>`. Có thì mỗi phòng ban là một hàng.
   */
  departments?: string[];
  steps: SectionProcessStepDef[];
  /** Danh mục và thiết lập dùng chung, làm một lần. */
  setup: SectionProcessCardDef[];
  /** Trang bản cũ, giữ để tra cứu. */
  legacy: SectionProcessCardDef[];
}
