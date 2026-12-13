import {
  headerFilter,
  V2Stack,
  V2TableDateCell,
  V2Text,
} from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import { formatVehicleBrand, formatVehicleModel } from "../../vehicle";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
import {
  GarageCaseColumnKey as Key,
  GarageCaseExclusionFilter,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { garageCategoryNameByCode } from "./garageCaseClassification.helper";
import { GarageCaseClassificationCell } from "./garage-case-classification-cell";
import { GarageCaseCodeCell } from "./garage-case-code-cell";
import { GarageCaseCustomerCell } from "./garage-case-customer-cell";
import { GarageCaseExclusionCell } from "./garage-case-exclusion-cell";
import { GarageCaseLicensePlateCell } from "./garage-case-license-plate-cell";

/** Cột thông tin chung. STT do `V2StandardTable` tự render. */
export function buildGarageCaseInfoColumns(
  ctx: GarageCaseColumnContext,
): V2Column<GarageCaseListItem>[] {
  const { t } = ctx;
  const label = (key: Key, fallback: string) =>
    t(`v2.garageCases.columns.${key}`, fallback);

  return [
    {
      key: Key.CASE_DATE,
      ...headerFilter.date(label(Key.CASE_DATE, "Ngày tiếp nhận")),
      size: 130,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      cell: (row) => <V2TableDateCell date={row.receivedAt ?? row.issuedAt} />,
    },
    {
      key: Key.COMPLETED_AT,
      ...headerFilter.date(label(Key.COMPLETED_AT, "Ngày kết thúc")),
      size: 130,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      cell: (row) => <V2TableDateCell date={row.completedAt} />,
    },
    {
      key: Key.CASE_CODE,
      ...headerFilter(label(Key.CASE_CODE, "Số chứng từ")),
      size: 160,
      mobileSlot: "title",
      cell: (row) => (
        <GarageCaseCodeCell
          item={row}
          onOpenDetail={() => ctx.onOpenDetail(row)}
        />
      ),
    },
    {
      key: Key.LICENSE_PLATE,
      ...headerFilter(label(Key.LICENSE_PLATE, "Xe"), {
        showBlankOption: true,
      }),
      size: 145,
      mobileSlot: "subtitle",
      cell: (row) => <GarageCaseLicensePlateCell item={row} />,
    },
    {
      key: Key.VEHICLE_INFO,
      ...headerFilter(label(Key.VEHICLE_INFO, "Hãng / Dòng xe"), {
        showBlankOption: true,
      }),
      size: 150,
      mobileSlot: "hidden",
      cell: (row) => {
        const fields = {
          hangXeCode: row.vehicleBrandCode,
          hangXeName: row.vehicleBrandName,
          dongXeCode: row.vehicleModelCode,
          dongXeName: row.vehicleModelName,
        };
        const brand = formatVehicleBrand(fields) || "";
        const model = formatVehicleModel(fields) || "";
        if (!brand && !model) {
          return (
            <V2Text as="span" variant="caption" color="muted">
              —
            </V2Text>
          );
        }
        return (
          <V2Stack className="w-full min-w-0">
            <V2Text as="span" variant="caption" weight="semibold" truncate>
              {brand || "—"}
            </V2Text>
            {model && (
              <V2Text as="span" variant="caption" color="muted" truncate>
                {model}
              </V2Text>
            )}
          </V2Stack>
        );
      },
    },
    {
      key: Key.CUSTOMER,
      ...headerFilter(label(Key.CUSTOMER, "Khách hàng"), {
        showBlankOption: true,
      }),
      size: 220,
      mobileSlot: "subtitle",
      summary: {
        variant: "label",
        label: t("v2.garageCases.cells.total", "Tổng cộng:"),
      },
      cell: (row) => <GarageCaseCustomerCell item={row} />,
    },
    {
      key: Key.STATUS_NAME,
      ...headerFilter(label(Key.STATUS_NAME, "Trạng thái")),
      size: 130,
      align: TableColumnAlign.CENTER,
      mobileSlot: "badge",
      cell: (row) => (
        <GarageCaseStatusBadge
          status={
            row.statusName || t("v2.garageCases.cells.unknown", "Chưa xác định")
          }
        />
      ),
    },
    {
      key: Key.CLASSIFICATION,
      ...headerFilter(label(Key.CLASSIFICATION, "Phân loại"), {
        showBlankOption: true,
        formatOptionLabel: (code) =>
          garageCategoryNameByCode(code, ctx.categories, ctx.locale),
      }),
      size: 170,
      align: TableColumnAlign.CENTER,
      mobileSlot: "meta",
      cell: (row) => (
        <GarageCaseClassificationCell
          item={row}
          categories={ctx.categories}
          locale={ctx.locale}
          canUpdate={ctx.canUpdate}
          saving={ctx.isSaving?.(row.id)}
          onChange={ctx.onChangeConfig}
          onOpenDetail={() => ctx.onOpenDetail(row)}
        />
      ),
    },
    {
      key: Key.EXCLUSION_RULES,
      ...headerFilter.select(label(Key.EXCLUSION_RULES, "Quy tắc loại trừ"), [
        {
          value: GarageCaseExclusionFilter.EXCLUDE_REPORTS,
          label: t(
            "v2.garageCases.exclusion.reports",
            "Không tính vào báo cáo",
          ),
        },
        {
          value: GarageCaseExclusionFilter.EXCLUDE_DEBT,
          label: t("v2.garageCases.exclusion.debt", "Không theo dõi công nợ"),
        },
        {
          value: GarageCaseExclusionFilter.NORMAL,
          label: t("v2.garageCases.exclusion.normal", "Không loại trừ"),
        },
      ]),
      size: 160,
      align: TableColumnAlign.CENTER,
      mobileSlot: "hidden",
      cell: (row) => (
        <GarageCaseExclusionCell
          item={row}
          canUpdate={ctx.canUpdate}
          saving={ctx.isSaving?.(row.id)}
          onChange={ctx.onChangeConfig}
        />
      ),
    },
  ];
}
