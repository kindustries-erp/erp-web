import {
  FX570_SLOTS,
  type Fx570InsertTarget,
  type Fx570Slot,
  getFx570Store,
  linkFx570Target,
} from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import {
  type MiniViewEntry,
  useV2MiniViewStore,
} from "@/v2/shared/stores/useV2MiniViewStore";

export const FX570_RECORD_ID = "fx-570es";
export const FX570_MINI_VIEW_INSTANCE_ID = `calculator:${FX570_RECORD_ID}`;
export const FX570_COMPACT_WIDTH = 360;
export const FX570_EXPANDED_WIDTH = 660;
export const FX570_DEFAULT_WIDTH = FX570_COMPACT_WIDTH;
export const FX570_DEFAULT_HEIGHT = 640;
const FX570_DEFAULT_TITLE = "CASIO fx-570ES";
const WINDOW_GAP = 12;
const CARD_TEST_ID_PREFIX = "v2-mini-view-card-";

export interface OpenFx570Options {
  title?: string;
  target?: Fx570InsertTarget | null;
  /** Mặc định là máy đang nổi trên cùng, rồi tới máy vừa thu, rồi máy 1. */
  slot?: Fx570Slot;
}

/** Phần tử giữ con trỏ trước khi mở từng máy, để trả lại khi thu máy. */
const openerBySlot = new Map<Fx570Slot, HTMLElement>();

export function getFx570RecordId(slot: Fx570Slot): string {
  return slot === 1 ? FX570_RECORD_ID : `${FX570_RECORD_ID}-${slot}`;
}

export function getFx570InstanceId(slot: Fx570Slot): string {
  return `calculator:${getFx570RecordId(slot)}`;
}

export function getFx570SlotOfRecord(recordId: string): Fx570Slot {
  return FX570_SLOTS.find((slot) => getFx570RecordId(slot) === recordId) ?? 1;
}

/** Máy tính chứa phần tử đang xét, `null` nếu phần tử nằm ngoài mọi máy. */
export function getFx570SlotOfElement(
  element: EventTarget | null,
): Fx570Slot | null {
  if (!(element instanceof Element)) return null;
  return (
    FX570_SLOTS.find((slot) =>
      element.closest(
        `[data-testid="${CARD_TEST_ID_PREFIX}${getFx570InstanceId(slot)}"]`,
      ),
    ) ?? null
  );
}

/** Các máy đã mở theo thứ tự dùng, máy dùng gần nhất ở cuối. */
function listSlots(filter: (entry: MiniViewEntry) => boolean): Fx570Slot[] {
  const { entries, order } = useV2MiniViewStore.getState();
  return order.flatMap((id) => {
    const entry = entries[id];
    if (!entry || entry.docType !== "calculator" || !filter(entry)) return [];
    return [getFx570SlotOfRecord(entry.recordId)];
  });
}

function lastOf(slots: Fx570Slot[]): Fx570Slot | undefined {
  return slots[slots.length - 1];
}

function resolveDefaultSlot(): Fx570Slot {
  return (
    lastOf(listSlots((e) => !e.isMinimized)) ??
    lastOf(listSlots(() => true)) ??
    1
  );
}

function rememberOpener(slot: Fx570Slot): void {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || active === document.body) return;
  if (getFx570SlotOfElement(active)) return;
  openerBySlot.set(slot, active);
}

export function openFx570Calculator(
  expression?: string,
  options?: OpenFx570Options,
): string {
  const slot = options?.slot ?? resolveDefaultSlot();
  const calcStore = getFx570Store(slot).getState();
  const locale = useV2LocaleStore.getState().locale;
  rememberOpener(slot);
  if (options?.target !== undefined) linkFx570Target(slot, options.target);

  const trimmed = expression?.trim();
  if (trimmed) calcStore.setExpression(trimmed, undefined, locale);
  calcStore.requestFocus();

  const title = options?.title ?? FX570_DEFAULT_TITLE;
  const miniStore = useV2MiniViewStore.getState();
  const existing = miniStore.entries[getFx570InstanceId(slot)];
  const instanceId = miniStore.openMiniView({
    docType: "calculator",
    recordId: getFx570RecordId(slot),
    title: slot === 1 ? title : `${title} #${slot}`,
    width: calcStore.historyOpen ? FX570_EXPANDED_WIDTH : FX570_COMPACT_WIDTH,
    height: FX570_DEFAULT_HEIGHT,
  });
  if (
    existing &&
    (existing.height === null || existing.height < FX570_DEFAULT_HEIGHT)
  ) {
    miniStore.updateBounds(instanceId, { height: FX570_DEFAULT_HEIGHT });
  }
  return instanceId;
}

