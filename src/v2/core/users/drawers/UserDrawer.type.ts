import type { UserModuleConfig } from "../users.config.type";

export type UserDrawerTabKey = "info" | "security" | "history";

export interface UserDrawerProps {
  open: boolean;
  mode: "view" | "edit";
  initialTab?: UserDrawerTabKey;
  recordId?: string | null;
  canUpdate: boolean;
  onClose: () => void;
  config: UserModuleConfig;
}
