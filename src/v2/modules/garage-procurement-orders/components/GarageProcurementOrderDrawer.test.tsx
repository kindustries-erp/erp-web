import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import type { ProcurementDrawerProps } from "@/v2/core/procurement";
import { GarageProcurementOrderDrawer } from "./GarageProcurementOrderDrawer";

const PQ = { id: "pq", name: "Phổ Quang" };
const query = vi.fn((enabled: boolean) => ({
  data: enabled ? PQ : undefined,
}));
const drawer = vi.fn<(props: object) => null>(() => null);

vi.mock("@/v2/shared/hooks/useV2GarageDefaultBranchQuery", () => ({
  useV2GarageDefaultBranchQuery: (enabled: boolean) => query(enabled),
}));
vi.mock("@/v2/core/procurement", () => ({
  ProcurementOrderDrawer: (props: object) => drawer(props),
}));

const props = { open: true } as unknown as ProcurementDrawerProps;

describe("GarageProcurementOrderDrawer", () => {
  it("tạo mới: đưa chi nhánh mặc định xuống form", () => {
    render(<GarageProcurementOrderDrawer {...props} />);
    expect(drawer.mock.lastCall?.[0]).toMatchObject({
      defaultBranch: PQ,
      branchOptional: true,
    });
  });

  it("đơn đã có: không tải chi nhánh mặc định", () => {
    render(<GarageProcurementOrderDrawer {...props} documentId="po1" />);
    expect(query).toHaveBeenLastCalledWith(false);
    expect(drawer.mock.lastCall?.[0]).toMatchObject({
      defaultBranch: undefined,
    });
  });
});
