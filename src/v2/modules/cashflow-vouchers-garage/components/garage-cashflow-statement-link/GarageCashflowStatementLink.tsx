import * as React from "react";
import { formatGarageMoney } from "@/v2/core/cases-garage";
import { V2Badge } from "@/v2/shared/components";
import { DrawerSection } from "@/v2/shared/components/molecules";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import "../../garageCashflow.locale";
import type { GarageCashflowRow } from "../../api";
import {
  GarageVoucherImpact,
  isImpactBlocking,
} from "../garage-voucher-impact";
import { GarageCashflowStatementLinkContent } from "./GarageCashflowStatementLink.content";
import { useGarageCashflowStatementLink } from "./GarageCashflowStatementLink.hook";
import { GarageCashflowStatementPicker } from "./GarageCashflowStatementPicker";

export interface GarageCashflowStatementLinkProps {
  voucher: GarageCashflowRow;
  /** Có quyền sửa thu chi garage. */
  canUpdate: boolean;
}

/** Mục "Sao kê, sổ quỹ" của phiếu đã lưu: xem dòng tiền đang gắn, gắn hoặc gỡ. */
export const GarageCashflowStatementLink: React.FC<
  GarageCashflowStatementLinkProps
> = ({ voucher, canUpdate }) => {
  const ctl = useGarageCashflowStatementLink(voucher, canUpdate);
  const { k, data } = ctl;
  return (
    <DrawerSection
      title={k("title")}
      sectionKey="statement"
      titleExtra={
        data && (
          <V2Badge variant={data.linked ? "success" : "secondary"} size="sm">
            {k(data.linked ? "linked" : "notLinked")}
          </V2Badge>
        )
      }
    >
      <div data-testid="garage-cashflow-statement-link">
        <GarageCashflowStatementLinkContent ctl={ctl} />
      </div>
      {ctl.picking && (
        <GarageCashflowStatementPicker
          voucher={voucher.id}
          description={`${voucher.voucherCode} · ${formatGarageMoney(voucher.amount)}`}
          affectsPosting={!!data?.affectsPosting}
          saving={ctl.linking}
          onClose={ctl.closePicker}
          onConfirm={(line) => void ctl.linkLine(line)}
        />
      )}
      <V2ConfirmModal
        open={ctl.confirming}
        onOpenChange={(open) => !open && ctl.cancelUnlink()}
        title={k("unlinkConfirm.title")}
        message={
          <GarageVoucherImpact
            message={[
              k("unlinkConfirm.message", { code: voucher.voucherCode }),
              data?.affectsPosting && k("unlinkConfirm.posting"),
            ]
              .filter(Boolean)
              .join(" ")}
            impact={ctl.impact}
          />
        }
        confirmLabel={k("unlinkConfirm.confirm")}
        cancelLabel={k("unlinkConfirm.cancel")}
        variant="warning"
        isLoading={ctl.unlinking}
        confirmDisabled={isImpactBlocking(ctl.impact)}
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => void ctl.unlinkLine()}
        onCancel={ctl.cancelUnlink}
      />
    </DrawerSection>
  );
};
GarageCashflowStatementLink.displayName = "GarageCashflowStatementLink";
