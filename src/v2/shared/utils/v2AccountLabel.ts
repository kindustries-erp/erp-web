export interface AccountedItem {
  value: string;
  name: string;
  /** Mã tài khoản kế toán; chưa khai thì bỏ trống. */
  account?: string | null;
}

/** `331 - Thanh toán nhà cung cấp`; chưa có tài khoản thì chỉ tên. */
export const accountLabel = (
  account: string | null | undefined,
  name: string,
): string => (account ? `${account} - ${name}` : name);

/**
 * Lựa chọn có mã tài khoản đứng trước, xếp theo mã như hệ thống tài khoản (131, 1388, 141). Mục chưa khai đứng cuối,
 * kèm chữ `undeclared` nếu có. `aliases` giữ tên không mã để dán dữ liệu cũ vẫn nhận.
 */
export function accountOptions<T extends AccountedItem>(
  items: readonly T[],
  undeclared?: string,
) {
  return [...items]
    .sort((a, b) =>
      a.account && b.account
        ? a.account < b.account
          ? -1
          : Number(a.account > b.account)
        : Number(!a.account) - Number(!b.account),
    )
    .map((item) => ({
      ...item,
      label:
        item.account || !undeclared
          ? accountLabel(item.account, item.name)
          : `${item.name} (${undeclared})`,
      aliases: [item.name],
    }));
}
