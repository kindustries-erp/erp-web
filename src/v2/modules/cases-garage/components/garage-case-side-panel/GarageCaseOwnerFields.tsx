import {
  GarageCaseEntryOwnerFields,
  type GarageCaseEntryOwnerFieldsProps,
} from "@/v2/core/cases-garage";
import { useCaseConfigOptionsQuery } from "../../api/queries/useCaseConfigOptionsQuery";
import { GarageCaseAdvisorSelect } from "../garage-case-advisor-select";

/** Phân loại và Cố vấn dịch vụ ở cột Thông tin báo giá, kèm danh mục phân loại và danh sách nhân viên. */
export function GarageCaseOwnerFields(
  props: Omit<GarageCaseEntryOwnerFieldsProps, "categories" | "advisorSelect">,
) {
  const options = useCaseConfigOptionsQuery();
  return (
    <GarageCaseEntryOwnerFields
      {...props}
      categories={options.data?.categories}
      advisorSelect={GarageCaseAdvisorSelect}
    />
  );
}
