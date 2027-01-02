import type { LucideIcon } from "lucide-react";
import type {
  ProcessGuideDiagram,
  ProcessGuideExample,
} from "@/v2/core/process-guide";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";
import type { SectionProcessCardDef } from "../process/sectionProcess.type";

/** Một ảnh của bước. `marks` là tên nút trong `labels` theo thứ tự thao tác; `null` khi thao tác không có chỗ bấm. */
export interface GuideShotDef {
  id: string;
  marks: readonly (string | null)[];
}

/** Liên kết một bước với màn hình thật. CI dùng phần này để biết code nào đổi thì bước nào phải đi lại. */
export interface GuideStepSource {
  /** Trang đích của nút "Mở trang". */
  card: Pick<SectionProcessCardDef, "id" | "v2Id" | "tab">;
  /** Quyền riêng của bước, ngoài quyền mở trang. */
  permission?: V2PermissionRequirement;
  /**
   * Tên nút dùng trong lời hướng dẫn → khóa i18n của chính nút đó trên màn hình. Khóa `v2.*` là từ điển V2,
   * `invoices:*` và `debts:*` là từ điển V1. Chữ thật nằm ở `guide.generated.json`, do kịch bản chụp ghi.
   */
  labels: Readonly<Record<string, string>>;
  shots: readonly GuideShotDef[];
  /** Thư mục code quyết định bước này, tính từ gốc repo. Chỉ ghi nơi đổi thì hướng dẫn có thể sai. */
  watch: { web: readonly string[]; api: readonly string[] };
}

export interface GuideFlowDef {
  id: string;
  /** Biểu tượng trên tab. */
  icon: LucideIcon;
  diagram: ProcessGuideDiagram;
  /** Theo id ô; chỉ bước người làm mới có. */
  steps: Readonly<Record<string, GuideStepSource>>;
  /** Câu "Tôi muốn…" → id ô mở sẵn. */
  intents: Readonly<Record<string, string>>;
}

export interface GuideNodeText {
  title: string;
  /** Một dòng trong ô của sơ đồ. */
  brief: string;
  /** Thao tác theo thứ tự; `{ten}` thay bằng chữ của nút trong `labels`. */
  actions?: string[];
  result?: string;
  /** Ví dụ bằng số, chỉ hiện khi mở bước. */
  example?: ProcessGuideExample;
  /** Trường hợp hay gặp ở bước này. */
  cases?: string[];
}

export interface GuideFlowText {
  title: string;
  lead: string;
  lanes: Record<string, string>;
  phases: Record<string, string>;
  nodes: Record<string, GuideNodeText>;
  decisions: Record<string, string>;
  branches: Record<string, string>;
}

export type GuideLocale = "vi" | "en";

export interface GuideFlow extends GuideFlowDef {
  text: Record<GuideLocale, GuideFlowText>;
}

/** Kết quả lần chụp gần nhất của một ảnh, ghi ở `<group>/guide.generated.json`. */
export interface GuideShotMeta {
  /** Tên file kèm mã nội dung, đổi ảnh thì đổi tên để trình duyệt không dùng ảnh cũ. */
  file: string;
  width: number;
  height: number;
  crop: [number, number, number, number];
  marks: ([number, number, number, number] | null)[];
  /** Chữ ký màn hình lúc chụp: giống lần trước thì kịch bản giữ ảnh cũ. */
  look: string;
}

/** Do `bun run e2e:process-guide-shots` ghi, không sửa tay. */
export interface GuideManifest {
  /** Chữ thật của từng nút theo khóa i18n. */
  labels: Record<string, { vi: string; en: string }>;
  /** Theo `<lưu đồ>/<bước>/<ảnh>`. */
  shots: Record<string, GuideShotMeta>;
  /** Bước không đi lại được trên màn hình hiện tại, kèm lý do. */
  outdated: Record<string, string>;
}
