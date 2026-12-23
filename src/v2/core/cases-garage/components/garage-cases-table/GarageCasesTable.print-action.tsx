import { FileSpreadsheet, Printer } from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import type { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";
import {
  garageCasePrintKinds,
  garageCasePrintLabel,
  isGarageCasePrintExcel,
} from "../garage-case-print/garageCasePrintMenu.helper";
import type { GarageCaseTranslate } from "./GarageCaseColumns.type";

const ICON = "h-4 w-4";

/** Nhóm "In báo giá" trên một dòng, mục theo trạng thái phiếu. Bỏ trống `onPrint` thì không có nhóm này. */
export const buildGarageCasePrintActionGroups = (
  t: GarageCaseTranslate,
  item: GarageCaseListItem,
  onPrint?: (item: GarageCaseListItem, kind: GarageCasePrintKind) => void,
): V2RowActionGroup[] =>
  onPrint
    ? [
        {
          groupLabel: t("v2.garageCasePrint.menu.trigger", "In báo giá"),
          items: garageCasePrintKinds({ status: item.status }).map((kind) => ({
            label: garageCasePrintLabel(t, kind),
            icon: isGarageCasePrintExcel(kind) ? (
              <FileSpreadsheet className={ICON} />
            ) : (
              <Printer className={ICON} />
            ),
            onClick: () => onPrint(item, kind),
          })),
        },
      ]
    : [];
