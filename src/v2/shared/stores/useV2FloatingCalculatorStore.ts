import { createFx570CalculatorStore } from "./createFx570CalculatorStore";
import type { Fx570InsertTarget } from "./fx570CalculatorStore.type";

export type {
  Fx570InsertTarget,
  V2FloatingCalculatorState,
} from "./fx570CalculatorStore.type";

export const V2_FX570_STORAGE_KEY = "v2_fx570_calculator_v1";

/** Số thứ tự cửa sổ máy tính, mở cùng lúc tối đa 3 máy. */
export const FX570_SLOTS = [1, 2, 3] as const;
export type Fx570Slot = (typeof FX570_SLOTS)[number];

/** Store của máy 1, giữ khóa lưu cũ nên nhật ký trước đây không mất. */
export const useV2FloatingCalculatorStore =
  createFx570CalculatorStore(V2_FX570_STORAGE_KEY);
const useSecondStore = createFx570CalculatorStore(`${V2_FX570_STORAGE_KEY}_2`);
const useThirdStore = createFx570CalculatorStore(`${V2_FX570_STORAGE_KEY}_3`);

const STORE_BY_SLOT = {
  1: useV2FloatingCalculatorStore,
  2: useSecondStore,
  3: useThirdStore,
} as const;

export function getFx570Store(slot: Fx570Slot) {
  return STORE_BY_SLOT[slot];
}

/** Gỡ ô đích khỏi mọi máy đang gắn với nó. */
export function clearFx570Target(targetId: string): void {
  FX570_SLOTS.forEach((slot) =>
    getFx570Store(slot).getState().clearTargetIfMatch(targetId),
  );
}

/** Gắn ô đích vào một máy; mỗi ô chỉ gắn với một máy nên máy cũ bị gỡ. */
export function linkFx570Target(
  slot: Fx570Slot,
  target: Fx570InsertTarget | null,
): void {
  if (target) clearFx570Target(target.id);
  getFx570Store(slot).getState().setActiveTarget(target);
}

export function useIsFx570TargetLinked(targetId: string): boolean {
  const first = useV2FloatingCalculatorStore(
    (s) => s.activeTarget?.id === targetId,
  );
  const second = useSecondStore((s) => s.activeTarget?.id === targetId);
  const third = useThirdStore((s) => s.activeTarget?.id === targetId);
  return first || second || third;
}
