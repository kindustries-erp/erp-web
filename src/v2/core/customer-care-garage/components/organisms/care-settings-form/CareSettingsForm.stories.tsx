import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CareCampaign } from "../../../domain/customerCare";
import { toCareSettingForm } from "../../../domain/customerCareRules";
import { careSettingThanks } from "../../../test/customerCare.fixtures";
import { CareSettingsForm } from "./CareSettingsForm";

const meta: Meta<typeof CareSettingsForm> = {
  title: "Core/CustomerCareGarage/CareSettingsForm",
  component: CareSettingsForm,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof CareSettingsForm>;

const Controlled = ({
  campaign,
  disabled = false,
}: {
  campaign: CareCampaign;
  disabled?: boolean;
}) => {
  const { t } = useV2Translation();
  const [form, setForm] = React.useState(() =>
    toCareSettingForm(careSettingThanks),
  );
  return (
    <div className="w-[720px]">
      <CareSettingsForm
        t={t}
        campaign={campaign}
        form={form}
        disabled={disabled}
        recipientOptions={[
          { value: "u1", label: "Cố vấn A (advisor@example.com)" },
        ]}
        onChange={(changes) => setForm((prev) => ({ ...prev, ...changes }))}
      />
    </div>
  );
};

/** Chiến dịch cảm ơn: đủ trường. */
export const Thanks: Story = {
  render: () => <Controlled campaign="THANKS_AFTER_SERVICE" />,
};

/** Tin xác nhận nhận xe: ít trường hơn. */
export const Reception: Story = {
  render: () => <Controlled campaign="RECEPTION_RECEIVED" />,
};

/** Chỉ xem. */
export const Disabled: Story = {
  render: () => <Controlled campaign="THANKS_AFTER_SERVICE" disabled />,
};
