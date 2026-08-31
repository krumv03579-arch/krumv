import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { ActivityProvider } from "../components/activity-provider";
import { AuthProvider } from "../components/auth-provider";
import { SearchProvider } from "../components/search-dialog";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { Toaster } from "../components/ui/sonner";

const TITLE = "deluxta — 한국 쇼핑몰 해외 구매대행";
const DESCRIPTION =
  "한국 계좌 없이도 결제부터 구매, 웨어하우스 보관과 합배송까지 한 곳에서 해결하세요.";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow text-muted-foreground">404</p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.02em]">
          찾으시는 페이지가 없어요
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          주소가 바뀌었거나 판매가 종료된 상품일 수 있어요. 홈에서 다시 시작해
          보세요.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          홈으로 가기
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-extrabold tracking-[-0.02em]">
          화면을 불러오지 못했어요
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          잠시 후 다시 시도하거나 홈으로 이동해 주세요.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            다시 시도
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-border bg-background px-5 py-2.5 text-sm font-bold transition-colors hover:bg-secondary"
          >
            홈으로 가기
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { name: "theme-color", content: "#ffffff" },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { property: "og:image", content: "/img/deluxta-logo.png" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESCRIPTION },
        { name: "twitter:image", content: "/img/deluxta-logo.png" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        {
          rel: "stylesheet",
          href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css",
        },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // The admin console and the platform layout sample bring their own chrome.
  const hasOwnChrome = useRouterState({
    select: (state) =>
      state.location.pathname.startsWith("/admin") ||
      state.location.pathname.startsWith("/platform"),
  });

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ActivityProvider>
          <SearchProvider>
            <div className="flex min-h-screen flex-col bg-background font-sans">
              {!hasOwnChrome && <SiteHeader />}
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <div className="flex-1">
                <Outlet />
              </div>
              {!hasOwnChrome && <SiteFooter />}
            </div>
            <Toaster position="bottom-center" />
          </SearchProvider>
        </ActivityProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
