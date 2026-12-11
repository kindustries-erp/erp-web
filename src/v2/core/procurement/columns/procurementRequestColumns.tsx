import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { ProcurementStatusBadge } from "../components/molecules/procurement-status-badge";
import { ProcurementLinkedDocCell } from "../components/molecules/procurement-linked-doc-cell";
import type { ProcurementRequestRow } from "../procurement.types";
import type { ProcurementDrawerAttachments } from "../procurement.drawer.type";
import { ProcurementRequestContentCell } from "../components/molecules/procurement-request-content-cell";
import {
  formatVnDateTime,
  ProcurementRequestDateCell,
} from "../components/molecules/procurement-request-date-cell";
import {
  getOrderingStatusOptions,
  getRequestStatusOptions,
} from "./procurementStatusOptions";

type T = (key: string, fallback: string) => string;

const formatMoney = (value: string | number | null | undefined) =>
  value == null || value === ""
    ? "—"
    : Number(value).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

/**
 * Cột bảng đề nghị mua hàng (PR) garage chuẩn V2 table.
 * `openLinked` mở đơn mua liên quan (drawer PO) ngay trên trang.
 */
export function buildProcurementRequestColumns(
  t: T,
  openDetail?: (id: string) => void,
  openLinked?: (id: string) => void,
  attachments?: ProcurementDrawerAttachments,
): V2Column<ProcurementRequestRow>[] {
  return [
    {
      key: "requestNo",
      ...headerFilter(t("v2.procurement.columns.requestNo", "Số đề nghị"), {
        showBlankOption: false,
      }),
      size: 240,
      mobileSlot: "title",
      summary: {
        variant: "label",
        label: t("v2.procurement.columns.summaryTotal", "Tổng cộng:"),
      },
      cell: (row) => (
        <V2TableText
          text={row.requestNo}
          enableCopy
          onTextClick={openDetail ? () => openDetail(row.id) : undefined}
          onDetailClick={openDetail ? () => openDetail(row.id) : undefined}
        />
      ),
    },
    {
      key: "requestDate",
      ...headerFilter.date(
        t("v2.procurement.columns.requestDate", "Ngày đề nghị"),
      ),
      size: 190,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "subtitle",
      cell: (row) => <ProcurementRequestDateCell row={row} t={t} />,
    },
    {
      key: "title",
      ...headerFilter(t("v2.procurement.columns.title", "Nội dung")),
      size: 220,
      mobileSlot: "meta",
      cell: (row) => row.title ?? "—",
    },
    {
      key: "content",
      label: t("v2.procurement.columns.content", "Nội dung kèm"),
      size: 220,
      mobileSlot: "meta",
      cell: (row) => (
        <ProcurementRequestContentCell
          row={row}
          t={t}
          attachments={attachments}
        />
      ),
    },
    {
      key: "branchName",
      // Chỉ hiện ở chế độ "Tất cả cột"
      defaultHidden: true,
      ...headerFilter(t("v2.procurement.columns.branch", "Chi nhánh")),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => row.branchName ?? "—",
    },
    {
      key: "estimatedTotal",
      // Chỉ hiện ở chế độ "Tất cả cột"
      defaultHidden: true,
      mobileSlot: "hidden",
      ...headerFilter.amount(
        t("v2.procurement.columns.estimatedTotal", "Tổng dự kiến"),
      ),
      size: 140,
      align: TableColumnAlign.RIGHT,
      summary: {
        variant: "amount",
        metricTitle: t("v2.procurement.columns.estimatedTotal", "Tổng dự kiến"),
      },
      cell: (row) => formatMoney(row.estimatedTotal),
    },
    {
      key: "status",
      ...headerFilter.select(
        t("v2.procurement.columns.status", "Trạng thái"),
        getRequestStatusOptions(t),
      ),
      size: 140,
      align: TableColumnAlign.CENTER,
      mobileSlot: "badge",
      cell: (row) => <ProcurementStatusBadge value={row.status} t={t} />,
    },
    {
      key: "approvedAt",
      ...headerFilter.date(
        t("v2.procurement.columns.approvedAt", "Ngày duyệt"),
      ),
      size: 170,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      cell: (row) => formatVnDateTime(row.approval?.approve?.at),
    },
    {
      key: "orderingStatus",
      ...headerFilter.select(
        t("v2.procurement.columns.ordering", "Tiến độ đặt"),
        getOrderingStatusOptions(t),
      ),
      size: 140,
      align: TableColumnAlign.CENTER,
      mobileSlot: "badge",
      cell: (row) => (
        <ProcurementStatusBadge value={row.orderingStatus} t={t} />
      ),
    },
    {
      key: "relatedOrders",
      ...headerFilter(
        t("v2.procurement.columns.linkedOrders", "Đơn mua liên quan"),
      ),
      size: 200,
      mobileSlot: "meta",
      cell: (row) => (
        <ProcurementLinkedDocCell
          docs={(row.relatedOrders ?? []).map((o) => ({
            id: o.id,
            label: o.orderNo,
          }))}
          t={t}
          onOpen={openLinked}
        />
      ),
    },
    {
      key: "createdBy",
      // Chỉ hiện ở chế độ "Tất cả cột"
      defaultHidden: true,
      ...headerFilter(t("v2.procurement.columns.createdBy", "Người tạo")),
      size: 140,
      mobileSlot: "meta",
      cell: (row) => (
        <V2Text
          as="span"
          variant="body-sm"
          color={row.createdByEmail ? "default" : "muted"}
          className="truncate block"
        >
          {row.createdByEmail ?? "—"}
        </V2Text>
      ),
    },
    {
      key: "approver",
      // Chỉ hiện ở chế độ "Tất cả cột"
      defaultHidden: true,
      ...headerFilter(t("v2.procurement.columns.approver", "Người duyệt")),
      size: 160,
      mobileSlot: "meta",
      cell: (row) => (
        <V2Text
          as="span"
          variant="body-sm"
          color={row.approval?.approverEmail ? "default" : "muted"}
          className="truncate block"
        >
          {row.approval?.approverEmail ?? "—"}
        </V2Text>
      ),
    },
  ];
}
