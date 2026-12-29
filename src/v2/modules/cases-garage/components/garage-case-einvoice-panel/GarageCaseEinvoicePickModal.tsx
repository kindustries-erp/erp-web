import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { casesApi } from "../../api/casesApi";
import "../../garageCaseEinvoice.locale";
import { GarageCaseEinvoicePanel } from "./GarageCaseEinvoicePanel";
import { useEinvoiceModalSize } from "./useEinvoiceModalSize";

const PAGE_SIZE = 20;
/** Trạng thái nào cũng xuất hóa đơn được, trừ phiếu đã hủy. */
const NOT_CANCELLED = JSON.stringify({
  status: ["INTAKE", "QUOTED", "IN_PROGRESS", "COMPLETED"],
});

/** Chọn phiếu dịch vụ rồi tạo hóa đơn nháp cho phiếu đó, mở từ màn hình khác. */
export function GarageCaseEinvoicePickModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseEinvoice.${key}`);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<{ id: string; label: string }>();
  const size = useEinvoiceModalSize(picked?.id);
  const query = useQuery({
    queryKey: ["cases-garage", "einvoice-pick", search],
    queryFn: () =>
      casesApi.list({
        search,
        page: 1,
        pageSize: PAGE_SIZE,
        column_filters: NOT_CANCELLED,
      }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const options = (query.data?.items ?? []).map((c) => ({
    value: c.id,
    label: c.caseCode,
    description: [c.licensePlate, c.customerName].filter(Boolean).join(" · "),
    detail: c.wantsInvoice === false ? tr("pickNoInvoice") : undefined,
  }));

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={tr("modalTitle")}
      size={size}
      footer={
        <V2Button type="button" variant="outline" onClick={onClose}>
          {tr("close")}
        </V2Button>
      }
    >
      <V2Stack gap="md" data-testid="einvoice-case-picker">
        <V2Combobox
          aria-label={tr("pickCase")}
          placeholder={tr("pickCase")}
          searchPlaceholder={tr("pickSearch")}
          options={options}
          value={picked?.id ?? null}
          fallbackLabel={picked?.label}
          clientFilter={false}
          loading={query.isFetching}
          onSearchChange={setSearch}
          onValueChange={(id) => {
            const option = options.find((o) => o.value === id);
            setPicked(option && { id: option.value, label: option.label });
          }}
        />
        {query.isError && (
          <V2Text variant="caption" color="destructive" role="alert">
            {tr("pickFailed")}
          </V2Text>
        )}
        {picked && (
          <GarageCaseEinvoicePanel
            key={picked.id}
            caseId={picked.id}
            hideTitle
          />
        )}
      </V2Stack>
    </V2Modal>
  );
}
