import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { useAuth } from "@/components/auth-provider";
import { BrandLogo } from "@/components/brand";

export const Route = createFileRoute("/admin")({
  // The console reads the browser-local session, so it renders on the client.
  ssr: false,
  head: () => ({
    meta: [
      { title: "관리자 — deluxta" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <Gate>
        <p className="text-sm text-muted-foreground">
          관리자 정보를 확인하는 중…
        </p>
      </Gate>
    );
  }

  // Accounts live in localStorage at this stage, so there is no role to read
  // yet: any signed-in account opens the console. When the backend lands, the
  // operator-role check belongs right here and nowhere else.
  if (!user) {
    return (
      <Gate>
        <ShieldCheck className="mx-auto h-8 w-8 text-primary" />
        <h1 className="mt-4 text-xl font-extrabold tracking-[-0.02em]">
          관리자 로그인이 필요해요
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          운영자 계정으로 로그인하면 구매 요청·입고·출고 화면을 볼 수 있어요.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          로그인하러 가기
        </Link>
      </Gate>
    );
  }

  return (
    <AdminShell>
      {/* Required: nested admin routes render here. */}
      <Outlet />
    </AdminShell>
  );
}

function Gate({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="max-w-sm text-center">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
