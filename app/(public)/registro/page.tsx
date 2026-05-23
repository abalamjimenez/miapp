import { SignUpDisabled } from "@/components/auth/sign-up-disabled";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getResolvedSiteConfig } from "@/lib/site-settings";
import { Suspense } from "react";

function RegistroFallback() {
  return (
    <div className="flex flex-1 w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm h-80 rounded-xl border bg-muted/30 animate-pulse" />
    </div>
  );
}

async function RegistroContent() {
  const { config } = await getResolvedSiteConfig();

  return (
    <div className="flex flex-1 w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        {config.allowPublicRegistration ? <SignUpForm /> : <SignUpDisabled />}
      </div>
    </div>
  );
}

export default function RegistroPage() {
  return (
    <Suspense fallback={<RegistroFallback />}>
      <RegistroContent />
    </Suspense>
  );
}
