import { garageCaseEinvoiceRoles } from "@/v2/core/cases-garage";
import { useCaseEinvoiceDraftsQuery } from "../../api/queries/useCaseEinvoiceDrafts";

/** Phiếu có hai bên thì hộp đủ rộng để hai thẻ nằm cạnh nhau, không phải cuộn. */
export const useEinvoiceModalSize = (caseId?: string): "lg" | "2xl" => {
  const { data } = useCaseEinvoiceDraftsQuery(caseId ?? "");
  return garageCaseEinvoiceRoles(data).length > 1 ? "2xl" : "lg";
};
