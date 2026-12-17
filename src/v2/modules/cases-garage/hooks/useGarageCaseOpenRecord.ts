import * as React from "react";
import { useV2RecordRef } from "@/v2/shared/hooks/useV2RecordRef";
import { casesApi } from "../api/casesApi";
import { useCaseDetailQuery } from "../api/queries/useCaseDetailQueries";

/** Id phiếu đang mở. URL hiện số phiếu (`?open=<số>`); link dùng id vẫn mở và được đổi sang số. */
export function useGarageCaseOpenRecord(): string | null {
  const { ref, id, showCode } = useV2RecordRef({
    resource: "case-garage",
    fetchByCode: (code) => casesApi.detailByCode(code),
  });
  // `open=new` là form tạo phiếu, không phải số phiếu.
  const openId = ref === "new" ? null : id;
  const record = useCaseDetailQuery(openId ?? "").data;
  React.useEffect(() => {
    if (record?.caseCode) showCode(record.id, record.caseCode);
  }, [record, ref, showCode]);
  return openId;
}
