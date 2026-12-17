import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";

/** Khung chờ cho cột chính hoặc cột phải của drawer. */
export function GarageCaseDrawerSkeleton({
  rows,
  testId,
}: {
  rows: number;
  testId: string;
}) {
  return (
    <V2Stack gap="sm" className="w-full" data-testid={testId}>
      <V2Skeleton className="h-6 w-1/3" />
      {Array.from({ length: rows }, (_, index) => (
        <V2Skeleton key={index} className="h-16 w-full" />
      ))}
    </V2Stack>
  );
}
