import * as React from "react";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import { splitPrintSections } from "../../../domain/rules/receptionPrintLayout.rule";
import {
  ReceptionStage,
  type ReceptionDetail,
} from "../../../domain/types/vehicleReception.types";
import { ReceptionPrintCarDiagram } from "./ReceptionPrintCarDiagram";
import { ReceptionPrintCheckTable } from "./ReceptionPrintCheckTable";
import { ReceptionPrintChecks } from "./ReceptionPrintChecks";
import { ReceptionPrintInterior } from "./ReceptionPrintInterior";
import { ReceptionPrintSignatures } from "./ReceptionPrintSignatures";

export interface ReceptionPrintFormProps {
  detail: ReceptionDetail;
  stage: ReceptionStage;
  logoUrl?: string | null;
  companyName?: string | null;
}

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("vi-VN") : "";

/** Một trang A4 theo bố cục mẫu Excel, điền kết quả kiểm của lần nhận hoặc lần giao. */
export const ReceptionPrintForm: React.FC<ReceptionPrintFormProps> = ({
  detail: d,
  stage,
  logoUrl,
  companyName,
}) => {
  const { t } = useV2Translation();
  const p = (key: string) => t(`v2.vehicleReceptions.print.${key}`);
  const { slots, extra } = splitPrintSections(d.checks[stage]);
  const vehicle = [d.vehicleBrandName, d.vehicleModelName]
    .filter(Boolean)
    .join(" ");
  const field = (label: string, value: React.ReactNode) => (
    <span className="flex min-w-0 flex-1 gap-1">
      <b className="shrink-0">{label}:</b>
      <span className="flex-1 border-b border-dotted border-black">
        {value}
      </span>
    </span>
  );

  return (
    <div
      data-testid={`print-form-${stage}`}
      className="flex flex-col gap-1.5 break-after-page bg-white text-[9.5px] leading-snug text-black"
    >
      <header className="relative flex min-h-[14mm] items-center justify-center">
        <div className="text-center">
          <h1 className="text-[15px] font-bold">{p("title")}</h1>
          {stage === ReceptionStage.DELIVERY && (
            <div className="text-[10px] font-semibold italic">
              {p("deliveryStage")}
            </div>
          )}
        </div>
        <div className="absolute right-0 top-0 flex flex-col items-end text-[8px]">
          {logoUrl ? (
            <V2Image
              src={logoUrl}
              alt={companyName ?? ""}
              loading="eager"
              className="h-[11mm] w-auto object-contain"
            />
          ) : (
            <b>{companyName}</b>
          )}
          <span>
            {t("v2.vehicleReceptions.fields.receptionNo")}:{" "}
            <b>{d.receptionNo}</b>
          </span>
          {d.caseCode && (
            <span>
              {t("v2.vehicleReceptions.fields.caseCode")}: <b>{d.caseCode}</b>
            </span>
          )}
        </div>
      </header>
      <div className="flex flex-col gap-0.5 text-[10.5px]">
        <div className="flex gap-4">
          {field(p("customerName"), d.customerName)}
          {field(p("vehicle"), vehicle)}
        </div>
        <div className="flex gap-4">
          {field(p("phone"), formatV2Phone(d.customerPhone))}
          {field(p("plate"), d.licensePlate)}
          <span className="w-[32%]">
            {field(p("receivedDate"), fmtDate(d.receivedAt ?? d.createdAt))}
          </span>
        </div>
      </div>
      <div className="min-h-[13mm] border border-black p-1">
        <b>{p("request")}:</b> {d.customerRequest}
      </div>
      <div className="grid grid-cols-[65%_1fr] items-start gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="border border-black bg-neutral-200 px-1 font-bold">
            {slots.interior?.sectionName}
            <span className="float-right text-[8px] italic">{p("legend")}</span>
          </div>
          <ReceptionPrintInterior
            interior={slots.interior}
            warningLights={slots.warningLights}
            fuelLevel={d.fuelLevel}
            odometerKm={d.odometerKm}
          />
        </div>
        <ReceptionPrintCheckTable
          section={slots.belongings}
          otherLabel={p("otherBelongings")}
          otherLines={2}
        />
      </div>
      <div className="grid grid-cols-2 items-start gap-6">
        <ReceptionPrintCheckTable section={slots.exteriorLeft} />
        <ReceptionPrintCheckTable section={slots.exteriorRight} />
      </div>
      <ReceptionPrintCarDiagram title={p("body")} bodyType={d.bodyType} />
      <div className="grid grid-cols-2 items-start gap-6">
        <ReceptionPrintCheckTable section={slots.engineBay} />
        <div className="flex flex-col">
          <ReceptionPrintCheckTable section={slots.priority} />
          <ReceptionPrintCheckTable section={slots.otherInfo} />
        </div>
      </div>
      <ReceptionPrintChecks sections={extra} />
      <div className="min-h-[13mm] border border-black p-1">
        <b>{p("notes")}:</b> {d.advisorNotes}
      </div>
      <p className="whitespace-pre-line text-[8px] font-bold italic">
        {p("disclaimer")}
      </p>
      <ReceptionPrintSignatures
        receivedAt={d.receivedAt}
        deliveredAt={d.deliveredAt}
      />
    </div>
  );
};
ReceptionPrintForm.displayName = "ReceptionPrintForm";
