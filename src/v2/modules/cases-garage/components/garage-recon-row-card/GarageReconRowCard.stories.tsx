import type { Meta, StoryObj } from "@storybook/react";
import { scopedReconciliationText } from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { computeGarageRecon } from "../../domain/garageReconWebCalc.rule";
import { GARAGE_RECON_WEB_SCOPE } from "../../hooks/useGarageReconReview";
import { garageReconWebFixture as view } from "../../testing/garageReconWeb.fixture";
import { GarageReconRowCard } from "./GarageReconRowCard";

const work = computeGarageRecon(view, []).work!;

const Demo = () => {
  const { t } = useV2Translation();
  return (
    <div className="w-[620px] rounded-xl border border-border p-3">
      <GarageReconRowCard
        record={work[0]}
        caseRows={work.filter(
          (r) => r.cells.caseCode === work[0].cells.caseCode,
        )}
        k={scopedReconciliationText(t, GARAGE_RECON_WEB_SCOPE)}
      />
    </div>
  );
};

const meta: Meta<typeof Demo> = {
  title: "V2/CasesGarage/GarageReconRowCard",
  component: Demo,
};
export default meta;
export const Default: StoryObj<typeof Demo> = {};
