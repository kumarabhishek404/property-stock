"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoadingBlock, RedirectBlock } from "@/components/motion/Motion";
import { useAuth } from "@/lib/auth";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !token) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, token, router, pathname]);

  if (loading) {
    return <LoadingBlock label="Loading your account…" />;
  }

  if (!token) {
    return <RedirectBlock label="Redirecting to sign in…" />;
  }

  return <>{children}</>;
}
