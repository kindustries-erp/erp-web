/** 3 loại hoa hồng nằm trong tổng chi phí vụ việc, lấy từ số API đã tính (`kgaraCommissions`). */
export function buildCaseCommissionRows(caseData: any, grossProfit?: any) {
  const commissions =
    grossProfit?.kgaraCommissions ?? caseData?.kgaraCommissions;
  return [
    {
      key: "cases.drawer.commissionSurveyor",
      fallback: "↳ Hoa hồng Giám định viên",
      amount: Number(commissions?.assessor) || 0,
    },
    {
      key: "cases.drawer.commissionBroker",
      fallback: "↳ Hoa hồng Môi giới",
      amount: Number(commissions?.broker) || 0,
    },
    {
      key: "cases.drawer.commissionGeneral",
      fallback: "↳ Hoa hồng chung",
      amount: Number(commissions?.general) || 0,
    },
  ].filter((row) => row.amount > 0);
}
