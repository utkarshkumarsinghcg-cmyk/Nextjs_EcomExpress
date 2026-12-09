import { RegisterFormClient } from "@/components/auth/RegisterFormClient";

export default async function RegisterPage({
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

  return <RegisterFormClient callbackUrl={safeCallback} />;
}
