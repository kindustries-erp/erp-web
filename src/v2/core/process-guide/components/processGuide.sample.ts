import {
  ProcessGuideNodeKind,
  type ProcessGuideDiagram,
} from "../processGuide.type";
import type {
  ProcessGuideShotView,
  ProcessGuideStepView,
} from "../processGuideView.type";

const SCREEN = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480"><rect width="800" height="480" fill="#eee"/><rect x="600" y="30" width="120" height="36" fill="#222"/></svg>')}`;

/** Dữ liệu mẫu cho story và test của họ process-guide. */
export const sampleShot: ProcessGuideShotView = {
  src: SCREEN,
  alt: "Màn hình mẫu",
  width: 800,
  height: 480,
  crop: [400, 0, 400, 200],
  marks: [[600, 30, 120, 36], null],
  first: 1,
};
const step = (over: Partial<ProcessGuideStepView>): ProcessGuideStepView => ({
  id: "create",
  no: 1,
  title: "Tạo phiếu",
  brief: "Nhập thông tin",
  lane: "Nhân viên",
  auto: false,
  actions: ["Bấm “Tạo”", "Nhập số tiền"],
  result: "Có phiếu mới",
  example: { head: ["Phiếu", "Số tiền"], rows: [["Phiếu 01", "100đ"]] },
  cases: ["Nhập nhầm: bấm “Hủy” rồi tạo lại."],
  shots: [sampleShot],
  open: { label: "Mở Phiếu", href: "/phieu", onOpen: () => {} },
  ...over,
});
export const sampleSteps: ProcessGuideStepView[] = [
  step({}),
  step({
    id: "save",
    no: 2,
    title: "Ghi sổ",
    brief: "Cộng vào sổ",
    lane: "Phần mềm",
    auto: true,
    actions: [],
    result: "Sổ tăng 100đ",
    example: undefined,
    cases: undefined,
    shots: [],
    open: undefined,
  }),
  step({ id: "approve", no: 3, title: "Duyệt phiếu", lane: "Quản lý" }),
];
export const sampleDiagram: ProcessGuideDiagram = {
  lanes: [{ id: "staff" }, { id: "app", auto: true }],
  phases: ["one", "two", "three"],
  nodes: [
    { id: "create", kind: ProcessGuideNodeKind.ACTION, col: 0, lane: "staff" },
    { id: "save", kind: ProcessGuideNodeKind.AUTO, col: 0, lane: "app" },
    { id: "ok", kind: ProcessGuideNodeKind.DECISION, col: 1, lane: "staff" },
    { id: "approve", kind: ProcessGuideNodeKind.ACTION, col: 2, lane: "staff" },
  ],
  edges: [
    { from: "create", to: "save", fromSide: "bottom", toSide: "top" },
    { from: "create", to: "ok" },
    { from: "ok", to: "approve", label: "yes" },
  ],
};
export const sampleBoard = {
  title: "Lập phiếu",
  diagram: sampleDiagram,
  steps: sampleSteps,
  lanes: { staff: "Nhân viên", app: "Phần mềm" },
  phases: { one: "Lập", two: "Kiểm", three: "Duyệt" },
  decisions: { ok: "Đúng chưa?" },
  branches: { yes: "Đúng" },
};
