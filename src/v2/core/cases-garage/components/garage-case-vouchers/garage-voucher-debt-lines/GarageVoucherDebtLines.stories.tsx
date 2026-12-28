import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseVouchers.locale";
import {
  debtPickKey,
  sumDebtPicks,
  type GarageVoucherDebtLine,
  type GarageVoucherDebtPick,
} from "../garageVoucherDebtLine.rule";
import {
  payableLines,
  receivableLines,
} from "../mocks/garageVoucherDebtLines.fixture";
import type { GarageVoucherCaseOther } from "../garageVoucherCaseSplit.rule";
import { GarageVoucherCaseDebtCard } from "./GarageVoucherCaseDebtCard";
import { GarageVoucherOtherAmount } from "./GarageVoucherOtherAmount";

function Demo({
  voucherType,
  lines,
}: {
  voucherType: "RECEIPT" | "PAYMENT";
  lines: GarageVoucherDebtLine[];
}) {
  const [picks, setPicks] = useState<GarageVoucherDebtPick[]>([]);
  const [other, setOther] = useState<number | null>(null);
  const [caseOther, setCaseOther] = useState<GarageVoucherCaseOther>();
  const [note, setNote] = useState("");
  const debts = sumDebtPicks(picks);
  const allocated = debts + (caseOther?.amount ?? 0);
  const same = (line: GarageVoucherDebtLine) => (p: GarageVoucherDebtPick) =>
    debtPickKey(p) === debtPickKey(line);
  return (
    <div className="flex flex-col gap-2">
      <GarageVoucherCaseDebtCard
        item={{ key: "1", caseId: "c1", amount: debts, other: caseOther }}
        index={0}
        casePicker={<div className="text-sm">SC-202612-001</div>}
        voucherType={voucherType}
        lines={lines}
        picks={picks}
        allPicks={picks}
        onToggle={(line) =>
          setPicks((cur) =>
            cur.some(same(line))
              ? cur.filter((p) => !same(line)(p))
              : [
                  ...cur,
                  {
                    partyType: line.partyType,
                    partyKey: line.partyKey,
                    amount: line.balance,
                  },
                ],
          )
        }
        onAmountChange={(line, amount) =>
          setPicks((cur) =>
            cur.map((p) => (same(line)(p) ? { ...p, amount } : p)),
          )
        }
        onManualAmountChange={() => undefined}
        onRemove={() => setPicks([])}
        onOtherToggle={() =>
          setCaseOther((cur) => (cur ? undefined : { amount: null, note: "" }))
        }
        onOtherChange={setCaseOther}
      />
      <GarageVoucherOtherAmount
        total={allocated + (other ?? 0)}
        allocated={allocated}
        other={other ?? 0}
        caseOther={caseOther?.amount ?? 0}
        note={note}
        onOtherChange={setOther}
        onNoteChange={setNote}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageVoucherDebtLines",
  component: Demo,
};
export default meta;
type Story = StoryObj<typeof Demo>;

export const Receipt: Story = {
  args: { voucherType: "RECEIPT", lines: receivableLines },
};
export const Payment: Story = {
  args: { voucherType: "PAYMENT", lines: payableLines },
};
export const NoDebtYet: Story = { args: { voucherType: "RECEIPT", lines: [] } };
