import type { GuideDocument, GuideSection } from "@/v2/core/workflow";
import { collectFlows, groupByLane, type Translate } from "./buildErpHomeGuide";
import type { ErpHomeCardGuide, ErpHomeGuideFlow } from "./erpHomeGuide.type";

const flowBlocks = (flows: ErpHomeGuideFlow[]): GuideSection["blocks"] =>
  flows.map((flow) => ({
    type: "group",
    title: `${flow.letter}. ${flow.title}`,
    description: flow.description,
    steps: flow.steps.map((step) => ({
      badge: "",
      title: step.from,
      text: `→ ${step.to}`,
    })),
  }));

/** Tài liệu của cả sơ đồ: các luồng trước, rồi từng phân hệ. */
export function buildErpHomeFullDocument(
  guides: ErpHomeCardGuide[],
  t: Translate,
): GuideDocument {
  return {
    title: t("v2.erpHome.guide.documentTitle"),
    subtitle: t("v2.erpHome.guide.documentSubtitle"),
    tocTitle: t("v2.erpHome.guide.toc"),
    exampleLabel: t("v2.erpHome.guide.notes"),
    sections: [
      {
        id: "flows",
        title: t("v2.erpHome.guide.flows"),
        blocks: flowBlocks(collectFlows(guides)),
      },
      ...groupByLane(guides).map(
        (lane): GuideSection => ({
          id: lane.id,
          title: lane.title,
          blocks: [
            {
              type: "steps",
              items: lane.guides.map((guide) => ({
                badge: "",
                title: guide.title,
                text: guide.purpose,
                details: guide.steps,
                example: guide.notes.join(" "),
              })),
            },
          ],
        }),
      ),
    ],
  };
}

/** Tài liệu của một thẻ, cùng các mục với drawer. */
export function buildErpHomeCardDocument(
  guide: ErpHomeCardGuide,
  t: Translate,
): GuideDocument {
  const bullets = (items: string[]): GuideSection["blocks"] => [
    { type: "bullets", items: items.map((text) => ({ text })) },
  ];
  const related = [
    { term: t("v2.erpHome.guide.previous"), links: guide.previous },
    { term: t("v2.erpHome.guide.next"), links: guide.next },
  ].filter(({ links }) => links.length > 0);

  const sections: GuideSection[] = [
    {
      id: "purpose",
      title: t("v2.erpHome.guide.purpose"),
      blocks: [{ type: "paragraph", text: guide.purpose }],
    },
    {
      id: "steps",
      title: t("v2.erpHome.guide.steps"),
      blocks: bullets(guide.steps),
    },
    {
      id: "notes",
      title: t("v2.erpHome.guide.notes"),
      blocks: bullets(guide.notes),
    },
    {
      id: "related",
      title: t("v2.erpHome.guide.related"),
      blocks: related.length
        ? [
            {
              type: "definitions",
              items: related.map(({ term, links }) => ({
                term,
                text: links.map((link) => link.title).join(", "),
              })),
            },
          ]
        : [],
    },
    {
      id: "flows",
      title: t("v2.erpHome.guide.cardFlows"),
      blocks: flowBlocks(guide.flows),
    },
  ];

  return {
    title: guide.title,
    subtitle: guide.laneTitle,
    tocTitle: "",
    exampleLabel: "",
    sections: sections.filter((section) => section.blocks.length > 0),
  };
}
