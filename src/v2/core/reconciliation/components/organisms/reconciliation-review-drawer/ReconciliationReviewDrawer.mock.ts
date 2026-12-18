import type { ReconciliationChange } from "../../../domain/types/reconciliation.types";
import type { ReconciliationReview } from "../../../domain/types/reconciliationReview.types";

const base = { sheet: "RECON", current: null, cells: {} };

/** Dữ liệu mẫu cho test và story của drawer xem trước. */
export const REVIEW_MOCK: ReconciliationReview = {
  groups: [
    {
      key: "c1",
      code: "GR-PDV-001",
      title: "51A-12345",
      subtitle: "Nguyễn Văn A",
      amount: 1500000,
      unresolved: false,
      counts: { error: 0, warning: 1, change: 1 },
      rows: [
        {
          ...base,
          id: "RECON:6",
          rowNumber: 6,
          status: "UNCHANGED",
          changeIds: [],
          messages: [],
          cells: { note: "Tiền mặt" },
        },
        {
          ...base,
          id: "RECON:8",
          rowNumber: 8,
          status: "CREATE",
          changeIds: ["create:8"],
          messages: [],
        },
        {
          ...base,
          id: "RECON:9",
          rowNumber: 9,
          status: "WARNING",
          changeIds: ["create:9"],
          cells: { managementCode: "BNK-404" },
          messages: [
            {
              level: "WARNING",
              text: 'Mã dòng tiền "BNK-404" không tồn tại. Phiếu sẽ tạo mà không gắn sao kê',
              hint: "Kiểm tra mã trên Sổ dòng tiền",
            },
          ],
        },
      ],
    },
    {
      key: "c2",
      code: "GR-PDV-002",
      title: "51A-67890",
      subtitle: "Trần Thị B",
      amount: 0,
      unresolved: false,
      counts: { error: 1, warning: 0, change: 0 },
      rows: [
        {
          ...base,
          id: "RECON:10",
          rowNumber: 10,
          status: "ERROR",
          changeIds: [],
          messages: [
            {
              level: "ERROR",
              text: "PDV GR-PDV-002 đã hủy",
              hint: "Bỏ dòng này",
            },
          ],
        },
      ],
    },
  ],
  counts: {
    groups: 2,
    rows: 4,
    error: 1,
    warning: 1,
    create: 1,
    link: 0,
    mismatch: 0,
    missing: 0,
    unchanged: 1,
  },
};

const change = (
  id: string,
  warning: string | null = null,
): ReconciliationChange => ({
  id,
  kind: "CREATE",
  entityCode: "GR-PDV-001",
  linkCode: null,
  field: null,
  before: null,
  after: null,
  current: null,
  beforeLabel: null,
  afterLabel: null,
  currentLabel: null,
  conflict: false,
  warning,
});

export const REVIEW_CHANGES_MOCK = [
  change("create:8"),
  change("create:9", "Mã dòng tiền không tồn tại"),
];
