import { V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { V2TableText, type V2Column } from "@/v2/shared/components";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import {
  CARE_OPT_OUT_SOURCES,
  type CareOptOutRow,
} from "../../../domain/customerCare";
import {
  CareBadge,
  careDateColumn,
  careKey,
  careLabel,
  careSelectFilter,
  type CareTranslate,
} from "./careColumns.shared";

/** Cột danh sách cờ không nhận tin; cột Nguồn có lọc. */
export const buildCareOptOutColumns = (
  t: CareTranslate,
): V2Column<CareOptOutRow>[] => [
  {
    key: "phone",
    label: careLabel(t, "phone", "Số điện thoại"),
    size: 160,
    mobileSlot: "title",
    cell: (row) => (
      <V2TableText
        text={row.phone ? formatV2Phone(row.phone) : "Zalo user"}
        enableCopy={Boolean(row.phone)}
      />
    ),
  },
  {
    key: "source",
    ...careSelectFilter(
      t,
      careLabel(t, "source", "Nguồn"),
      "optOutSource",
      CARE_OPT_OUT_SOURCES,
    ),
    size: 230,
    mobileSlot: "subtitle",
    cell: (row) => (
      <CareBadge
        variant={
          row.revokedAt ? V2BadgeVariant.OUTLINE : V2BadgeVariant.SECONDARY
        }
        text={t(careKey(`optOutSource.${row.source}`), row.source)}
      />
    ),
  },
  {
    key: "reason",
    label: careLabel(t, "reason", "Lý do"),
    size: 280,
    enableResizing: true,
    mobileSlot: "meta",
    cell: (row) => <V2TableText text={row.reason || "—"} tooltip />,
  },
  careDateColumn<CareOptOutRow>(
    "createdAt",
    careLabel(t, "createdAt", "Ngày thêm"),
    (row) => row.createdAt,
  ),
  careDateColumn<CareOptOutRow>(
    "revokedAt",
    careLabel(t, "revokedAt", "Ngày gỡ"),
    (row) => row.revokedAt,
  ),
];