/** Mở thêm một máy trống cạnh máy hiện tại; đủ 3 máy thì về máy dùng gần nhất. */
export function openNewFx570Calculator(title?: string): string {
  const used = listSlots(() => true);
  const slot = FX570_SLOTS.find((candidate) => !used.includes(candidate));
  if (!slot) return openFx570Calculator(undefined, { title });

  const neighborSlot = lastOf(listSlots((e) => !e.isMinimized));
  getFx570Store(slot).getState().clearAll();
  const instanceId = openFx570Calculator(undefined, {
    title,
    target: null,
    slot,
  });
  if (neighborSlot) placeBeside(instanceId, getFx570InstanceId(neighborSlot));
  return instanceId;
}

function placeBeside(instanceId: string, neighborId: string): void {
  const { entries, updateBounds } = useV2MiniViewStore.getState();
  const entry = entries[instanceId];
  const neighbor = entries[neighborId];
  if (!entry || !neighbor) return;
  const x = neighbor.x + neighbor.width + WINDOW_GAP;
  if (x + entry.width + WINDOW_GAP > window.innerWidth) return;
  updateBounds(instanceId, { x, y: neighbor.y });
}

/** Thu một máy và trả con trỏ về chỗ trước khi mở. */
export function minimizeFx570Calculator(slot: Fx570Slot): void {
  useV2MiniViewStore.getState().minimizeMiniView(getFx570InstanceId(slot));
  returnFx570Focus(slot);
}

export function returnFx570Focus(slot: Fx570Slot): void {
  const opener = openerBySlot.get(slot);
  if (opener?.isConnected) {
    opener.focus({ preventScroll: true });
    return;
  }
  getFx570Store(slot).getState().activeTarget?.focus?.();
}

/** Nút ở footer: đang có máy mở thì thu hết, không thì bật lại mọi máy đã thu. */
export function toggleFx570Calculator(title?: string): void {
  const miniStore = useV2MiniViewStore.getState();
  const openSlots = listSlots((e) => !e.isMinimized);
  if (openSlots.length > 0) {
    openSlots.forEach((slot) =>
      miniStore.minimizeMiniView(getFx570InstanceId(slot)),
    );
    return;
  }

  const minimizedSlots = listSlots((e) => e.isMinimized);
  if (minimizedSlots.length === 0) {
    openFx570Calculator(undefined, { title });
    return;
  }
  minimizedSlots.forEach((slot) => {
    rememberOpener(slot);
    miniStore.restoreMiniView(getFx570InstanceId(slot));
  });
  getFx570Store(lastOf(minimizedSlots) ?? 1)
    .getState()
    .requestFocus();
}

/** Alt+C: con trỏ trong máy thì thu máy đó, còn lại thì mở hoặc đưa con trỏ vào máy gần nhất. */
export function toggleFx570FromShortcut(title?: string): void {
  const focusedSlot = getFx570SlotOfElement(document.activeElement);
  if (focusedSlot) {
    minimizeFx570Calculator(focusedSlot);
    return;
  }
  openFx570Calculator(undefined, { title });
}

export function syncFx570MiniViewWidth(
  historyOpen: boolean,
  slot: Fx570Slot = 1,
): void {
  const miniStore = useV2MiniViewStore.getState();
  const instanceId = getFx570InstanceId(slot);
  if (!miniStore.entries[instanceId]) return;
  miniStore.updateBounds(instanceId, {
    width: historyOpen ? FX570_EXPANDED_WIDTH : FX570_COMPACT_WIDTH,
  });
}

/** Trạng thái gộp của mọi máy tính, cho nút footer và modal. */
export function getFx570MiniViewStatus(entries: Record<string, MiniViewEntry>) {
  const calculators = Object.values(entries).filter(
    (entry) => entry.docType === "calculator",
  );
  const isOpen = calculators.some((entry) => !entry.isMinimized);
  return {
    count: calculators.length,
    exists: calculators.length > 0,
    isOpen,
    isMinimized: calculators.length > 0 && !isOpen,
    isPinned: calculators.some((entry) => entry.isPinned),
    canOpenNew: calculators.length < FX570_SLOTS.length,
  };
}
