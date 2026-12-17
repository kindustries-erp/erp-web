import {
  DrawerConfirmCloseModal,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { PostingRuleFormSections } from "../components/organisms/posting-rule-form";
import {
  usePostingRuleDrawer,
  type PostingRuleDrawerProps,
} from "./PostingRuleDrawer.hook";

export function PostingRuleDrawer(props: PostingRuleDrawerProps) {
  const state = usePostingRuleDrawer(props);
  const { t } = state;
  const title = state.creating
    ? t("v2.postingRules.form.create", "Thêm quy tắc")
    : state.viewing
      ? t("v2.postingRules.form.detail", "Chi tiết quy tắc")
      : t("v2.postingRules.form.edit", "Sửa quy tắc");

  return (
    <>
      <V2StandardDrawer
        id={`postingRule-${props.recordId ?? "new"}`}
        open={props.open}
        onClose={props.onClose}
        mode={state.creating ? "edit" : state.mode}
        onToggleEdit={
          state.viewing && props.canUpdate
            ? () => state.setMode("edit")
            : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        title={title}
        layout="1-column"
        size="lg"
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        actions={
          state.viewing
            ? [
                {
                  label: t("v2.common.close", "Đóng"),
                  onClick: props.onClose,
                  variant: "outline",
                },
              ]
            : [
                {
                  label: t("v2.common.cancel", "Hủy"),
                  onClick: state.cancelEdit,
                  variant: "outline",
                  disabled: state.saving,
                },
                {
                  label: t("v2.common.save", "Lưu"),
                  onClick: state.submit,
                  primary: true,
                  loading: state.saving,
                  disabled: state.saving || state.loading,
                },
              ]
        }
      >
        <PostingRuleFormSections
          form={state.form}
          disabled={state.viewing}
          accounts={state.accounts}
          classifications={state.classifications}
          errorMessage={
            state.error
              ? t(`v2.postingRules.errors.${state.error}`, state.error)
              : ""
          }
          t={t}
          setForm={state.setForm}
        />
      </V2StandardDrawer>
      <DrawerConfirmCloseModal
        open={state.discardOpen}
        intent="cancelEdit"
        onConfirm={state.confirmDiscard}
        onCancel={state.cancelDiscard}
      />
    </>
  );
}
