import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RolePermissionsMatrix } from "./RolePermissionsMatrix";
import type {
  PermissionMap,
  ResourceItem,
} from "../../../domain/entities/permission";

const mockResources: ResourceItem[] = [
  { resource: "sales_orders", label: "Đơn bán hàng" },
  { resource: "purchase_orders", label: "Đơn mua hàng" },
];

const mockPermMap: PermissionMap = {
  sales_orders: { create: true, read: true, update: false, delete: false },
  purchase_orders: { create: false, read: true, update: false, delete: false },
};

describe("RolePermissionsMatrix", () => {
  it("renders loading skeleton when loading is true", () => {
    render(
      <RolePermissionsMatrix
        permMap={{}}
        setPermMap={vi.fn()}
        resources={[]}
        loading={true}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );
    expect(
      screen.getByText("Ma trận phân quyền & chức năng"),
    ).toBeInTheDocument();
  });

  it("renders matrix with resources and granted count badge", () => {
    render(
      <RolePermissionsMatrix
        permMap={mockPermMap}
        setPermMap={vi.fn()}
        resources={mockResources}
        loading={false}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Đơn mua hàng")).toBeInTheDocument();
    expect(screen.getByText("3 quyền được cấp")).toBeInTheDocument();
  });

  it("hiện quyền Tiến độ xưởng Garage trong nhóm Garage với các cột CRUD", () => {
    render(
      <RolePermissionsMatrix
        permMap={{ garage_workshop: { read: true, update: true } }}
        setPermMap={vi.fn()}
        resources={[
          { resource: "garage", label: "Garage" },
          {
            resource: "garage_workshop",
            label: "Tiến độ xưởng Garage (công đoạn, nhật ký, người làm)",
          },
        ]}
        loading={false}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );
    expect(screen.getByText("Garage & Xưởng dịch vụ")).toBeInTheDocument();
    expect(
      screen.getByText("Tiến độ xưởng Garage (công đoạn, nhật ký, người làm)"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Tài nguyên khác")).toBeNull();
    expect(screen.getByText("2 quyền được cấp")).toBeInTheDocument();
  });

  it("shows empty state when resources are empty and not loading", () => {
    render(
      <RolePermissionsMatrix
        permMap={{}}
        setPermMap={vi.fn()}
        resources={[]}
        loading={false}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );
    expect(
      screen.getByText("Chưa có danh sách tài nguyên"),
    ).toBeInTheDocument();
  });

  it("renders tools group with loans resource when provided", () => {
    const resourcesWithLoans: ResourceItem[] = [
      { resource: "loans", label: "Khoản vay & Lãi suất" },
    ];
    const permMapWithLoans: PermissionMap = {
      loans: { create: true, read: true, update: false, delete: false },
    };

    render(
      <RolePermissionsMatrix
        permMap={permMapWithLoans}
        setPermMap={vi.fn()}
        resources={resourcesWithLoans}
        loading={false}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );

    expect(screen.getByText("Công cụ & Tiện ích")).toBeInTheDocument();
    expect(screen.getByText("Khoản vay & Lãi suất")).toBeInTheDocument();
    expect(screen.getByText("2 quyền được cấp")).toBeInTheDocument();
  });

  it("filters resources by Vietnamese accent-insensitive text or resource key", () => {
    render(
      <RolePermissionsMatrix
        permMap={mockPermMap}
        setPermMap={vi.fn()}
        resources={mockResources}
        loading={false}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );

    const searchInput = screen.getByPlaceholderText(
      "Tìm kiếm quyền, tài nguyên hoặc nhóm...",
    );
    fireEvent.change(searchInput, { target: { value: "don ban" } });
    fireEvent.keyDown(searchInput, { key: "Enter" });

    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.queryByText("Đơn mua hàng")).toBeNull();

    fireEvent.change(searchInput, { target: { value: "purchase_orders" } });
    fireEvent.keyDown(searchInput, { key: "Enter" });

    expect(screen.getByText("Đơn mua hàng")).toBeInTheDocument();
    expect(screen.queryByText("Đơn bán hàng")).toBeNull();
  });

  it("shows empty search state and allows clearing search", () => {
    render(
      <RolePermissionsMatrix
        permMap={mockPermMap}
        setPermMap={vi.fn()}
        resources={mockResources}
        loading={false}
        error={null}
        isView={false}
        t={(_k, fb) => fb ?? ""}
      />,
    );

    const searchInput = screen.getByPlaceholderText(
      "Tìm kiếm quyền, tài nguyên hoặc nhóm...",
    );
    fireEvent.change(searchInput, { target: { value: "khong_ton_tai" } });
    fireEvent.keyDown(searchInput, { key: "Enter" });

    expect(
      screen.getByText("Không tìm thấy quyền phù hợp"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText("Xóa tìm kiếm"));
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Đơn mua hàng")).toBeInTheDocument();
  });
});
