import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { computeGarageRecon } from "../../domain/garageReconWebCalc.rule";
import { garageReconWebFixture as view } from "../../testing/garageReconWeb.fixture";
import { GarageReconRowCard } from "./GarageReconRowCard";

it("hiện phiếu, khoản, chứng từ và tổng cả phiếu", () => {
  const work = computeGarageRecon(view, []).work!;
  const record = work[0];
  const { caseCode, voucherCode, party } = record.cells;
  const caseRows = work.filter((r) => r.cells.caseCode === caseCode);
  render(
    <GarageReconRowCard
      record={record}
      caseRows={caseRows}
      k={(key, vars) =>
        vars ? `${key} ${Object.values(vars).join(" ")}` : key
      }
    />,
  );
  expect(screen.getByText(String(caseCode))).toBeInTheDocument();
  expect(screen.getByText(String(party))).toBeInTheDocument();
  expect(screen.getByText(String(voucherCode))).toBeInTheDocument();
  const net = caseRows.reduce(
    (sum, r) =>
      sum +
      Number(r.cells.amount ?? 0) *
        (String(r.cells.category).startsWith("Thu") ? 1 : -1),
    0,
  );
  expect(
    screen.getByText(
      new RegExp(`^page.card.total .*${net.toLocaleString("vi-VN")}$`),
    ),
  ).toBeInTheDocument();
});
