import {
  useSheetGridHidden,
  type SheetGridColumn,
} from "@/v2/core/reconciliation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type {
  GarageReconSheetKey,
  GarageReconWebSheet,
} from "../../domain/garageReconWeb.type";
import { toGridColumns } from "../../domain/garageReconWebSheet.rule";

const WIDE_SCREEN = 1200;
const memoryKey = (sheet: GarageReconSheetKey) => `garage-recon.${sheet}`;

/** Cột của từng sheet: tất cả, đang hiện, đang ẩn. */
export function useGarageReconColumns(k: (key: string) => string) {
  const { width } = useViewport();
  const hidden = useSheetGridHidden();
  return {
    columnsOf: ({ key, columns }: GarageReconWebSheet) => {
      const all: SheetGridColumn[] = toGridColumns(
        key,
        columns,
        width >= WIDE_SCREEN,
        (c) => {
          if (c.key === "upload") return k("page.uploadColumn");
          return c.flow ? k(`page.flowColumns.${key}.${c.key}`) : c.header;
        },
      );
      return { all, ...hidden.of(memoryKey(key), all) };
    },
    hide: (sheet: GarageReconSheetKey, keys: string[]) =>
      hidden.hide(memoryKey(sheet), keys),
    show: (sheet: GarageReconSheetKey, keys?: string[]) =>
      hidden.show(memoryKey(sheet), keys),
  };
}
