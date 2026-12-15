import type * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import type { GarageCaseListItem } from "../../../cases";
import { buildVehicleInfoRows } from "../../../vehicle";
import {
  GARAGE_CASE_HEADER_FIELDS,
  isGarageCaseHeaderLocked,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../../garage-case-entry/garageCaseEntryHeader.helper";
import { GarageCaseEntryHeaderInput } from "../../garage-case-entry/garage-case-entry-header/GarageCaseEntryHeaderInput";
import { formatDocumentDate } from "../../garage-case-financials";
import {
  buildGarageCaseGeneralMilestoneRows,
  withCode,
  withEditLayout,
} from "./GarageCaseGeneralInfo.dates";

type Translate = (key: string, fallback: string) => string;

const K = "v2.garageCaseSidePanel.general.";
const EMPTY = "—";

export interface GarageCaseGeneralHeaderEdit {
  origin: GarageCaseListItem["origin"];
  draft: GarageCaseHeaderDraft;
  errors?: readonly GarageCaseHeaderKey[];
  onChange: (draft: GarageCaseHeaderDraft) => void;
}

const FIELD_BY_KEY = new Map(GARAGE_CASE_HEADER_FIELDS.map((f) => [f.key, f]));

export function buildGarageCaseGeneralRows(
  t: Translate,
  record: GarageCaseListItem,
  statusSlot?: React.ReactNode,
  compact = false,
  headerEdit?: GarageCaseGeneralHeaderEdit,
  hideCustomer = false,
  hideVehicle = false,
  editing = false,
  notesField?: React.ReactNode,
  caseCodeField?: React.ReactNode,
): DrawerRowConfig[] {
  const isEditing = editing || Boolean(headerEdit);
  const row = (
    key: string,
    fallback: string,
    value: DrawerRowConfig["value"],
    extra: Partial<DrawerRowConfig> = {},
  ): DrawerRowConfig => ({
    key,
    label: t(`${K}${key}`, fallback),
    value: value || EMPTY,
    ...extra,
  });
  const editRow = (
    key: string,
    fallback: string,
    editKey: GarageCaseHeaderKey,
    editFallback: string,
    viewValue: DrawerRowConfig["value"],
    extra: Partial<DrawerRowConfig> = {},
  ) => {
    const editor = editInput(editKey, editFallback);
    return withEditLayout(
      row(key, fallback, editor ?? viewValue, extra),
      Boolean(editor),
    );
  };
  const editInput = (
    key: GarageCaseHeaderKey,
    fallbackLabel: string,
  ): React.ReactNode | undefined => {
    if (!headerEdit) return undefined;
    const field = FIELD_BY_KEY.get(key);
    if (!field) return undefined;
    return (
      <GarageCaseEntryHeaderInput
        field={field}
        label={t(`v2.garageCaseEntry.fields.${key}`, fallbackLabel)}
        value={headerEdit.draft[key]}
        error={Boolean(headerEdit.errors?.includes(key))}
        disabled={isGarageCaseHeaderLocked({ origin: headerEdit.origin }, key)}
        popoverAlign="end"
        onChange={(next) =>
          headerEdit.onChange({ ...headerEdit.draft, [key]: next })
        }
      />
    );
  };
  const source = record.customerSourceName || record.customerSourceCode;
  const statusRow = withEditLayout(
    row("status", "Trạng thái", statusSlot ?? record.statusName),
    isEditing,
  );
  const caseCodeRow = withEditLayout(
    row("caseCode", "Số chứng từ", caseCodeField ?? record.caseCode, {
      copyable: !caseCodeField,
    }),
    Boolean(caseCodeField),
  );
  const sourceRow = row(
    "source",
    "Nguồn gốc xe (KGara)",
    withCode(
      source,
      record.customerSourceName ? record.customerSourceCode : null,
    ),
    { multiline: true, hidden: !source },
  );
  const notesRow = withEditLayout(
    row("internalNotes", "Ghi chú", notesField ?? record.internalNotes, {
      multiline: 3,
    }),
    Boolean(notesField),
  );

  if (compact) {
    return [
      caseCodeRow,
      statusRow,
      row(
        "accountKey",
        "Tài khoản KGara",
        <V2Badge variant="outline" size="xs">
          {record.accountKey}
        </V2Badge>,
      ),
      sourceRow,
      notesRow,
    ];
  }

  const vehicle = buildVehicleInfoRows({
    soKhung: record.chassisNumber,
    hangXeCode: record.vehicleBrandCode,
    hangXeName: record.vehicleBrandName,
    dongXeCode: record.vehicleModelCode,
    dongXeName: record.vehicleModelName,
    namSanXuat: record.manufactureYear,
    doiTuongThanhToanCode: record.payerCode,
    doiTuongThanhToanName: record.payerName,
  });
  const VEHICLE_EDIT_KEY: Partial<Record<string, GarageCaseHeaderKey>> = {
    soKhung: "chassisNumber",
    hangXe: "vehicleBrandName",
    dongXe: "vehicleModelName",
    namSanXuat: "manufactureYear",
    doiTuongThanhToan: "payerName",
  };

  return [
    caseCodeRow,
    statusRow,
    editRow(
      "advisorName",
      "Cố vấn dịch vụ",
      "advisorName",
      "Cố vấn dịch vụ",
      record.advisorName,
    ),
    editRow(
      "plate",
      "Biển số xe",
      "licensePlate",
      "Biển số xe",
      record.licensePlate,
      { hidden: hideVehicle },
    ),
    ...vehicle
      .filter(
        (item) =>
          (!hideCustomer || item.key !== "doiTuongThanhToan") &&
          (!hideVehicle || item.key === "doiTuongThanhToan"),
      )
      .map((item) => {
        const editKey = VEHICLE_EDIT_KEY[item.key];
        const editor = editKey
          ? editInput(editKey, item.defaultLabel)
          : undefined;
        return withEditLayout(
          {
            key: item.key,
            label: t(item.localeKey, item.defaultLabel),
            value: editor ?? withCode(item.value, item.code),
            multiline: true as const,
          },
          Boolean(editor),
        );
      }),
    editRow(
      "issuedAt",
      "Ngày phát sinh",
      "issuedAt",
      "Ngày báo giá",
      formatDocumentDate(record.issuedAt),
    ),
    ...buildGarageCaseGeneralMilestoneRows(
      record,
      hideVehicle,
      Boolean(headerEdit),
      row,
      editInput,
    ).map((item) => withEditLayout(item, Boolean(headerEdit))),
    editRow(
      "customer",
      "Khách hàng",
      "customerName",
      "Khách hàng",
      <V2Stack className="flex-row flex-wrap items-center justify-end gap-1.5">
        <V2Text as="span" variant="body-sm" weight="medium">
          {record.customerName || EMPTY}
        </V2Text>
        <V2Badge variant="outline" size="xs">
          {record.accountKey}
        </V2Badge>
      </V2Stack>,
      { multiline: 3, hidden: hideCustomer },
    ),
    editRow(
      "voucherCustomer",
      "Tên trên phiếu",
      "voucherCustomerName",
      "Tên in trên phiếu",
      record.voucherCustomerName,
      {
        multiline: true,
        hidden:
          hideCustomer ||
          (!headerEdit &&
            (!record.voucherCustomerName ||
              record.voucherCustomerName === record.customerName)),
      },
    ),
    sourceRow,
    notesRow,
  ];
}
