import type {
  GarageCaseAnswerCase,
  GarageCaseAnswerChoice,
} from "./garageCaseQuestion.type";

export const answerCase = (
  over: Partial<GarageCaseAnswerCase> = {},
): GarageCaseAnswerCase => ({
  caseId: "c1",
  caseCode: "GR-PDV2612-0065",
  status: "QUOTED",
  statusName: "Báo giá",
  licensePlate: "51K12345",
  vehicleName: "KIA K3",
  customerName: "Khách mẫu A",
  insurerName: null,
  receivedAt: "2026-12-18",
  completedAt: null,
  totalAmount: 12_500_000,
  customerAmount: 12_500_000,
  insurerAmount: null,
  paidAmount: 2_000_000,
  outstandingAmount: null,
  ...over,
});

export const answerChoice = (
  over: Partial<GarageCaseAnswerChoice> = {},
): GarageCaseAnswerChoice => ({
  caseId: "c1",
  caseCode: "GR-PDV2612-0065",
  statusName: "Báo giá",
  licensePlate: "51K12345",
  customerName: "Khách mẫu A",
  day: "2026-12-18",
  matchedBy: ["TOTAL"],
  voucherCodes: [],
  ...over,
});
