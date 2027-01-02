import {
  layoutProcessGuide,
  ProcessGuideNodeKind,
  type ProcessGuideOpenAction,
  type ProcessGuideShotView,
  type ProcessGuideStepView,
} from "@/v2/core/process-guide";
import type { GuideFlow, GuideLocale, GuideStepSource } from "./guide.type";
import type { ProcessGuideSource } from "./guides.data";

const fill = (text: string, labels: Record<string, string>): string =>
  text.replace(/\{(\w+)\}/g, (raw, name: string) => labels[name] ?? raw);

/** Ghép dữ liệu một lưu đồ với ảnh, chữ nút và quyền mở trang thành các bước sẵn sàng hiện. */
export function buildGuideSteps(
  flow: GuideFlow,
  { manifest, imageBase }: Omit<ProcessGuideSource, "flows">,
  locale: GuideLocale,
  openOf: (source: GuideStepSource) => ProcessGuideOpenAction | undefined,
): ProcessGuideStepView[] {
  const text = flow.text[locale];
  return layoutProcessGuide(flow.diagram).nodes.flatMap(({ node, no }) => {
    if (no === undefined) return [];
    const { title, brief, actions = [], ...rest } = text.nodes[node.id];
    const source = flow.steps[node.id];
    const key = `${flow.id}/${node.id}`;
    const labels = Object.fromEntries(
      Object.entries(source?.labels ?? {}).map(([name, labelKey]) => [
        name,
        manifest.labels[labelKey]?.[locale] ?? name,
      ]),
    );
    let first = 1;
    const shots = (source?.shots ?? []).flatMap(
      ({ id, marks }): ProcessGuideShotView[] => {
        const start = first;
        first += marks.length;
        const shot = manifest.shots[`${key}/${id}`];
        if (!shot) return [];
        const { file, ...meta } = shot;
        return [
          { ...meta, src: `${imageBase}${file}`, alt: title, first: start },
        ];
      },
    );
    return [
      {
        id: node.id,
        no,
        title,
        brief,
        lane: text.lanes[node.lane],
        auto: node.kind === ProcessGuideNodeKind.AUTO,
        actions: actions.map((action) => fill(action, labels)),
        result: rest.result,
        example: rest.example,
        cases: rest.cases,
        shots,
        open: source && openOf(source),
        outdated: key in manifest.outdated,
      },
    ];
  });
}

/** Lưu đồ và bước đang xem theo URL: `flow`, `step` trước, rồi tới câu "Tôi muốn…". */
export function resolveGuidePosition(
  flows: readonly GuideFlow[],
  url: {
    flowId?: string | null;
    stepId?: string | null;
    intentId?: string | null;
  },
): { flow: GuideFlow; stepId: string | null; intentMatched: boolean } {
  const byUrl = flows.find((flow) => flow.id === url.flowId);
  if (byUrl) {
    const known = url.stepId && byUrl.text.vi.nodes[url.stepId];
    return {
      flow: byUrl,
      stepId: known ? (url.stepId ?? null) : null,
      intentMatched: false,
    };
  }
  const { intentId } = url;
  const byIntent = intentId
    ? flows.find((flow) => Boolean(flow.intents[intentId]))
    : undefined;
  return {
    flow: byIntent ?? flows[0],
    stepId: byIntent && intentId ? byIntent.intents[intentId] : null,
    intentMatched: Boolean(byIntent),
  };
}
