import * as React from "react";
import { V2AuthLocaleToggle } from "../../components/atoms/v2-auth-locale-toggle/V2AuthLocaleToggle";
import { V2LoginCard } from "../../components/organisms/v2-login-card/V2LoginCard";

export interface V2LoginPageMobileProps {
  onSuccess?: () => void;
}

export const V2LoginPageMobile: React.FC<V2LoginPageMobileProps> = ({
  onSuccess,
}) => {
  return (
    <div
      data-testid="v2-login-page-mobile"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-background px-4 py-6"
    >
      {/* Subtle ambient backdrop matching active system theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.04] blur-3xl dark:bg-primary/[0.06]"
      />

      {/* Top bar with language toggle */}
      <header className="relative z-10 flex w-full items-center justify-end pb-4">
        <V2AuthLocaleToggle />
      </header>

      {/* Main card */}
      <main className="relative z-10 my-auto flex w-full justify-center">
        <V2LoginCard onSuccess={onSuccess} className="p-6" />
      </main>

      {/* Mobile footer spacing */}
      <footer className="h-6" aria-hidden="true" />
    </div>
  );
};

V2LoginPageMobile.displayName = "V2LoginPageMobile";
