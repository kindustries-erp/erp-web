import { V2ErpAction, type V2ErpResource } from "@/v2/shared/types";
import type { RoleFormValue } from "../entities/role";

/** Mức quyền trong mẫu; mỗi mức gồm cả quyền đọc. */
export type RoleTemplateLevel =
  | "read"
  | "write"
  | "update"
  | "full"
  | "approve";

export interface RoleTemplate {
  key: string;
  group: string;
  /** Phải chọn chi nhánh mới lưu được, để không vô tình cấp quyền toàn công ty. */
  branchRequired?: boolean;
  grants: Partial<Record<RoleTemplateLevel, V2ErpResource[]>>;
}

const { READ, CREATE, UPDATE, DELETE, APPROVE, REJECT } = V2ErpAction;

const LEVEL_ACTIONS: Record<RoleTemplateLevel, V2ErpAction[]> = {
  read: [READ],
  write: [READ, CREATE, UPDATE],
  update: [READ, UPDATE],
  full: [READ, CREATE, UPDATE, DELETE],
  approve: [READ, APPROVE, REJECT],
};

export interface TemplatePermission {
  resource: V2ErpResource;
  action: V2ErpAction;
}

/** Danh sách quyền của mẫu, không trùng dòng. Action tài nguyên không hỗ trợ do ma trận tự bỏ. */
export function templatePermissions(
  template: RoleTemplate | undefined,
): TemplatePermission[] {
  const rows = new Map<string, TemplatePermission>();
  for (const [level, resources] of Object.entries(template?.grants ?? {})) {
    for (const resource of resources) {
      for (const action of LEVEL_ACTIONS[level as RoleTemplateLevel]) {
        rows.set(`${resource}|${action}`, { resource, action });
      }
    }
  }
  return [...rows.values()];
}

/** Điền tên và mô tả của mẫu mới; chữ người dùng tự gõ thì giữ nguyên. */
export function fillTemplateForm(
  form: RoleFormValue,
  previous: RoleFormValue,
  next: RoleFormValue,
): RoleFormValue {
  const pick = (key: keyof RoleFormValue) =>
    !form[key].trim() || form[key] === previous[key] ? next[key] : form[key];
  return { ...form, name: pick("name"), description: pick("description") };
}
