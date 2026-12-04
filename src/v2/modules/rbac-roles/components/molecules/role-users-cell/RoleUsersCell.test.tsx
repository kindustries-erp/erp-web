import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RoleUsersCell } from "./RoleUsersCell";
import type { RoleUserSummary } from "../../../domain/entities/role";

const t = (_k: string, fb?: string) => fb ?? "";

describe("RoleUsersCell", () => {
  it("renders dash when users list is empty", () => {
    render(<RoleUsersCell users={[]} t={t} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("renders single user inline with V2UserAvatar and email", () => {
    render(
      <RoleUsersCell users={[{ id: "u1", email: "admin@liouni.com" }]} t={t} />,
    );
    expect(screen.getByText("admin@liouni.com")).toBeInTheDocument();
    expect(screen.getByText("AD")).toBeInTheDocument();
  });

  it("renders V2MultiUsers with '+' in 3rd avatar for >= 3 users and opens popover", () => {
    const users: RoleUserSummary[] = [
      {
        id: "u1",
        email: "admin@liouni.com",
        first_name: "Minh",
        last_name: "Nguyễn",
      },
      { id: "u2", email: "khoa.ha@greenwayauto.vn" },
      { id: "u3", email: "huy.nn@greenwayauto.vn" },
      { id: "u4", email: "ngoc.n@greenwayauto.vn" },
    ];

    render(<RoleUsersCell users={users} t={t} />);
    expect(screen.getByTestId("v2-multi-users-plus")).toHaveTextContent("+2");

    const trigger = screen.getByRole("button", { name: /4 người dùng/i });
    fireEvent.click(trigger);
    expect(screen.getByText("admin@liouni.com")).toBeInTheDocument();
    expect(screen.getByText("ngoc.n@greenwayauto.vn")).toBeInTheDocument();
  });

  it("hides action buttons when user lacks permission or target is inactive/admin", () => {
    const users: RoleUserSummary[] = [
      { id: "u1", email: "admin@liouni.com", status: "ACTIVE" },
      { id: "u2", email: "inactive@greenwayauto.vn", status: "INACTIVE" },
    ];
    render(
      <RoleUsersCell
        users={users}
        t={t}
        canImpersonate={true}
        onImpersonateUser={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /2 người dùng/i }));
    expect(screen.queryByRole("button", { name: "Xem chi tiết" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Đăng nhập dưới quyền" }),
    ).toBeNull();
  });

  it("renders View and Impersonate buttons in popover and single user when permitted", () => {
    const onViewUser = vi.fn();
    const onImpersonateUser = vi.fn();
    const activeUser: RoleUserSummary = {
      id: "u2",
      email: "khoa.ha@greenwayauto.vn",
      status: "ACTIVE",
    };

    const { rerender } = render(
      <RoleUsersCell
        users={[activeUser]}
        t={t}
        canImpersonate={true}
        onViewUser={onViewUser}
        onImpersonateUser={onImpersonateUser}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết" }));
    expect(onViewUser).toHaveBeenCalledWith("u2");
    fireEvent.click(
      screen.getByRole("button", { name: "Đăng nhập dưới quyền" }),
    );
    expect(onImpersonateUser).toHaveBeenCalledWith(activeUser);

    rerender(
      <RoleUsersCell
        users={[
          { id: "u1", email: "admin@liouni.com", status: "ACTIVE" },
          activeUser,
        ]}
        t={t}
        canImpersonate={true}
        onViewUser={onViewUser}
        onImpersonateUser={onImpersonateUser}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /2 người dùng/i }));
    expect(
      screen.getAllByRole("button", { name: "Xem chi tiết" }),
    ).toHaveLength(2);
    const impersonateButtons = screen.getAllByRole("button", {
      name: "Đăng nhập dưới quyền",
    });
    expect(impersonateButtons).toHaveLength(1);
    fireEvent.click(impersonateButtons[0]);
    expect(onImpersonateUser).toHaveBeenCalledTimes(2);
  });
});
