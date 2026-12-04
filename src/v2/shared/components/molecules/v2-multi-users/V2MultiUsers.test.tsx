import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2MultiUsers } from "./V2MultiUsers";

describe("V2MultiUsers", () => {
  it("renders dash when users list is empty", () => {
    render(<V2MultiUsers users={[]} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("renders single user with V2UserAvatar and email", () => {
    render(<V2MultiUsers users={[{ id: "u1", email: "admin@liouni.com" }]} />);
    expect(screen.getByText("AD")).toBeInTheDocument();
    expect(screen.getByText("admin@liouni.com")).toBeInTheDocument();
  });

  it("renders 2 overlapping avatars without + when there are 2 users", () => {
    render(
      <V2MultiUsers
        users={[
          { id: "u1", email: "admin@liouni.com" },
          { id: "u2", email: "user@liouni.com" },
        ]}
      />,
    );
    expect(screen.getByText("AD")).toBeInTheDocument();
    expect(screen.getByText("US")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-multi-users-plus")).toBeNull();
  });

  it("renders 2 avatars + 3rd avatar with '+' inside when >= 3 users and opens popover", () => {
    render(
      <V2MultiUsers
        users={[
          { id: "u1", name: "Minh Nguyễn", email: "admin@liouni.com" },
          { id: "u2", email: "khoa.ha@greenwayauto.vn" },
          { id: "u3", email: "huy.nn@greenwayauto.vn" },
        ]}
      />,
    );

    expect(screen.getByText("MN")).toBeInTheDocument();
    expect(screen.getByText("KH")).toBeInTheDocument();
    expect(screen.queryByText("HU")).toBeNull();
    expect(screen.getByTestId("v2-multi-users-plus")).toHaveTextContent("+1");

    fireEvent.click(screen.getByRole("button", { name: /3 người dùng/i }));
    expect(screen.getAllByText(/Danh sách người dùng \(3\)/)).toHaveLength(1);
    expect(screen.getByText("admin@liouni.com")).toBeInTheDocument();
    expect(screen.getByText("huy.nn@greenwayauto.vn")).toBeInTheDocument();
  });

  it("renders item actions for single user and inside popover when renderItemActions is provided", () => {
    const onAction = vi.fn();
    const { rerender } = render(
      <V2MultiUsers
        users={[{ id: "u1", email: "user1@liouni.com" }]}
        renderItemActions={(u) => (
          <button type="button" onClick={() => onAction(u.id)}>
            Act {u.id}
          </button>
        )}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Act u1" }));
    expect(onAction).toHaveBeenCalledWith("u1");

    rerender(
      <V2MultiUsers
        users={[
          { id: "u1", email: "user1@liouni.com" },
          { id: "u2", email: "user2@liouni.com" },
        ]}
        renderItemActions={(u) => (
          <button type="button" onClick={() => onAction(u.id)}>
            Act {u.id}
          </button>
        )}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /2 người dùng/i }));
    fireEvent.click(screen.getByRole("button", { name: "Act u2" }));
    expect(onAction).toHaveBeenCalledWith("u2");
  });
});
