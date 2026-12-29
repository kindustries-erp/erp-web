import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import "../../garageCases.locale";
import { CasesGarageDrawer as GarageCaseDrawer } from "./CasesGarageDrawer";
import {
  GarageCaseDrawerSection,
  type GarageCaseDrawerProps,
} from "./CasesGarageDrawer.type";

type DemoProps = Pick<
  GarageCaseDrawerProps,
  "loading" | "error" | "edit" | "sync"
>;

function Demo({ loading, error, edit, sync }: DemoProps) {
  const [section, setSection] = React.useState(GarageCaseDrawerSection.DETAIL);
  return (
    <GarageCaseDrawer
      open
      edit={edit}
      sync={sync}
      onClose={() => undefined}
      loading={loading}
      error={error}
      caseRecord={
        loading || error
          ? undefined
          : {
              caseCode: "GR-PDV2611-0029",
              status: "QUOTED",
              statusName: "Kết thúc",
            }
      }
      section={section}
      onSectionChange={setSection}
      badges={{ documents: 3, customerCases: 12 }}
      panels={{
        entry: <V2Text>Chi tiết báo giá</V2Text>,
        financials: <V2Text>Tài chính</V2Text>,
        customer: <V2Text>Khách hàng</V2Text>,
        history: <V2Text>Lịch sử</V2Text>,
      }}
      onOpenLinkedDocs={() => undefined}
      linkedDocsCount={3}
      financialsRightPanel={<V2Text>Hiệu quả kinh doanh</V2Text>}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseDrawer",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Loaded: Story = { args: {} };
export const Loading: Story = { args: { loading: true } };
export const LoadError: Story = {
  args: { error: "Không tải được phiếu dịch vụ" },
};
export const Editing: Story = {
  args: {
    edit: {
      editing: true,
      dirty: true,
      saving: false,
      onCancel: () => undefined,
      onSave: () => undefined,
    },
  },
};

export const WithKgaraSync: Story = {
  args: {
    sync: { syncing: false, available: true, onSync: () => undefined },
  },
};
