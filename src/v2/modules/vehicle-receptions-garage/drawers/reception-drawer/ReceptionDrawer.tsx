import * as React from "react";
import { Car } from "lucide-react";
import {
  ReceptionStage,
  ReceptionStatus,
  ReceptionStatusBadge,
} from "@/v2/core/vehicle-receptions";
import {
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import {
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import {
  ReceptionPrintFrame,
  ReceptionQuickPrint,
} from "../../components/reception-print-frame";
import "../../receptionsGarage.locale";
import { useReceptionActions } from "./ReceptionActions.hook";
import { mergeChecks, useReceptionChecks } from "./ReceptionChecks.hook";
import { ReceptionChecksTab } from "./ReceptionChecksTab";
import { ReceptionConfirmModals } from "./ReceptionConfirmModals";
import { buildReceptionFooter } from "./ReceptionDrawer.footer";
import { useReceptionDrawer } from "./ReceptionDrawer.hook";
import { ReceptionConfirm, ReceptionDrawerTab } from "./ReceptionDrawer.type";
import { ReceptionOnePage } from "./ReceptionOnePage";
import { useReceptionPhotos } from "./ReceptionPhotos.hook";
import { useReceptionPrint } from "./ReceptionPrint.hook";
import { useReceptionSectionNav } from "./ReceptionSectionNav.hook";

/** Drawer phiếu tiếp nhận, mở theo `?reception=<id|new>` trên URL của trang garage. */
export const ReceptionDrawer: React.FC = () => {
  const ctl = useReceptionDrawer();
  const { t, detail } = ctl;
  const recChecks = useReceptionChecks(detail, ReceptionStage.RECEPTION);
  const delChecks = useReceptionChecks(detail, ReceptionStage.DELIVERY);
  const photos = useReceptionPhotos(detail);
  const printer = useReceptionPrint(detail);
  const actions = useReceptionActions(
    detail,
    ctl.angles,
    async () => (await recChecks.save()) && (await delChecks.save()),
    ctl.close,
  );
  const draft = ctl.isNew ? ctl.newDraft : null;
  const photoCtl = draft?.photos ?? photos;
  const entryChecks = draft?.checks ?? recChecks;
  const status = detail?.status ?? ReceptionStatus.DRAFT;
  /** Tab Kiểm tra lúc giao chỉ có khi xe đã được nhận (phiếu hủy lúc còn nháp thì không có) */
  const hasDelivery =
    !ctl.entryMode && status !== ReceptionStatus.DRAFT && !!detail?.receivedAt;
  const [tab, setTab] = React.useState<string>(ReceptionDrawerTab.RECEPTION);
  React.useEffect(() => setTab(ReceptionDrawerTab.RECEPTION), [detail?.id]);
  const onDelivery = hasDelivery && tab === ReceptionDrawerTab.DELIVERY;
  const { isMobile } = useViewport();
  const sectionNav = useReceptionSectionNav(ctl, entryChecks, photoCtl);
  const showNav = !onDelivery && (ctl.isNew || !!detail);

  /** Nhập một trang: lưu header (tạo mới kèm checklist + ảnh), rồi lưu checklist phiếu nháp. */
  const saveEntry = async () => {
    const saved = await ctl.save();
    if (!saved) return null;
    if (!ctl.isNew && !(await recChecks.save())) return null;
    return saved;
  };
  const footer = buildReceptionFooter({
    ctl,
    checks: ctl.entryMode ? null : mergeChecks([recChecks, delChecks]),
    actions,
    print: printer.print,
    saveEntry,
    saveAndReceive: async () => {
      if (await saveEntry()) actions.open(ReceptionConfirm.RECEIVE);
    },
  });
  const d = (key: string) => t(`v2.receptionsGarage.drawer.${key}`);
  const tabs = hasDelivery
    ? [
        { key: ReceptionDrawerTab.RECEPTION, label: d("tabReception") },
        { key: ReceptionDrawerTab.DELIVERY, label: d("sectionDeliveryChecks") },
      ]
    : undefined;

  return (
    <>
      <V2StandardDrawer
        id={`vehicle-reception-${detail?.id ?? "new"}`}
        open={ctl.open}
        onClose={ctl.close}
        icon={<Car className="h-4 w-4" />}
        title={ctl.isNew ? d("createTitle") : (detail?.receptionNo ?? "")}
        titleExtra={
          detail ? <ReceptionStatusBadge status={detail.status} /> : undefined
        }
        subtitle={
          detail
            ? `${detail.licensePlate} · ${detail.customerName}`
            : d("createHint")
        }
        size={V2DrawerSize.LG}
        tabs={tabs}
        activeTabKey={tabs ? tab : undefined}
        onTabChange={setTab}
        mode={ctl.formMode ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
        loading={ctl.loading}
        onToggleEdit={!ctl.formMode && ctl.canEdit ? ctl.startEdit : undefined}
        onCancelEdit={ctl.formMode && !ctl.isNew ? ctl.cancelEdit : undefined}
        actions={footer.buttons}
        actionDropdownItems={footer.menu.length ? footer.menu : undefined}
        headerNav={
          showNav && !isMobile ? (
            <V2SectionNav
              variant={V2SectionNavVariant.HEADER}
              items={sectionNav.items}
              ariaLabel={sectionNav.ariaLabel}
              scrollRootRef={sectionNav.scrollRootRef}
            />
          ) : undefined
        }
      >
        <div
          ref={sectionNav.anchorRef}
          data-testid="reception-drawer"
          className="flex flex-col gap-3"
        >
          {onDelivery && (
            <ReceptionChecksTab
              checks={delChecks}
              photos={photoCtl}
              columns={2}
            />
          )}
          {!onDelivery && (ctl.isNew || detail) && (
            <ReceptionOnePage
              ctl={ctl}
              checks={entryChecks}
              photos={photoCtl}
              angles={ctl.angles}
              status={status}
              bodyNav={isMobile ? sectionNav : undefined}
            />
          )}
        </div>
      </V2StandardDrawer>
      <ReceptionQuickPrint />
      {detail && (
        <>
          <ReceptionConfirmModals
            actions={actions}
            receptionNo={detail.receptionNo}
          />
          <ReceptionPrintFrame
            detail={detail}
            photoSrcs={photos.srcs}
            printRef={printer.printRef}
          />
        </>
      )}
    </>
  );
};
ReceptionDrawer.displayName = "ReceptionDrawer";
