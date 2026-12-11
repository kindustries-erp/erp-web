import type { ChangeEvent } from "react";
import {
  DrawerSection,
  V2Button,
  V2Image,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import {
  Building2,
  Camera,
  X,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

interface CompanyLogoSectionProps {
  logoUrl?: string;
  uploading?: boolean;
  onSelectFile: (file: File | undefined) => void;
  onRemoveLogo: () => void;
}

export function CompanyLogoSection({
  logoUrl,
  uploading = false,
  onSelectFile,
  onRemoveLogo,
}: CompanyLogoSectionProps) {
  const { t } = useV2Translation();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    onSelectFile(file);
  };

  return (
    <DrawerSection title={t("v2.companyProfile.logoSection")}>
      <V2Stack gap="sm" className="items-center pb-2">
        <div className="relative group">
          <div className="w-24 h-24 rounded-full border-2 border-border overflow-hidden bg-background flex items-center justify-center relative">
            <V2Image
              src={logoUrl}
              alt={t("v2.companyProfile.logoSection")}
              className="w-full h-full object-contain bg-background"
              containerClassName="w-full h-full flex items-center justify-center"
              fallbackIcon={
                <Building2 className="w-10 h-10 text-muted-foreground opacity-50" />
              }
            />
            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity cursor-pointer text-white min-h-[44px]">
              <Camera className="w-6 h-6 mb-1" />
              <V2Text
                variant="caption"
                className="text-[10px] font-medium uppercase tracking-wider text-white"
              >
                {uploading
                  ? t("v2.companyProfile.uploadingLogo")
                  : t("v2.companyProfile.uploadLogo")}
              </V2Text>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                disabled={uploading}
                aria-label={t("v2.companyProfile.uploadLogo")}
                onChange={handleFileChange}
              />
            </label>
          </div>
          {logoUrl && (
            <V2Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={onRemoveLogo}
              aria-label={t("v2.companyProfile.removeLogo")}
              className="absolute -top-1 -right-1 h-8 w-8 md:h-6 md:w-6 rounded-full shadow-sm"
            >
              <X className="w-3.5 h-3.5" />
            </V2Button>
          )}
        </div>
        <V2Text
          variant="caption"
          color="muted"
          className="text-center max-w-[220px]"
        >
          {t("v2.companyProfile.logoHint")}
        </V2Text>
      </V2Stack>
    </DrawerSection>
  );
}
