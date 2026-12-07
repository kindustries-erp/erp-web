import * as React from "react";
import { V2Button, V2FormField, V2Modal, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useUpdateFeedbackHandlingMutation } from "../../../api/mutations/useCustomerCareMutations";
import {
  CARE_FEEDBACK_HANDLING_STATUSES,
  type CareFeedbackHandlingStatus,
  type CareFeedbackRow,
} from "../../../domain/customerCare";
import { careKey } from "../care-tables/careColumns.shared";

export interface CareFeedbackHandlingModalProps {
  feedback: CareFeedbackRow | null;
  onClose: () => void;
}

/** Cập nhật trạng thái xử lý và ghi chú cho một đánh giá. */
export function CareFeedbackHandlingModal({
  feedback,
  onClose,
}: CareFeedbackHandlingModalProps) {
  const { t } = useV2Translation();
  const f = (key: string, fallback: string) =>
    t(careKey(`feedback.${key}`), fallback);
  const [status, setStatus] =
    React.useState<CareFeedbackHandlingStatus>("CONTACTED");
  const [note, setNote] = React.useState("");
  const save = useUpdateFeedbackHandlingMutation(t, onClose);

  React.useEffect(() => {
    if (!feedback) return;
    setStatus(
      feedback.handlingStatus === "NEW" ? "CONTACTED" : feedback.handlingStatus,
    );
    setNote(feedback.handlingNote ?? "");
  }, [feedback]);

  const options = CARE_FEEDBACK_HANDLING_STATUSES.map((value) => ({
    value,
    label: t(careKey(`handlingStatus.${value}`), value),
  }));

  return (
    <V2Modal
      open={Boolean(feedback)}
      onOpenChange={(o) => !o && onClose()}
      title={f("title", "Xử lý đánh giá")}
      size="md"
      footer={
        <>
          <V2Button variant="outline" onClick={onClose}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            data-testid="care-feedback-save"
            isLoading={save.isPending}
            onClick={() =>
              feedback &&
              save.mutate({
                id: feedback.id,
                handlingStatus: status,
                handlingNote: note,
              })
            }
          >
            {f("save", "Lưu")}
          </V2Button>
        </>
      }
    >
      {feedback && (
        <div className="flex flex-col gap-3">
          <V2Text as="p" className="text-sm">
            <strong>{feedback.rating}★</strong>{" "}
            {[feedback.customerName, feedback.licensePlate, feedback.caseCode]
              .filter(Boolean)
              .join(" · ")}
          </V2Text>
          {feedback.comment && (
            <V2Text as="p" className="text-sm text-muted-foreground">
              “{feedback.comment}”
            </V2Text>
          )}
          <V2FormField
            type="select"
            label={f("status", "Trạng thái xử lý")}
            value={status}
            options={options}
            onChange={(v: CareFeedbackHandlingStatus) => setStatus(v)}
          />
          <V2FormField
            type="textarea"
            label={f("note", "Ghi chú")}
            placeholder={f("notePlaceholder", "")}
            rows={3}
            value={note}
            onChange={(v: string) => setNote(v)}
          />
        </div>
      )}
    </V2Modal>
  );
}
