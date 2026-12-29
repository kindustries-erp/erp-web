import { useRef, type ChangeEvent } from "react";
import { V2Button, V2Image, V2Stack, V2Text } from "@/v2/shared/components";
import { Building2 } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

interface CompanyLogoSlotProps {
  title: string;
  hint: string;
  /** Loại file cho hộp chọn, dạng thuộc tính `accept`. */
  accept: string;
  logoUrl?: string;
  /** Khung ngang cho logo chứng từ; mặc định khung tròn. */
  wide?: boolean;
  uploading?: boolean;
  onSelectFile: (file: File | undefined) => void;
  onRemove: () => void;
}

/** Một ô logo trong Hồ sơ công ty: ảnh xem trước, gợi ý, nút tải lên và nút xóa. */
export function CompanyLogoSlot({
  title,
  hint,
  accept,
  logoUrl,
  wide = false,
  uploading = false,
  onSelectFile,
  onRemove,
}: CompanyLogoSlotProps) {
  const { t } = useV2Translation();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    onSelectFile(file);
  };

  return (
    <V2Stack gap="sm" className="min-w-0 items-center">
      <V2Text variant="caption" className="text-center font-medium">
        {title}
      </V2Text>
      <div
        className={cn(
          "flex h-24 items-center justify-center overflow-hidden border-2 border-border",
          // Nền trắng cố định: chứng từ in trên giấy trắng, kể cả khi web dùng nền tối.
          wide
            ? "w-full max-w-48 rounded-lg bg-white"
            : "w-24 rounded-full bg-background",
        )}
      >
        <V2Image
          src={logoUrl}
          alt={title}
          className="h-full w-full object-contain"
          containerClassName="flex h-full w-full items-center justify-center"
          fallbackIcon={
            <Building2 className="h-10 w-10 text-muted-foreground opacity-50" />
          }
        />
      </div>
      <V2Text variant="caption" color="muted" className="text-center">
        {hint}
      </V2Text>
      <div className="flex flex-wrap justify-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          disabled={uploading}
          aria-label={title}
          onChange={handleFileChange}
        />
        <V2Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={uploading}
          aria-label={`${t("v2.companyProfile.uploadLogo")}: ${title}`}
          onClick={() => inputRef.current?.click()}
        >
          {uploading
            ? t("v2.companyProfile.uploadingLogo")
            : t("v2.companyProfile.uploadLogo")}
        </V2Button>
        {logoUrl && (
          <V2Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={uploading}
            aria-label={`${t("v2.companyProfile.removeLogo")}: ${title}`}
            onClick={onRemove}
          >
            {t("v2.companyProfile.removeLogo")}
          </V2Button>
        )}
      </div>
    </V2Stack>
  );
}
