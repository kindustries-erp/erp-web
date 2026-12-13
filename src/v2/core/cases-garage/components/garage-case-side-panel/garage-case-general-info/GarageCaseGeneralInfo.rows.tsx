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
import { buildGarageCaseGeneralMilestoneRows } from "./GarageCaseGeneralInfo.dates";

type Translate = (key: string, fallback: string) => string;

const K = "v2.garageCaseSidePanel.general.";
const EMPTY = "—";

/** Các field đã hiển thị trong Thông tin chung: ẩn khỏi section Thông tin xe trên drawer chi tiết để không trùng. */
export const GARAGE_CASE_GENERAL_HEADER_KEYS: ReadonlySet<GarageCaseHeaderKey> =
  new Set([
    "advisorName",
    "issuedAt",
    "receivedAt",
    "startedAt",
    "expectedCompletionAt",
    "completedAt",
    "deliveredAt",
    "diagnosis",
  ]);

export interface GarageCaseGeneralHeaderEdit {
  origin: GarageCaseListItem["origin"];
  draft: GarageCaseHeaderDraft;
  errors?: readonly GarageCaseHeaderKey[];
  onChange: (draft: GarageCaseHeaderDraft) => void;
}

const FIELD_BY_KEY = new Map(GARAGE_CASE_HEADER_FIELDS.map((f) => [f.key, f]));

/** Giá trị kèm mã phụ (hoặc nhãn tài khoản KGara). */
function ValueWithCode({ value, code }: { value: string; code: string }) {
  return (
    <V2Stack className="flex-row flex-wrap items-center justify-end gap-1.5">
      <V2Text as="span" variant="body-sm" weight="medium">
        {value}
      </V2Text>
      <V2Text as="span" variant="caption" color="muted" className="font-mono">
        {code}
      </V2Text>
    </V2Stack>
  );
}

const withCode = (value: string | null, code: string | null) => {
  if (!value) return EMPTY;
  return code ? <ValueWithCode value={value} code={code} /> : value;
};

export function buildGarageCaseGeneralRows(
  t: Translate,
  record: GarageCaseListItem,
  statusSlot?: React.ReactNode,
  compact = false,
  headerEdit?: GarageCaseGeneralHeaderEdit,
  hideCustomer = false,
  hideVehicle = false,
): DrawerRowConfig[] {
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
        onChange={(next) =>
          headerEdit.onChange({ ...headerEdit.draft, [key]: next })
        }
      />
    );
  };
  const source = record.customerSourceName || record.customerSourceCode;
  const statusRow = row(
    "status",
    "Trạng thái",
    statusSlot ?? record.statusName,
  );
  const caseCodeRow = row("caseCode", "Số chứng từ", record.caseCode, {
    copyable: true,
  });
  const sourceRow = row(
    "source",
    "Nguồn gốc xe (KGara)",
    withCode(
      source,
      record.customerSourceName ? record.customerSourceCode : null,
    ),
    { multiline: true, hidden: !source },
  );
  const notesRow = row("internalNotes", "Ghi chú ERP", record.internalNotes, {
    multiline: 3,
  });

  if (compact) {
    return [
      statusRow,
      caseCodeRow,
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
    statusRow,
    caseCodeRow,
    row(
      "advisorName",
      "Cố vấn dịch vụ",
      editInput("advisorName", "Cố vấn dịch vụ") ?? record.advisorName,
    ),
    row(
      "plate",
      "Biển số xe",
      editInput("licensePlate", "Biển số xe") ?? record.licensePlate,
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
        return {
          key: item.key,
          label: t(item.localeKey, item.defaultLabel),
          value: editor ?? withCode(item.value, item.code),
          multiline: true as const,
        };
      }),
    row(
      "issuedAt",
      "Ngày phát sinh",
      editInput("issuedAt", "Ngày báo giá") ??
        formatDocumentDate(record.issuedAt),
    ),
    ...buildGarageCaseGeneralMilestoneRows(
      record,
      hideVehicle,
      Boolean(headerEdit),
      row,
      editInput,
    ),
    row(
      "customer",
      "Khách hàng",
      editInput("customerName", "Khách hàng") ?? (
        <V2Stack className="flex-row flex-wrap items-center justify-end gap-1.5">
          <V2Text as="span" variant="body-sm" weight="medium">
            {record.customerName || EMPTY}
          </V2Text>
          <V2Badge variant="outline" size="xs">
            {record.accountKey}
          </V2Badge>
        </V2Stack>
      ),
      { multiline: 3, hidden: hideCustomer },
    ),
    row(
      "voucherCustomer",
      "Tên trên phiếu",
      editInput("voucherCustomerName", "Tên in trên phiếu") ??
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
