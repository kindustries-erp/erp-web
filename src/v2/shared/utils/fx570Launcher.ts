import {
  type Fx570InsertTarget,
  useV2FloatingCalculatorStore,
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
export const FX570_DEFAULT_HEIGHT = 515;

export interface OpenFx570Options {
  title?: string;
  target?: Fx570InsertTarget | null;
}

export function openFx570Calculator(
  expression?: string,
  options?: OpenFx570Options,
): string {
  const calcStore = useV2FloatingCalculatorStore.getState();
  const locale = useV2LocaleStore.getState().locale;
  if (options?.target !== undefined) {
    calcStore.setActiveTarget(options.target);
  }
  const trimmed = expression?.trim();
  if (trimmed) {
    calcStore.setExpression(trimmed, undefined, locale);
  }
  calcStore.requestFocus();

  const width = calcStore.historyOpen
    ? FX570_EXPANDED_WIDTH
    : FX570_COMPACT_WIDTH;

  const miniStore = useV2MiniViewStore.getState();
  const existing = miniStore.entries[FX570_MINI_VIEW_INSTANCE_ID];
  const instanceId = miniStore.openMiniView({
    docType: "calculator",
    recordId: FX570_RECORD_ID,
    title: options?.title ?? "CASIO fx-570ES",
    width,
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

export function toggleFx570Calculator(title?: string): void {
  const miniStore = useV2MiniViewStore.getState();
  const existing = miniStore.entries[FX570_MINI_VIEW_INSTANCE_ID];

  if (!existing) {
    openFx570Calculator(undefined, { title });
    return;
  }

  if (existing.isMinimized) {
    miniStore.restoreMiniView(FX570_MINI_VIEW_INSTANCE_ID);
    useV2FloatingCalculatorStore.getState().requestFocus();
    return;
  }

  miniStore.minimizeMiniView(FX570_MINI_VIEW_INSTANCE_ID);
}

export function syncFx570MiniViewWidth(historyOpen: boolean): void {
  const miniStore = useV2MiniViewStore.getState();
  if (!miniStore.entries[FX570_MINI_VIEW_INSTANCE_ID]) return;
  miniStore.updateBounds(FX570_MINI_VIEW_INSTANCE_ID, {
    width: historyOpen ? FX570_EXPANDED_WIDTH : FX570_COMPACT_WIDTH,
  });
}

export function getFx570MiniViewStatus(entries: Record<string, MiniViewEntry>) {
  const entry = entries[FX570_MINI_VIEW_INSTANCE_ID];
  return {
    exists: Boolean(entry),
    isOpen: Boolean(entry && !entry.isMinimized),
    isMinimized: Boolean(entry?.isMinimized),
    isPinned: Boolean(entry?.isPinned),
  };
}
