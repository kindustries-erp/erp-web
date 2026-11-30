import {
  GarageCaseAttributes,
  GarageCaseConfigForm,
  GarageCaseNotesField,
  GarageCaseGeneralInfo,
  GarageCasePerformance,
  GarageCaseWarningsSection,
  type GarageCaseDetail,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import { useCaseConfigOptionsQuery } from "../../api/queries/useCaseConfigOptionsQuery";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";

export interface GarageCaseSidePanelProps {
  record: GarageCaseDetail;
  performance: GarageCasePerformanceProps;
  /** Chế độ Tài chính chỉ giữ thông tin chung và hiệu quả kinh doanh, bỏ thuộc tính. */
  financialsOnly?: boolean;
  /** Có giá trị khi đang sửa cấu hình. */
  form?: GarageCaseConfigFormState;
}

function ConnectedAttributes({
  record,
  form,
}: {
  record: GarageCaseDetail;
  form?: GarageCaseConfigFormState;
}) {
  const options = useCaseConfigOptionsQuery();
  if (form && options.data) {
    return (
      <GarageCaseConfigForm
        record={record}
        options={options.data}
        baseline={form.baseline}
        draft={form.draft}
        onChange={form.onChange}
        disabled={form.saving}
      />
    );
  }
  return (
    <GarageCaseAttributes
      record={record}
      options={options.data}
      loading={options.isPending}
      failed={Boolean(options.error)}
    />
  );
}

/** Cột phải của drawer phiếu dịch vụ. */
export function GarageCaseSidePanel({
  record,
  performance,
  financialsOnly,
  form,
}: GarageCaseSidePanelProps) {
  return (
    <>
      <GarageCaseWarningsSection codes={record.dataWarnings} />
      <GarageCaseGeneralInfo
        record={record}
        notesField={
          form ? (
            <GarageCaseNotesField
              value={form.draft.internalNotes}
              disabled={form.saving}
              onChange={(internalNotes) =>
                form.onChange({ ...form.draft, internalNotes })
              }
            />
          ) : undefined
        }
      />
      {!financialsOnly && <ConnectedAttributes record={record} form={form} />}
      <GarageCasePerformance {...performance} />
    </>
  );
}
