import { LoginForm } from "@/components/auth/login-form";
import {
  ACCOUNT_DEACTIVATED_MESSAGE,
  ACCOUNT_DEACTIVATED_PARAM,
} from "@/lib/auth/account-status";
import { Suspense } from "react";

type LoginPageProps = {
  searchParams: Promise<{ error?: string; message?: string }>;
};

function LoginFallback() {
  return (
    <div className="flex flex-1 w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm h-80 rounded-xl border bg-muted/30 animate-pulse" />
    </div>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const deactivated =
    params.error === ACCOUNT_DEACTIVATED_PARAM
      ? decodeURIComponent(params.message ?? ACCOUNT_DEACTIVATED_MESSAGE)
      : undefined;

  return (
    <div className="flex flex-1 w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm deactivatedMessage={deactivated} />
      </div>
    </div>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
