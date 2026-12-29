import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ riêng của Đơn mua hàng garage. Khóa: `v2.garageProcurementOrders.*` */
registerV2ModuleLocale("garageProcurementOrders", {
  vi: {
    title: "Đơn mua hàng Garage",
    tab: "Đơn mua hàng",
    create: "Tạo đơn mua",
    actionCreate: "Tạo đơn mua hàng",
    description:
      "Đơn mua phụ tùng cho garage. Phát hành đơn (gửi nhà cung cấp) trước, rồi bấm Nhập kho để lập phiếu nhập từ đơn.",
    flow: {
      title: "Phiếu chi và bút toán",
      total: "Tổng đơn",
      paid: "Đã chi",
      waiting: "Phiếu chi đang chờ",
      remaining: "Còn phải trả",
      accept: "Xác nhận đã nhận",
      acceptMessage:
        "Xác nhận đã nhận đủ các dòng dùng ngay và dịch vụ còn lại? Hàng không qua kho; bút toán chi phí tự sinh và chờ kế toán duyệt.",
      acceptDone: "Đã xác nhận nhận hàng",
      acceptFailed: "Không xác nhận được nhận hàng",
      pay: "Lập phiếu chi",
      payTitle: "Lập phiếu chi cho đơn mua",
      payDone: "Đã lập phiếu chi",
      payFailed: "Không lập được phiếu chi",
      payHint:
        "Phiếu chi đi tiếp qua bước duyệt. Khi phiếu chuyển sang Đã chi, bút toán tự sinh và chờ kế toán duyệt.",
      amount: "Số tiền chi",
      overRemaining: "Số tiền chi vượt số còn phải trả",
      date: "Ngày chi",
      method: "Phương thức",
      methods: { "Tiền mặt": "Tiền mặt", "Chuyển khoản": "Chuyển khoản" },
      note: "Ghi chú",
      postings: "Bút toán theo bước",
      postingsError: "Không tải được bút toán của đơn",
      noEntry: "Chưa phát sinh bút toán",
      withInvoice: "Có hóa đơn",
      noInvoice: "Không hóa đơn",
      invoice: "Hóa đơn mua",
      invoiceHint:
        "Chọn hóa đơn mua vào để bút toán hóa đơn không ghi lại chi phí đã ghi lúc nhận hàng.",
      invoiceLinkedHint:
        "Đã gắn hóa đơn: bút toán hóa đơn chỉ ghi thuế và chuyển phần đã nhận hàng sang sổ có hóa đơn.",
      invoiceLinked: "Đã gắn hóa đơn mua",
      invoiceUnlinked: "Đã gỡ hóa đơn mua",
      invoiceFailed: "Không gắn được hóa đơn mua",
      steps: {
        ORDER: "Đề nghị mua, đơn mua",
        RECEIPT: "Nhập kho",
        ACCEPTANCE: "Nhận hàng dùng ngay",
        INVOICE: "Hóa đơn mua",
        PAYMENT: "Chi tiền",
      },
    },
  },
  en: {
    title: "Garage Purchase Orders",
    tab: "Purchase Orders",
    create: "New Order",
    actionCreate: "Create Purchase Order",
    description:
      "Garage spare-part orders. Issue the order to the supplier first, then choose Receive goods to create a goods receipt from it.",
    flow: {
      title: "Payment and posting",
      total: "Order total",
      paid: "Paid",
      waiting: "Payment vouchers in progress",
      remaining: "Outstanding",
      accept: "Confirm received",
      acceptMessage:
        "Confirm that the remaining direct-use and service lines were received in full? These goods skip the warehouse; the expense entry is generated and waits for accounting approval.",
      acceptDone: "Receipt confirmed",
      acceptFailed: "Could not confirm the receipt",
      pay: "Create payment voucher",
      payTitle: "Create a payment voucher for this order",
      payDone: "Payment voucher created",
      payFailed: "Could not create the payment voucher",
      payHint:
        "The voucher goes through the usual approval. Once it is marked Paid, a journal entry is generated and waits for accounting approval.",
      amount: "Payment amount",
      overRemaining: "The amount exceeds the outstanding balance",
      date: "Payment date",
      method: "Method",
      methods: { "Tiền mặt": "Cash", "Chuyển khoản": "Bank transfer" },
      note: "Note",
      postings: "Journal entries by step",
      postingsError: "Could not load the order's journal entries",
      noEntry: "No journal entry yet",
      withInvoice: "With invoice",
      noInvoice: "Without invoice",
      invoice: "Purchase invoice",
      invoiceHint:
        "Pick the purchase invoice so its entry does not book again the expense recorded on receipt.",
      invoiceLinkedHint:
        "Invoice linked: its entry books the tax and moves the received part to the invoiced book.",
      invoiceLinked: "Purchase invoice linked",
      invoiceUnlinked: "Purchase invoice unlinked",
      invoiceFailed: "Could not link the purchase invoice",
      steps: {
        ORDER: "Purchase request, purchase order",
        RECEIPT: "Goods receipt",
        ACCEPTANCE: "Direct-use receipt",
        INVOICE: "Purchase invoice",
        PAYMENT: "Payment",
      },
    },
  },
});
