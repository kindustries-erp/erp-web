import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSync.locale";
import { GarageCaseSyncConditions } from "./GarageCaseSyncConditions";
import { useGarageCaseSyncPeriod } from "./GarageCaseSyncDrawer.period.hook";

interface DemoProps {
  syncing: boolean;
  /** Xóa ngày kết thúc để xem báo lỗi khoảng ngày. */
  missingEndDate?: boolean;
}

function Demo({ syncing, missingEndDate }: DemoProps) {
  const period = useGarageCaseSyncPeriod();
  const { setDateTo } = period;
  React.useEffect(() => {
    if (missingEndDate) setDateTo("");
  }, [missingEndDate, setDateTo]);
  return (
    <div className="w-96">
      <GarageCaseSyncConditions
        period={period}
        syncing={syncing}
        onStart={() => {}}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Modules/CasesGarage/GarageCaseSyncConditions",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Ready: Story = { args: { syncing: false } };

export const Syncing: Story = { args: { syncing: true } };

export const InvalidRange: Story = {
  args: { syncing: false, missingEndDate: true },
};
