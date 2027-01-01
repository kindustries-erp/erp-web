import "./debtsGarage.locale";

export * from "./pages/garage-debts-list";
export { GARAGE_DEBTS_SHARED_PARAMS } from "./pages/garage-debts-list/garageDebtsList.config";
export { debtDiagnosisApi } from "./api/debtDiagnosisApi";
export { voucherDrawerStateFromBankLine } from "./pages/garage-debts-list/diagnosisReceiptDrawer.helper";
export { debtsStatsKey, useDebtsStatsQuery } from "./api/garageDebtsStats";
export { debtsGarageKeys } from "./api/queries/debtsGarageKeys";
