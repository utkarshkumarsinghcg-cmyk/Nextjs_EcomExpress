import { isGoogleProviderConfigured } from "@/auth";
import { LoginFormClient } from "@/components/auth/LoginFormClient";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const sp = await searchParams;
  const rawCallback = sp.callbackUrl ?? "/";
  const safeCallback =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";

  return (
    <LoginFormClient
      callbackUrl={safeCallback}
      googleEnabled={isGoogleProviderConfigured}
    />
  );
}
