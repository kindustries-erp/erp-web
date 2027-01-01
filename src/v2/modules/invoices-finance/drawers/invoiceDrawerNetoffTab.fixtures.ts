import type { InvoiceDrawerNetoffTabProps } from "./InvoiceDrawerNetoffTab";
import type { InvoiceDrawerVoucherLinksProps } from "./InvoiceDrawerVoucherLinks";

const noop = (): undefined => undefined;

/** State giả của phần cấn trừ và liên kết tra cứu cho test và story. */
export function netoffTabFixture({
  hiddenAmount = 0,
}: { hiddenAmount?: number } = {}): InvoiceDrawerNetoffTabProps &
  InvoiceDrawerVoucherLinksProps {
  return {
    invoice: {
      id: "inv-1",
      direction: "OUT",
      invoiceNo: "1",
      serialNo: "HD",
      invoiceDate: "2026-01-04",
      partner: "Công ty A",
      taxCode: "0101",
      taxTab: "new",
      branchId: "",
      preVat: 1000000,
      vat: 0,
      total: 1000000,
      paid: 0,
      posting: "UNPOSTED",
      note: "",
    },
    canUpdate: true,
    netoff: {
      detail: {
        error: null,
        data: {
          source: {
            id: "inv-1",
            code: "HD-1",
            direction: "OUT",
            amount: 1000000,
            used: 0,
            remaining: 1000000,
            blockedReason: null,
            journalPosted: false,
          },
          items: [],
          hiddenAmount,
        },
      },
      draft: {
        lines: [],
        summary: {
          total: 0,
          remainingAfter: 1000000,
          lineErrors: {},
          overSource: false,
          valid: false,
        },
        confirming: false,
        setConfirming: noop,
        review: {
          loading: false,
          error: null,
          balances: [],
          issues: [],
          ready: false,
        },
        add: noop,
        setAmount: noop,
        fill: noop,
        clear: noop,
        remove: noop,
        submit: async () => {},
      },
      open: true,
      candidates: [
        {
          targetId: "v2",
          code: "BNK-2",
          issueDate: "2026-01-04",
          partnerName: "Công ty A",
          remaining: 400000,
          reasons: ["PARTNER"],
        },
      ],
      loadingCandidates: false,
      search: "",
      setSearch: noop,
      busy: false,
      changeAmount: async () => true,
      reverse: noop,
    } as unknown as InvoiceDrawerNetoffTabProps["netoff"],
    links: {
      linked: [],
      error: null,
      suggestions: [],
      loading: false,
      search: "",
      setSearch: noop,
      busy: false,
      link: noop,
      unlink: noop,
    },
  };
}
