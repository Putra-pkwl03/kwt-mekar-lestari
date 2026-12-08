"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { ADMIN_SESSION_KEY } from "@/lib/api";

function subscribeToSession(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("kwt-auth-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("kwt-auth-change", callback);
  };
}

function getSessionSnapshot() {
  return Boolean(sessionStorage.getItem(ADMIN_SESSION_KEY));
}

function getServerSnapshot() {
  return false;
}

export function AdminGate({ children }: { children: React.ReactNode }) {
  const isAdmin = useSyncExternalStore(subscribeToSession, getSessionSnapshot, getServerSnapshot);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isAdmin) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isAdmin, pathname, router]);

  if (!isAdmin) return <main className="auth-loading"><span className="loading-orbit" />Memeriksa akses pengurus</main>;
  return children;
}