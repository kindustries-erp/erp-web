import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Tooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import { RoleStatusBadge } from "../../molecules/role-status-badge";
import { RoleSystemBadge } from "../../molecules/role-system-badge";
import { RoleUsersCell } from "../../molecules/role-users-cell";
import type { Role, RoleUserSummary } from "../../../domain/entities/role";

type Translate = (key: string, fallback?: string) => string;

export interface BuildRolesColumnsOptions {
  canImpersonate?: boolean;
  onViewUser?: (userId: string) => void;
  onImpersonateUser?: (user: RoleUserSummary) => void;
}

const value = (text?: string | number | null) =>
  text === null || text === undefined || text === "" ? "—" : String(text);

export const buildRolesColumns = (
  t: Translate,
  openDetail: (id: string) => void,
  options?: BuildRolesColumnsOptions,
): V2Column<Role>[] => [
  {
    key: "name",
    label: t("v2.rbacRoles.columns.name", "Tên vai trò"),
    size: 200,
    enableResizing: true,
    mobileSlot: "title",
    filter: { valueType: ColumnValueType.TEXT, showBlankOption: true },
    cell: (row) => (
      <V2TableText
        text={value(row.name)}
        enableCopy
        onDetailClick={() => openDetail(row.id)}
      />
    ),
  },
  {
    key: "description",
    label: t("v2.rbacRoles.columns.description", "Mô tả"),
    size: 220,
    enableResizing: true,
    mobileSlot: "subtitle",
    filter: { valueType: ColumnValueType.TEXT, showBlankOption: true },
    cell: (row) => {
      const content = (
        <V2Text
          variant="body-sm"
          truncate
          className="block text-muted-foreground"
        >
          {value(row.description)}
        </V2Text>
      );
      return row.description ? (
        <V2Tooltip content={row.description} side="bottom">
          {content}
        </V2Tooltip>
      ) : (
        content
      );
    },
  },
  {
    key: "users",
    label: t("v2.rbacRoles.columns.users", "Người dùng"),
    size: 200,
    enableResizing: true,
    mobileSlot: "meta",
    cell: (row) => (
      <RoleUsersCell
        users={row.users}
        t={t}
        canImpersonate={options?.canImpersonate}
        onViewUser={options?.onViewUser}
        onImpersonateUser={options?.onImpersonateUser}
      />
    ),
  },
  {
    key: "isSystem",
    label: t("v2.rbacRoles.columns.isSystem", "Phân loại"),
    size: 110,
    enableResizing: true,
    align: TableColumnAlign.CENTER,
    mobileSlot: "meta",
    filter: {
      valueType: ColumnValueType.STATUS,
      filterOptions: [
        {
          value: "true",
          label: t("v2.rbacRoles.systemType.system", "Hệ thống"),
        },
        {
          value: "false",
          label: t("v2.rbacRoles.systemType.custom", "Tùy biến"),
        },
      ],
    },
    cell: (row) => <RoleSystemBadge isSystem={row.isSystem} />,
  },
  {
    key: "status",
    label: t("v2.rbacRoles.columns.status", "Trạng thái"),
    size: 130,
    enableResizing: true,
    align: TableColumnAlign.CENTER,
    mobileSlot: "meta",
    filter: {
      valueType: ColumnValueType.STATUS,
      filterOptions: [
        {
          value: "ACTIVE",
          label: t("v2.rbacRoles.status.active", "Hoạt động"),
        },
        {
          value: "INACTIVE",
          label: t("v2.rbacRoles.status.inactive", "Ngưng hoạt động"),
        },
      ],
    },
    cell: (row) => (
      <RoleStatusBadge
        status={
          row.status ?? (row.is_active || row.isActive ? "ACTIVE" : "INACTIVE")
        }
      />
    ),
  },
  {
    key: "createdAt",
    label: t("v2.rbacRoles.columns.createdAt", "Ngày tạo"),
    size: 130,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    filter: { valueType: ColumnValueType.DATE },
    cell: (row) => <V2TableDateCell date={row.createdAt} />,
  },
];
