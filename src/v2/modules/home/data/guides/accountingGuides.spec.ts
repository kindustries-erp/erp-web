import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import {
  checkProcessGuide,
  ProcessGuideNodeKind,
} from "@/v2/core/process-guide";
import { HOME_INTENT_DEFS } from "../../intents/homeIntents.def";
import { flattenMenu } from "../resolveHomeCards";
import { ACCOUNTING_GUIDES } from "./accounting";
import generated from "./accounting/guide.generated.json";
import type { GuideFlow, GuideManifest } from "./guide.type";

const manifest = generated as unknown as GuideManifest;
const IMAGES = resolve(process.cwd(), "public/guides/accounting");
const MAX_ACTIONS = 7;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const menuIds = new Set(
  V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items)).map((i) => i.id),
);
const steps = ACCOUNTING_GUIDES.flatMap((flow) =>
  Object.entries(flow.steps).map(([id, step]) => ({
    key: `${flow.id}/${id}`,
    flow,
    id,
    step,
  })),
);
const idsOf = (flow: GuideFlow, decision: boolean) =>
  flow.diagram.nodes
    .filter((n) => (n.kind === ProcessGuideNodeKind.DECISION) === decision)
    .map((n) => n.id)
    .sort();

describe.each(ACCOUNTING_GUIDES.map((flow) => [flow.id, flow] as const))(
  "lưu đồ %s",
  (_, flow) => {
    it("sơ đồ hợp lệ, không mũi tên nào xuyên qua ô", () => {
      expect(checkProcessGuide(flow.diagram)).toEqual([]);
    });

    it.each(["vi", "en"] as const)("đủ lời %s cho mọi phần", (locale) => {
      const text = flow.text[locale];
      const { lanes, phases, edges } = flow.diagram;
      expect(Object.keys(text.nodes).sort()).toEqual(idsOf(flow, false));
      expect(Object.keys(text.decisions).sort()).toEqual(idsOf(flow, true));
      for (const { id } of lanes) expect(text.lanes[id], id).toBeTruthy();
      for (const id of phases) expect(text.phases[id], id).toBeTruthy();
      for (const { label } of edges)
        if (label) expect(text.branches[label], label).toBeTruthy();
    });

    it("tên riêng và số tiền mẫu chỉ nằm trong khung ví dụ", () => {
      const sample =
        /ABC|Minh Phát|Sao Mai|\d[.,]\d{3}|(HĐ|hóa đơn|invoice) \d/i;
      for (const locale of ["vi", "en"] as const)
        for (const [id, node] of Object.entries(flow.text[locale].nodes)) {
          const { title, brief, actions = [], result = "", cases = [] } = node;
          for (const line of [title, brief, ...actions, result, ...cases])
            expect(line, id).not.toMatch(sample);
        }
    });

    it("bước người làm có nguồn và thao tác; bước tự động thì không", () => {
      const human = flow.diagram.nodes
        .filter((n) => n.kind === ProcessGuideNodeKind.ACTION)
        .map((n) => n.id)
        .sort();
      expect(Object.keys(flow.steps).sort()).toEqual(human);
    });
  },
);

describe.each(steps.map((s) => [s.key, s] as const))("bước %s", (key, s) => {
  const { flow, id, step } = s;

  it("số chỗ bấm trên ảnh khớp số thao tác, tối đa 7", () => {
    const marks = step.shots.reduce((n, shot) => n + shot.marks.length, 0);
    for (const locale of ["vi", "en"] as const) {
      const { actions = [], result } = flow.text[locale].nodes[id];
      expect(actions.length).toBe(marks);
      expect(actions.length).toBeLessThanOrEqual(MAX_ACTIONS);
      expect(result).toBeTruthy();
    }
  });

  it("tên nút trong lời đều lấy từ màn hình thật", () => {
    for (const locale of ["vi", "en"] as const)
      for (const action of flow.text[locale].nodes[id].actions ?? [])
        for (const [, name] of action.matchAll(/\{(\w+)\}/g))
          expect(
            manifest.labels[step.labels[name]]?.[locale],
            `${key}: {${name}}`,
          ).toBeTruthy();
  });

  it("trỏ tới trang có thật và thư mục code có thật", () => {
    expect(menuIds.has(step.card.id)).toBe(true);
    for (const dir of step.watch.web)
      expect(existsSync(resolve(process.cwd(), dir)), dir).toBe(true);
    expect(step.watch.api.length).toBeGreaterThan(0);
  });

  it("có ảnh đã chụp, số khung khớp khai báo", () => {
    for (const shot of step.shots) {
      const meta = manifest.shots[`${key}/${shot.id}`];
      expect(meta?.marks.length, shot.id).toBe(shot.marks.length);
      expect(existsSync(resolve(IMAGES, meta.file)), meta.file).toBe(true);
    }
  });
});

describe("tự theo dõi thay đổi", () => {
  const workflow = readFileSync(
    resolve(process.cwd(), ".github/workflows/process-guide.yml"),
    "utf8",
  );

  it("CI chạy lại khi bất kỳ thư mục web nào của một bước thay đổi", () => {
    for (const { key, step } of steps)
      for (const dir of step.watch.web)
        expect(workflow, `${key}: ${dir}`).toContain(`"${dir}/**"`);
  });
});

describe("ảnh và câu Tôi muốn", () => {
  it("tổng ảnh không quá 4 MB", () => {
    const total = readdirSync(IMAGES).reduce(
      (sum, file) => sum + statSync(resolve(IMAGES, file)).size,
      0,
    );
    expect(total).toBeLessThan(MAX_IMAGE_BYTES);
  });

  it("câu Tôi muốn có thật, mỗi câu chỉ ở một lưu đồ và trỏ tới một bước", () => {
    const known = new Set(
      HOME_INTENT_DEFS.filter((d) => d.groups.includes("accounting")).map(
        (d) => d.id,
      ),
    );
    const used = ACCOUNTING_GUIDES.flatMap((f) => Object.keys(f.intents));
    expect(new Set(used).size).toBe(used.length);
    for (const flow of ACCOUNTING_GUIDES)
      for (const [intent, step] of Object.entries(flow.intents)) {
        expect(known.has(intent), intent).toBe(true);
        expect(flow.steps[step], step).toBeTruthy();
      }
  });
});
