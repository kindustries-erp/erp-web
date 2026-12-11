import { ClipboardList } from "lucide-react";
import { V2ErpResource } from "@/v2/shared/types";
import {
  availableProcurementActions,
  buildProcurementRequestColumns,
  createProcurementApi,
  PROCUREMENT_REQUEST_FROM,
} from "@/v2/core/procurement";
import type {
  ProcurementListConfig,
  ProcurementPageDisplay,
  ProcurementRequestRow,
} from "@/v2/core/procurement";
import { ProcurementRequestDrawer } from "@/v2/core/procurement";
import { garageProcurementRequestAttachments } from "./api/garageProcurementRequestFilesApi";

/** Đề nghị mua hàng garage (lõi procurement-requests, API v2). */
export const garageProcurementRequestsApi =
  createProcurementApi<ProcurementRequestRow>(
    "/api/v2/procurement-requests-garage",
    {
      supportsDelete: true,
      supportsPurge: true,
      supportsClone: true,
      supportsLinkOverride: true,
      saveAndAct: "save-and-submit",
    },
  );

export const garageProcurementRequestsConfig: ProcurementListConfig<ProcurementRequestRow> =
  {
    api: garageProcurementRequestsApi,
    queryKey: "v2-garage-procurement-requests",
    approvalConfigPath: "/api/v2/approval-config/garage-procurement-requests",
    attachments: garageProcurementRequestAttachments,
    permissionCollection: V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
    miniViewDocType: "procurement_request",
    // PR nháp gửi duyệt qua "Tạo mới / Cập nhật" trong drawer, không còn "Gửi duyệt" riêng ở menu dòng
    availableActions: (row) =>
      availableProcurementActions(PROCUREMENT_REQUEST_FROM, row.status).filter(
        (action) => action !== "submit",
      ),
    isEditable: (row) => row.status === "DRAFT",
    cloneable: true,
    rowLabel: (row) => row.requestNo,
    poHref: "/garage-procurement?tab=orders",
    canOrderFromRequest: (row) =>
      row.status === "APPROVED" && row.orderingStatus !== "FULL",
    orderFromRequestBlockedKey: (row) => {
      if (row.status !== "APPROVED") return "notApproved";
      if (row.orderingStatus === "FULL") return "fullyOrdered";
      return null;
    },
  };

/** Cột theo view: "overview" ẩn cột phụ, "all" hiện đủ cột. Giữ hằng số để không đổi identity. */
const ALL_COLUMNS = {
  requestNo: true,
  requestDate: true,
  title: true,
  content: true,
  branchName: true,
  estimatedTotal: true,
  status: true,
  approvedAt: true,
  orderingStatus: true,
  relatedOrders: true,
  createdBy: true,
  approver: true,
};
const REQUEST_VIEW_VISIBILITY = {
  overview: {
    ...ALL_COLUMNS,
    branchName: false,
    estimatedTotal: false,
    createdBy: false,
    approver: false,
  },
  all: ALL_COLUMNS,
};

export const garageProcurementRequestsDisplay: ProcurementPageDisplay<ProcurementRequestRow> =
  {
    tableId: "procurement-requests-garage-table",
    viewVisibility: REQUEST_VIEW_VISIBILITY,
    titleKey: "v2.garageProcurementRequests.title",
    descriptionKey: "v2.garageProcurementRequests.description",
    icon: <ClipboardList className="h-4 w-4" />,
    buildColumns: (t, openDetail, openLinked) =>
      buildProcurementRequestColumns(
        t,
        openDetail,
        openLinked,
        garageProcurementRequestAttachments,
      ),
    renderDrawer: (props) => (
      <ProcurementRequestDrawer
        {...props}
        branchOptional
        submitFromDrawer
        linesOptional
        headerRequired
        hideBranch
        attachments={garageProcurementRequestAttachments}
        attachmentsRequired
      />
    ),
  };
