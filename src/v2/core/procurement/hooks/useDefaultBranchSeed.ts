import * as React from "react";

interface BranchFields {
  branchId: string;
  branchName: string;
}

type SetForm<T> = React.Dispatch<React.SetStateAction<T>>;

/**
 * Điền sẵn chi nhánh cho chứng từ mới khi ô còn trống. Coi như giá trị ban đầu nên form không bị
 * tính là đã sửa; người dùng bỏ chọn sau đó thì không điền lại.
 */
export function useDefaultBranchSeed<T extends BranchFields>(
  active: boolean,
  defaultBranch: { id: string; name: string } | undefined,
  setForm: SetForm<T>,
  setInitial: SetForm<T>,
) {
  const id = defaultBranch?.id;
  const name = defaultBranch?.name ?? "";
  React.useEffect(() => {
    if (!active || !id) return;
    const seed = (form: T): T =>
      form.branchId ? form : { ...form, branchId: id, branchName: name };
    setForm(seed);
    setInitial(seed);
  }, [active, id, name, setForm, setInitial]);
}
