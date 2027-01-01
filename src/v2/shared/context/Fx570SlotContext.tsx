import * as React from "react";
import {
  type Fx570Slot,
  getFx570Store,
} from "@/v2/shared/stores/useV2FloatingCalculatorStore";

const Fx570SlotContext = React.createContext<Fx570Slot>(1);

/** Cho panel biết đang thuộc cửa sổ máy tính nào; không bọc thì là máy 1. */
export const Fx570SlotProvider = Fx570SlotContext.Provider;

export function useFx570Slot() {
  const slot = React.useContext(Fx570SlotContext);
  return { slot, useStore: getFx570Store(slot) };
}
