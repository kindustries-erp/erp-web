import * as React from "react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../netoff.locale";
import type { NetoffCandidateListProps } from "./NetoffCandidateList.type";

/** Chứng từ còn phải cấn: gợi ý sẵn, hoặc tìm theo từ khóa. */
export const NetoffCandidateList: React.FC<NetoffCandidateListProps> = ({
  candidates,
  loading,
  selectedIds,
  search,
  onSearchChange,
  onAdd,
}) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.netoff.${key}`, v);
  const open = candidates.filter((c) => !selectedIds.includes(c.targetId));

  return (
    <div className="flex flex-col gap-2">
      <V2SearchInput
        className="sm:w-full sm:focus-within:w-full lg:w-full"
        inputClassName="h-11 text-[16px] sm:h-9 sm:text-sm"
        value={search}
        placeholder={k("search")}
        debounceMs={0}
        onChange={onSearchChange}
      />
      <V2Text as="p" color="muted" className="text-xs sm:hidden">
        {k("searchFields", { fields: k("search") })}
      </V2Text>
      {loading || !open.length ? (
        <V2Text as="p" color="muted">
          {k(loading ? "loading" : "candidatesEmpty")}
        </V2Text>
      ) : (
        <ul className="flex max-h-72 flex-col divide-y divide-border overflow-y-auto">
          {open.map((c) => (
            <li
              key={c.targetId}
              className="flex items-start justify-between gap-2 py-2"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <V2Text as="span" weight="medium">
                  {c.code}
                </V2Text>
                <V2Text as="span" color="muted" truncate>
                  {[c.issueDate, c.partnerName].filter(Boolean).join(" · ")}
                </V2Text>
                <V2Text as="span">
                  {k("invoiceAmount", { amount: formatAmount(c.remaining) })}
                </V2Text>
                {!!c.reasons.length && (
                  <div className="flex flex-wrap gap-1">
                    {c.reasons.map((reason) => (
                      <V2Badge key={reason} size="xs" variant="secondary">
                        {k(`reasons.${reason}`)}
                      </V2Badge>
                    ))}
                  </div>
                )}
              </div>
              <V2Button
                variant="outline"
                size="sm"
                className="min-h-11 shrink-0 sm:min-h-0"
                aria-label={`${k("add")} ${c.code}`}
                onClick={() => onAdd(c)}
              >
                {k("add")}
              </V2Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
NetoffCandidateList.displayName = "NetoffCandidateList";
