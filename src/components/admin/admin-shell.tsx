/**
 * Admin console chrome.
 *
 * The layout is the one every Korean forwarding back office uses — 몰테일,
 * 오마이집, 지니집 on the 배대지 side, Superbuy / Buyandship on the proxy-buy
 * side: a fixed left GNB grouped by pipeline stage, and a top bar carrying
 * search, the exchange rate the quotes are priced on, alerts and the operator.
 *
 *   ┌──────────┬──────────────────────────────────────────┐
 *   │ 좌측 GNB │ 상단바: 통합검색 · 환율 · 사이트 · 알림  │
 *   │  240px   ├──────────────────────────────────────────┤
 *   │          │ 본문 (max 1440px)                        │
 *   └──────────┴──────────────────────────────────────────┘
 */

import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Boxes,
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Menu,
  PackageSearch,
  PiggyBank,
  PieChart,
  Send,
  Settings,
  ShoppingBag,
  Store,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import { useState, type ComponentType, type ReactNode } from "react";

import { BrandLogo } from "@/components/brand";
import { AS_OF, USD_KRW, todoBoard } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** Red count bubble — the "처리 대기" badges every 배대지 GNB carries. */
  badgeKey?: string;
  exact?: boolean;
};

const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "현황",
    items: [
      { to: "/admin", label: "대시보드", icon: LayoutDashboard, exact: true },
      { to: "/admin/stats", label: "통계 분석", icon: PieChart },
    ],
  },
  {
    title: "구매 대행",
    items: [
      {
        to: "/admin/requests",
        label: "구매 요청 · 견적",
        icon: ShoppingBag,
        badgeKey: "quote",
      },
      { to: "/admin/stores", label: "스토어 · 금지품목", icon: Store },
    ],
  },
  {
    title: "웨어하우스",
    items: [
      {
        to: "/admin/inbound",
        label: "입고 · 검수",
        icon: PackageSearch,
        badgeKey: "hold",
      },
      {
        to: "/admin/shipments",
        label: "출고 · 합배송",
        icon: Send,
        badgeKey: "pack",
      },
      {
        to: "/admin/claims",
        label: "클레임 · 보상",
        icon: TriangleAlert,
        badgeKey: "claim",
      },
    ],
  },
  {
    title: "고객 · 정산",
    items: [
      { to: "/admin/members", label: "회원 · 예치금", icon: Users },
      { to: "/admin/payments", label: "결제 · 정산", icon: PiggyBank },
      {
        to: "/admin/support",
        label: "고객 문의",
        icon: LifeBuoy,
        badgeKey: "cs",
      },
    ],
  },
  {
    title: "운영",
    items: [
      { to: "/admin/promotions", label: "프로모션 · 배너", icon: Megaphone },
      { to: "/admin/settings", label: "요율 · 권한", icon: Settings },
    ],
  },
];

const badgeCounts = Object.fromEntries(
  todoBoard.map((item) => [item.key, item.count]),
) as Record<string, number>;

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <nav className="flex flex-col gap-5 px-3 py-4">
      {NAV.map((group) => (
        <div key={group.title}>
          <p className="px-3 pb-1.5 text-[10px] font-extrabold tracking-[0.12em] text-muted-foreground/80 uppercase">
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.exact
                ? pathname === item.to
                : pathname.startsWith(item.to);
              const badge = item.badgeKey ? badgeCounts[item.badgeKey] : 0;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-bold transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                    {badge > 0 && (
                      <span className="inline-flex min-w-[20px] justify-center rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-extrabold text-destructive-foreground tabular-nums">
                        {badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [mobileNav, setMobileNav] = useState(false);
  const alerts = todoBoard.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="min-h-screen bg-secondary/30">
      {/* 좌측 고정 GNB */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-border/70 bg-card lg:flex">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border/70 px-5">
          <BrandLogo />
          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-extrabold text-muted-foreground">
            ADMIN
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
        <div className="border-t border-border/70 px-5 py-3 text-[11px] text-muted-foreground">
          기준 시각 {AS_OF}
        </div>
      </aside>

      {/* 모바일 드로어 */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setMobileNav(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[264px] overflow-y-auto bg-card">
            <div className="flex h-14 items-center justify-between border-b border-border/70 px-4">
              <BrandLogo />
              <button type="button" onClick={() => setMobileNav(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <SidebarNav onNavigate={() => setMobileNav(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-[240px]">
        {/* 상단바 */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/70 bg-card/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            className="rounded-lg p-1.5 hover:bg-secondary lg:hidden"
            aria-label="메뉴 열기"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative hidden max-w-sm flex-1 md:block">
            <PackageSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="요청번호 · 송장번호 · 회원 · 상품 통합검색"
              className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-[13px] outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/25"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-[11px] font-bold xl:inline-flex">
              <Boxes className="h-3.5 w-3.5 text-muted-foreground" />
              적용 환율
              <span className="tabular-nums">
                $1 = {USD_KRW.toLocaleString("ko-KR")}원
              </span>
            </span>
            <a
              href="/"
              className="hidden items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary sm:inline-flex"
            >
              사이트 <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              className="relative rounded-lg p-2 hover:bg-secondary"
              aria-label="알림"
            >
              <Bell className="h-4 w-4" />
              {alerts > 0 && (
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-destructive" />
              )}
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-[11px] font-extrabold">
                운영
              </span>
              <span className="hidden text-[13px] font-bold sm:block">
                김운영
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
