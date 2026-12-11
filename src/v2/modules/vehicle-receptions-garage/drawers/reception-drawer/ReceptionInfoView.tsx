import * as React from "react";
import {
  ReceptionStatusBadge,
  formatFuelLevel,
  type ReceptionDetail,
  type ReceptionFormValue,
} from "@/v2/core/vehicle-receptions";
import {
  V2Button,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import { useOpenGarageCase } from "../../hooks/useOpenGarageCase";

/** Ngày giờ theo múi giờ người dùng (dd/MM/yyyy HH:mm), rỗng thì "—". */
export const formatReceptionDateTime = (iso: string | null | undefined) => {
  const parts = formatDateTimeParts(iso);
  if (!parts) return "—";
  return parts.time ? `${parts.date} ${parts.time}` : parts.date;
};

const or = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? "—" : v;

const useLabels = () => {
  const { t } = useV2Translation();
  return {
    t,
    f: (key: string) => t(`v2.vehicleReceptions.fields.${key}`),
    s: (key: string) => t(`v2.receptionsGarage.drawer.${key}`),
  };
};

/** Khối Thông tin chung: luôn chỉ đọc (cả xem và sửa). */
export const ReceptionGeneralSection: React.FC<{ detail: ReceptionDetail }> = ({
  detail,
}) => {
  const { f, s } = useLabels();
  const openCase = useOpenGarageCase();
  const rows: DrawerRowConfig[] = [
    {
      key: "status",
      label: f("status"),
      value: <ReceptionStatusBadge status={detail.status} />,
    },
    {
      key: "caseCode",
      label: f("caseCode"),
      value:
        detail.caseId && detail.caseCode ? (
          <V2Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => openCase(detail.caseId as string)}
          >
            {detail.caseCode}
          </V2Button>
        ) : (
          or(detail.caseCode)
        ),
    },
    {
      key: "customerCode",
      label: f("customerCode"),
      value: or(detail.customerCode),
      copyable: !!detail.customerCode,
    },
    {
      key: "receivedAt",
      label: f("receivedAt"),
      value: formatReceptionDateTime(detail.receivedAt),
    },
    {
      key: "deliveredAt",
      label: f("deliveredAt"),
      value: formatReceptionDateTime(detail.deliveredAt),
    },
    {
      key: "cancelledReason",
      label: s("cancelledReason"),
      value: detail.cancelledReason,
      multiline: true,
      hidden: !detail.cancelledReason,
    },
  ];
  return (
    <DrawerSection title={s("sectionGeneral")}>
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
};
ReceptionGeneralSection.displayName = "ReceptionGeneralSection";

/** Chế độ xem thông tin phiếu: xe, khách hàng, yêu cầu (danh sách dọc). */
export const ReceptionInfoView: React.FC<{
  detail: ReceptionDetail;
  form: ReceptionFormValue;
}> = ({ detail, form }) => {
  const { t, f, s } = useLabels();
  const vehicle: DrawerRowConfig[] = [
    {
      key: "customerName",
      label: f("customerName"),
      value: or(form.customerName),
    },
    {
      key: "customerPhone",
      label: f("customerPhone"),
      value: or(formatV2Phone(detail.customerPhone)),
      copyable: !!detail.customerPhone,
    },
    {
      key: "licensePlate",
      label: f("licensePlate"),
      value: or(form.licensePlate),
      copyable: !!form.licensePlate,
    },
    {
      key: "bodyType",
      label: f("bodyType"),
      value: t(`v2.vehicleReceptions.bodyType.${form.bodyType}`),
    },
    {
      key: "brand",
      label: f("vehicleBrandName"),
      value: or(form.vehicleBrandName),
    },
    {
      key: "model",
      label: f("vehicleModelName"),
      value: or(form.vehicleModelName),
    },
    {
      key: "odometerKm",
      label: f("odometerKm"),
      value:
        form.odometerKm == null ? "—" : form.odometerKm.toLocaleString("vi-VN"),
    },
    {
      key: "fuelLevel",
      label: f("fuelLevel"),
      value: formatFuelLevel(form.fuelLevel),
    },
  ];
  const request: DrawerRowConfig[] = [
    {
      key: "customerRequest",
      label: f("customerRequest"),
      value: or(form.customerRequest),
      multiline: true,
    },
    {
      key: "advisorNotes",
      label: f("advisorNotes"),
      value: or(form.advisorNotes),
      multiline: true,
    },
    {
      key: "testDriveConsent",
      label: f("testDriveConsent"),
      value: t(`v2.vehicleReceptions.${form.testDriveConsent ? "yes" : "no"}`),
    },
  ];
  return (
    <div className="flex flex-col gap-3" data-testid="reception-info">
      <ReceptionGeneralSection detail={detail} />
      <DrawerSection title={s("sectionVehicleCustomer")}>
        <V2DrawerRowList rows={vehicle} />
      </DrawerSection>
      <DrawerSection title={s("sectionRequest")}>
        <V2DrawerRowList rows={request} />
      </DrawerSection>
    </div>
  );
};
ReceptionInfoView.displayName = "ReceptionInfoView";
