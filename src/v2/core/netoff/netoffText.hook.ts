import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "./netoff.locale";

/**
 * Phía đang đứng khi cấn: `source` là dòng tiền chọn hóa đơn (mặc định),
 * `target` là hóa đơn chọn dòng tiền.
 */
export type NetoffPerspective = "source" | "target";

export const NetoffPerspectiveContext =
  React.createContext<NetoffPerspective>("source");

/** Các chữ đổi nghĩa khi đứng từ phía hóa đơn. */
const TARGET_KEYS = new Set([
  "allocatedEmpty",
  "invoiceRemaining",
  "reverseMessage",
  "candidates",
  "search",
  "candidatesEmpty",
  "after",
  "errors.overTarget",
  "errors.overSource",
  "confirmMessage",
]);

export function useNetoffText(override?: NetoffPerspective) {
  const { t } = useV2Translation();
  const inherited = React.useContext(NetoffPerspectiveContext);
  const perspective = override ?? inherited;
  return (key: string, values?: Record<string, unknown>) => {
    const prefix =
      perspective === "target" && TARGET_KEYS.has(key) ? "target." : "";
    return t(`v2.netoff.${prefix}${key}`, values);
  };
}
