import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Boxes,
  Coins,
  CreditCard,
  Send,
  ShoppingBag,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  AdminPageHeader,
  Card,
  CardHead,
  ChipTabs,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import {
  AS_OF,
  byCountry,
  byStore,
  countryByCode,
  inbounds,
  krwText,
  memberById,
  requests,
  revenueTrend,
  shipments,
  stamp,
  storeByKey,
  todaySummary,
  todoBoard,
  usdCompact,
  usdText,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const RANGES = [
  { value: "7", label: "최근 7일" },
  { value: "14", label: "최근 14일" },
  { value: "30", label: "최근 30일" },
];

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function AdminDashboard() {
  const [range, setRange] = useState("30");
  const trend = revenueTrend.slice(-Number(range));

  const recent = [...requests]
    .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime())
    .slice(0, 8);

  const expiring = [...inbounds]
    .filter((item) => item.status !== "폐기 예정")
    .sort((a, b) => a.storageDaysLeft - b.storageDaysLeft)
    .slice(0, 5);

  const topCountries = byCountry.slice(0, 6);
  const maxGross = topCountries[0]?.gross ?? 1;

  const consolidationSaved = shipments.reduce(
    (sum, shipment) => sum + shipment.savedUsd,
    0,
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="대시보드"
        description={`${AS_OF} 기준 · 구매 요청부터 합배송 출고까지의 처리 현황입니다.`}
        action={<ChipTabs value={range} onChange={setRange} items={RANGES} />}
      />

      {/* 처리해야 할 일 — 파이프라인 순서 그대로 */}
      <Card className="p-4">
        <div className="flex items-center gap-2 pb-3">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <h2 className="text-[15px] font-extrabold tracking-[-0.01em]">
            오늘 처리할 업무
          </h2>
          <span className="text-xs text-muted-foreground">
            구매 요청 → 입고 → 출고 순서입니다
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
          {todoBoard.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className="rounded-xl border border-border/70 bg-background px-3 py-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <p className="truncate text-[12px] font-bold text-muted-foreground">
                {item.label}
              </p>
              <p
                className={cn(
                  "mt-1 text-[22px] font-black tabular-nums",
                  item.count > 0
                    ? "text-foreground"
                    : "text-muted-foreground/50",
                )}
              >
                {item.count}
              </p>
              {item.hint && (
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">
                  {item.hint}
                </p>
              )}
            </Link>
          ))}
        </div>
      </Card>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="오늘 취급액"
          value={usdCompact(todaySummary.grossUsd)}
          changePct={todaySummary.grossChangePct}
          sub="상품가 + 배송비"
          icon={Coins}
        />
        <StatCard
          label="구매 요청"
          value={`${todaySummary.requestCount}건`}
          changePct={todaySummary.requestChangePct}
          sub="처리 대기 포함"
          icon={ShoppingBag}
        />
        <StatCard
          label="수수료 수익"
          value={usdCompact(todaySummary.revenueUsd)}
          changePct={todaySummary.revenueChangePct}
          sub="대행 수수료 합계"
          icon={Coins}
        />
        <StatCard
          label="출고"
          value={`${todaySummary.shipmentsOut}건`}
          changePct={todaySummary.shipmentChangePct}
          sub="발송 이후"
          icon={Send}
        />
        <StatCard
          label="PG 수수료"
          value={usdCompact(todaySummary.pgFeeUsd)}
          changePct={todaySummary.pgFeeChangePct}
          sub="PayPal · Stripe"
          icon={CreditCard}
        />
        <StatCard
          label="신규 회원"
          value={`${todaySummary.newMembers}명`}
          changePct={todaySummary.newMemberChangePct}
          sub="전일 대비"
          icon={UserPlus}
        />
      </div>

      {/* 추이 + 스토어 */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHead
            title="취급액 · 수수료 수익"
            description={`${range}일간 결제된 금액과 그중 우리 몫`}
          />
          <div className="h-[280px] px-2 py-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="grossFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--chart-1)"
                      stopOpacity={0.28}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--chart-1)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tickFormatter={(value: number) =>
                    `$${Math.round(value / 1000)}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                    fontSize: 12,
                  }}
                  formatter={(value: number, name) => [
                    usdText(value),
                    name === "gross" ? "취급액" : "수수료 수익",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="gross"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#grossFill)"
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--chart-3)"
                  strokeWidth={2}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHead
            title="스토어별 취급액"
            description="어느 쇼핑몰을 대신 사고 있는지"
          />
          <div className="h-[280px] px-2 py-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byStore}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) =>
                    `$${Math.round(value / 1000)}k`
                  }
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={92}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--secondary)" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [usdText(value), "취급액"]}
                />
                <Bar dataKey="gross" radius={[0, 6, 6, 0]}>
                  {byStore.map((store, index) => (
                    <Cell
                      key={store.key}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* 국가 + 보관 만료 */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="h-fit xl:col-span-2">
          <CardHead
            title="국가별 취급액"
            description="최근 30일 · 배송 국가 기준"
            action={
              <Link
                to="/admin/stats"
                className="text-[12px] font-bold text-muted-foreground hover:text-foreground"
              >
                전체 통계
              </Link>
            }
          />
          <ul className="divide-y divide-border/50">
            {topCountries.map((country) => (
              <li
                key={country.code}
                className="flex items-center gap-3 px-5 py-3"
              >
                <span className="text-lg">{country.flag}</span>
                <span className="w-16 shrink-0 text-[13px] font-bold">
                  {country.name}
                </span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(country.gross / maxGross) * 100}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right text-[13px] font-bold tabular-nums">
                  {usdCompact(country.gross)}
                </span>
                <span className="hidden w-20 shrink-0 text-right text-[12px] text-muted-foreground tabular-nums sm:block">
                  {country.shipments}건
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <p className="text-xs font-bold text-muted-foreground">
              합배송으로 아낀 배송비
            </p>
            <p className="mt-2 text-[26px] font-black tabular-nums">
              {usdText(consolidationSaved)}
            </p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              건별 발송 대비 · 진행 중인 {shipments.length}건 기준
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-secondary/70 px-3 py-2 text-[12px]">
              <Boxes className="h-3.5 w-3.5 text-primary" />
              평균{" "}
              <strong className="tabular-nums">
                {(
                  shipments.reduce((s, item) => s + item.itemCount, 0) /
                  shipments.length
                ).toFixed(1)}
              </strong>
              개 상품을 한 상자로
            </div>
          </Card>

          <Card>
            <CardHead
              title="무료 보관 만료 임박"
              description="입고일로부터 12개월"
            />
            <ul className="divide-y divide-border/50">
              {expiring.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 px-5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {memberById[item.memberId].handle} · {item.id}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-[13px] font-bold tabular-nums",
                      item.storageDaysLeft < 60
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    D-{item.storageDaysLeft}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* 최근 구매 요청 */}
      <Card>
        <CardHead
          title="최근 구매 요청"
          action={
            <Link
              to="/admin/requests"
              className="text-[12px] font-bold text-muted-foreground hover:text-foreground"
            >
              전체 보기
            </Link>
          }
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>요청번호</Th>
              <Th>접수일시</Th>
              <Th>회원</Th>
              <Th>국가</Th>
              <Th>스토어</Th>
              <Th>상품</Th>
              <Th>방식</Th>
              <Th className="text-right">상품가</Th>
              <Th className="text-right">청구액</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {recent.map((request) => {
              const member = memberById[request.memberId];
              return (
                <tr key={request.id} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap font-bold text-primary">
                    {request.id}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {stamp(request.requestedAt)}
                  </Td>
                  <Td className="whitespace-nowrap">{member.handle}</Td>
                  <Td className="whitespace-nowrap">
                    {countryByCode[member.country].flag}{" "}
                    {countryByCode[member.country].name}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {storeByKey[request.store].name}
                  </Td>
                  <Td className="max-w-[260px] truncate">{request.title}</Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {request.type === "instant" ? "즉시 결제" : "수동 구매"}
                  </Td>
                  <Td className="whitespace-nowrap text-right text-muted-foreground tabular-nums">
                    {krwText(request.itemKrw)}
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(request.totalUsd)}
                  </Td>
                  <Td>
                    <StatusBadge label={request.status} />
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
