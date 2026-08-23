import { createFileRoute } from "@tanstack/react-router";
import { Ban, Clock, Store as StoreIcon, TriangleAlert } from "lucide-react";

import {
  AdminPageHeader,
  Card,
  CardHead,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import { StoreLogo } from "@/components/shop/store-logo";
import { products } from "@/lib/shop-data";
import {
  byStore,
  requests,
  restrictedItems,
  storeByKey,
  storeOps,
  usdCompact,
  usdText,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/stores")({
  component: StoresPage,
});

function StoresPage() {
  const avgLead =
    Math.round(
      (storeOps.reduce((sum, item) => sum + item.leadHours, 0) /
        storeOps.length) *
        10,
    ) / 10;
  const avgFail =
    Math.round(
      (storeOps.reduce((sum, item) => sum + item.failPct, 0) /
        storeOps.length) *
        10,
    ) / 10;
  const banned = restrictedItems.filter((item) => item.level === "금지").length;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="스토어 · 금지품목"
        description="어느 쇼핑몰을 어떤 계정으로 대신 사는지, 그리고 접수 단계에서 걸러야 할 품목입니다."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="취급 스토어"
          value={`${storeOps.length}곳`}
          sub="사이트에 노출 중"
          icon={StoreIcon}
        />
        <StatCard
          label="평균 구매 소요"
          value={`${avgLead}시간`}
          sub="결제 → 주문 완료"
          icon={Clock}
        />
        <StatCard
          label="평균 실패율"
          value={`${avgFail}%`}
          sub="품절 · 옵션 불일치"
          icon={TriangleAlert}
          tone="text-amber-600"
        />
        <StatCard
          label="반입 금지 품목"
          value={`${banned}종`}
          sub="접수 단계에서 거절"
          icon={Ban}
          tone="text-destructive"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {storeOps.map((ops) => {
          const store = storeByKey[ops.key];
          const stats = byStore.find((item) => item.key === ops.key);
          const count = requests.filter(
            (request) => request.store === ops.key,
          ).length;
          return (
            <Card key={ops.key} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <StoreLogo store={ops.key} className="h-6" />
                  <div>
                    <p className="text-[15px] font-extrabold tracking-[-0.01em]">
                      {store.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {store.blurb}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset",
                    ops.failPct > 10
                      ? "bg-rose-50 text-rose-600 ring-rose-100"
                      : "bg-emerald-50 text-emerald-600 ring-emerald-100",
                  )}
                >
                  실패 {ops.failPct}%
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-secondary/70 py-2">
                  <dt className="text-[10px] font-bold text-muted-foreground">
                    요청
                  </dt>
                  <dd className="text-[15px] font-black tabular-nums">
                    {count}
                  </dd>
                </div>
                <div className="rounded-lg bg-secondary/70 py-2">
                  <dt className="text-[10px] font-bold text-muted-foreground">
                    취급액
                  </dt>
                  <dd className="text-[15px] font-black tabular-nums">
                    {stats ? usdCompact(stats.gross) : "-"}
                  </dd>
                </div>
                <div className="rounded-lg bg-secondary/70 py-2">
                  <dt className="text-[10px] font-bold text-muted-foreground">
                    소요
                  </dt>
                  <dd className="text-[15px] font-black tabular-nums">
                    {ops.leadHours}h
                  </dd>
                </div>
              </dl>

              <dl className="mt-3 space-y-1 text-[12px]">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">구매 계정</dt>
                  <dd className="font-semibold">{ops.account}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">결제</dt>
                  <dd className="font-semibold">{ops.payment}</dd>
                </div>
              </dl>

              <p className="mt-3 rounded-lg bg-secondary/60 px-2.5 py-2 text-[11px] text-muted-foreground">
                {ops.note}
              </p>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHead
          title="반입 제한 품목"
          description="요청 접수 단계에서 자동으로 걸러 결제까지 가지 않게 합니다"
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>품목</Th>
              <Th>기준</Th>
              <Th className="text-right">구분</Th>
            </tr>
          </thead>
          <tbody>
            {restrictedItems.map((item) => (
              <tr key={item.item} className="hover:bg-secondary/40">
                <Td className="whitespace-nowrap font-bold">{item.item}</Td>
                <Td className="text-muted-foreground">{item.rule}</Td>
                <Td className="text-right">
                  <StatusBadge label={item.level} />
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>

      <Card>
        <CardHead
          title="사이트 노출 상품"
          description="스토어 페이지에 큐레이션해 둔 상품입니다 — 가격은 스토어 기준으로 갱신됩니다"
          action={
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
            >
              가격 일괄 갱신
            </button>
          }
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>상품코드</Th>
              <Th>스토어</Th>
              <Th>브랜드</Th>
              <Th>상품명</Th>
              <Th className="text-right">판매가</Th>
              <Th className="text-right">정가</Th>
              <Th className="text-right">할인</Th>
            </tr>
          </thead>
          <tbody>
            {products.slice(0, 12).map((product) => {
              const rate = product.listPrice
                ? Math.round((1 - product.price / product.listPrice) * 100)
                : null;
              return (
                <tr key={product.id} className="hover:bg-secondary/40">
                  <Td className="font-bold">{product.id}</Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {storeByKey[product.store].name}
                  </Td>
                  <Td className="whitespace-nowrap">{product.brand}</Td>
                  <Td className="max-w-[360px] truncate">{product.title}</Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(product.price)}
                  </Td>
                  <Td className="text-right tabular-nums text-muted-foreground">
                    {product.listPrice ? usdText(product.listPrice) : "-"}
                  </Td>
                  <Td className="text-right font-bold tabular-nums text-destructive">
                    {rate ? `${rate}%` : "-"}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
