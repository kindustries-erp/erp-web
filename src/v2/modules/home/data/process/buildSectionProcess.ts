import type {
  HomeLockReason,
  HomeMenuItem,
  HomeMenuSection,
  HomeViewer,
} from "../../home.type";
import type {
  HomeIntentDef,
  HomeIntentStatus,
} from "../../intents/homeIntent.type";
import { HOME_LANES } from "../homeLayout.data";
import { buildMenuIndex, resolveCardTarget } from "../resolveHomeCards";
import type {
  SectionProcessCardDef,
  SectionProcessDef,
  SectionProcessStepStatus,
} from "./sectionProcess.type";

/** Một thẻ đã chọn xong trang đích theo người xem. */
export interface SectionProcessCard {
  /** Khóa duy nhất trong một khối (trang + tab). */
  key: string;
  target: HomeMenuItem;
  tab?: string;
  /** Phòng ban phụ trách, khi phân hệ chia hàng theo phòng ban. */
  department?: string;
  lock?: HomeLockReason;
  /** Id thẻ trên Trang chủ có hướng dẫn cho trang này, nếu có. */
  guideId?: string;
}

export interface SectionProcessStep {
  id: string;
  status: SectionProcessStepStatus;
  cards: SectionProcessCard[];
}

export interface SectionProcessIntent {
  id: string;
  status: HomeIntentStatus;
  targets: SectionProcessCard[];
}

export interface SectionProcessView {
  group: string;
  /** Section menu của phân hệ; không có khi người xem bị lọc hết mục. */
  section?: HomeMenuSection;
  /** Tên hiển thị riêng của phân hệ, nếu khai báo. */
  titleKey?: string;
  /** Phòng ban chia hàng trên sơ đồ; rỗng thì chỉ có một hàng "Các bước". */
  departments: string[];
  steps: SectionProcessStep[];
  setup: SectionProcessCard[];
  legacy: SectionProcessCard[];
  intents: SectionProcessIntent[];
  /** Người xem mở được ít nhất một trang của phân hệ. */
  hasAccess: boolean;
}

const HOME_CARDS = HOME_LANES.flatMap((lane) => lane.cards);

const guideIdOf = (def: SectionProcessCardDef): string | undefined =>
  HOME_CARDS.find(
    (card) =>
      card.id === def.id ||
      card.v2Id === def.id ||
      (def.v2Id && card.v2Id === def.v2Id),
  )?.id;

/** Dựng trang quy trình của một phân hệ theo quyền của người xem. */
export function buildSectionProcess(
  def: SectionProcessDef,
  intentDefs: readonly HomeIntentDef[],
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): SectionProcessView {
  const menu = buildMenuIndex(sections);
  const toCards = (defs: SectionProcessCardDef[]): SectionProcessCard[] =>
    defs.flatMap((card) => {
      const resolved = resolveCardTarget(menu, card, viewer);
      if (!resolved) return [];
      return [
        {
          key: card.tab ? `${card.id}:${card.tab}` : card.id,
          tab: card.tab,
          department: card.department,
          guideId: guideIdOf(card),
          ...resolved,
        },
      ];
    });

  const steps = def.steps.map((step) => ({
    id: step.id,
    status: step.status,
    cards: toCards(step.cards),
  }));
  const setup = toCards(def.setup);
  const legacy = toCards(def.legacy);
  const intents = intentDefs
    .filter((intent) => intent.groups.includes(def.group))
    .map((intent) => ({
      id: intent.id,
      status: intent.status,
      targets: toCards(intent.targets),
    }));

  const ownCards = [...steps.flatMap((s) => s.cards), ...setup, ...legacy];
  return {
    group: def.group,
    section: def.sectionId
      ? sections.find((sec) => sec.id === def.sectionId)
      : undefined,
    titleKey: def.titleKey,
    departments: def.departments ?? [],
    steps,
    setup,
    legacy,
    intents,
    hasAccess: ownCards.some((card) => !card.lock),
  };
}
