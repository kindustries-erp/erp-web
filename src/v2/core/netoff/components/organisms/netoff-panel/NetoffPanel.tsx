import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  NetoffPerspectiveContext,
  useNetoffText,
} from "../../../netoffText.hook";
import { NetoffAllocationList } from "../../molecules/netoff-allocation-list";
import { NetoffCandidateList } from "../../molecules/netoff-candidate-list";
import { NetoffDraftList } from "../../molecules/netoff-draft-list";
import { NetoffPartnerSummary } from "../../molecules/netoff-partner-summary";
import { NetoffSourceSummary } from "../../molecules/netoff-source-summary";
import type { NetoffPanelProps } from "./NetoffPanel.type";

/** Cấn trừ một dòng tiền: số dư, đã cấn, chọn chứng từ, nhập số và xác nhận. */
export const NetoffPanel: React.FC<NetoffPanelProps> = (props) => {
  const { source, items, canUpdate, busy, draft } = props;
  const perspective = props.perspective ?? "source";
  const k = useNetoffText(perspective);
  const open = canUpdate && !source.blockedReason && source.remaining > 0;

  return (
    <NetoffPerspectiveContext.Provider value={perspective}>
      <div className="flex flex-col gap-3">
        <NetoffSourceSummary source={source} />
        {props.partner && (
          <NetoffPartnerSummary
            overview={props.partner.overview}
            sourceRemaining={source.remaining}
            actionable={open}
            proposalCount={props.partner.proposal.length}
            debtLink={props.partner.debtLink}
            onDistribute={() => draft.fill(props.partner?.proposal ?? [])}
          />
        )}
        <V2Text as="p" weight="medium">
          {k("allocated")}
        </V2Text>
        <NetoffAllocationList
          items={items}
          canUpdate={canUpdate}
          busy={busy}
          onReverse={props.onReverse}
          onChangeAmount={props.onChangeAmount}
        />
        {open && (
          <>
            <NetoffDraftList
              lines={draft.lines}
              summary={draft.summary}
              onAmountChange={draft.setAmount}
              onRemove={draft.remove}
            />
            <V2Text as="p" weight="medium">
              {k("candidates")}
            </V2Text>
            <NetoffCandidateList
              candidates={props.candidates}
              loading={props.loadingCandidates}
              selectedIds={draft.lines.map((l) => l.targetId)}
              search={props.search}
              onSearchChange={props.onSearchChange}
              onAdd={draft.add}
            />
          </>
        )}
        <V2ConfirmModal
          open={draft.confirming}
          onOpenChange={draft.setConfirming}
          title={k("confirmTitle")}
          message={k("confirmMessage", {
            total: formatAmount(draft.summary.total),
            count: draft.lines.length,
          })}
          confirmLabel={k("submit")}
          cancelLabel={k("cancel")}
          className="z-[700]"
          overlayClassName="z-[699]"
          onConfirm={() => void draft.submit()}
          onCancel={() => draft.setConfirming(false)}
        />
      </div>
    </NetoffPerspectiveContext.Provider>
  );
};
NetoffPanel.displayName = "NetoffPanel";
