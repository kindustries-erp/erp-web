import { CheckCircle2, Send, Undo2 } from "lucide-react";
import {
  careKey,
  type CareFeedbackRow,
  type CareMessageRow,
  type CareOptOutRow,
} from "@/v2/core/customer-care-garage";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { CustomerCareGaragePageState } from "./CustomerCareGaragePage.hook";

/** Hành động trên dòng của ba tab bảng, hiện theo quyền và trạng thái dòng. */
export function buildCareRowActions(s: CustomerCareGaragePageState) {
  const a = (key: string, fallback: string) =>
    s.t(careKey(`actions.${key}`), fallback);

  const feedbackActions = (row: CareFeedbackRow): V2RowActionGroup[] => [
    {
      items: [
        ...(s.canUpdate
          ? [
              {
                label: a("handle", "Cập nhật xử lý"),
                icon: <CheckCircle2 className="h-4 w-4" />,
                onClick: () => s.setHandling(row),
              },
            ]
          : []),
        ...(row.caseId
          ? [
              {
                label: a("openCase", "Mở phiếu dịch vụ"),
                onClick: () => s.openCase(row.caseId as string),
              },
            ]
          : []),
      ],
    },
  ];

  // "Gửi ngay" chỉ cho tin đang chờ gửi; API chặn ngoài khung giờ.
  const messageActions = (row: CareMessageRow): V2RowActionGroup[] =>
    s.canUpdate && row.status === "PENDING"
      ? [
          {
            items: [
              {
                label: a("sendNow", "Gửi ngay"),
                icon: <Send className="h-4 w-4" />,
                onClick: () => s.setSendNowTarget(row),
              },
            ],
          },
        ]
      : [];

  const optOutActions = (row: CareOptOutRow): V2RowActionGroup[] =>
    s.canDelete && !row.revokedAt
      ? [
          {
            items: [
              {
                label: a("revoke", "Gỡ cờ"),
                icon: <Undo2 className="h-4 w-4" />,
                variant: "danger",
                onClick: () => s.setRevokeTarget(row),
              },
            ],
          },
        ]
      : [];

  return { feedbackActions, messageActions, optOutActions };
}
