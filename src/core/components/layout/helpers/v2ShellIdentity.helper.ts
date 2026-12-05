interface ShellIdentitySource {
  fullName?: string | null;
  email?: string | null;
  profileEmail?: string | null;
}

/** Tên hiển thị của người dùng: ưu tiên họ tên nhân viên, rồi email, rồi fallback. */
export function getShellDisplayName(
  source: ShellIdentitySource,
  fallback: string,
): string {
  return source.fullName ?? source.email ?? source.profileEmail ?? fallback;
}

/** Chữ cái đầu của tối đa hai từ cuối trong tên (ví dụ "Nguyễn Văn An" → "VA"). */
export function getShellInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w: string) => w[0].toUpperCase())
    .join("");
}
