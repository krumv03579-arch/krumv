import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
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
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import {
  byCountry,
  byStore,
  requests,
  revenueTrend,
  storeByKey,
  usdCompact,
  usdText,
  weightBuckets,
} from "@/lib/admin-data";

export const Route = createFileRoute("/admin/stats")({
  component: StatsPage,
});

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--muted-foreground)",
];

const RANGES = [
  { value: "7", label: "7일" },
  { value: "14", label: "14일" },
  { value: "30", label: "30일" },
];

function StatsPage() {
  const [range, setRange] = useState("30");
  const trend = revenueTrend.slice(-Number(range));

  const gross = trend.reduce((sum, item) => sum + item.gross, 0);
  const revenue = trend.reduce((sum, item) => sum + item.revenue, 0);
  const count = trend.reduce((sum, item) => sum + item.requests, 0);

  const topItems = Object.entries(
    requests.reduce<
      Record<string, { count: number; usd: number; store: string }>
    >((acc, request) => {
      const current = acc[request.title] ?? {
        count: 0,
        usd: 0,
        store: request.store,
      };
      current.count += request.qty;
      current.usd += request.totalUsd;
      acc[request.title] = current;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1].usd - a[1].usd)
    .slice(0, 10);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="통계 분석"
        description="국가·스토어·무게 구간을 나눠 봅니다. 어디서 마진이 나오고 어디서 새는지 보는 화면이에요."
        action={<ChipTabs value={range} onChange={setRange} items={RANGES} />}
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHead
            title="취급액 · 수수료 수익 · 요청 건수"
            description={`최근 ${range}일 · 취급 ${usdCompact(gross)} · 수익 ${usdCompact(revenue)} · 요청 ${count.toLocaleString("ko-KR")}건`}
          />
          <div className="h-[300px] px-2 py-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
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
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tickFormatter={(value: number) =>
                    `$${Math.round(value / 1000)}k`
                  }
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="gross"
                  name="취급액"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="수수료 수익"
                  stroke="var(--chart-3)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="requests"
                  name="요청 건수"
                  stroke="var(--chart-4)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHead
            title="스토어 비중"
            description="어느 쇼핑몰을 대신 사는지"
          />
          <div className="h-[300px] px-2 py-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStore}
                  dataKey="gross"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                >
                  {byStore.map((entry, index) => (
                    <Cell
                      key={entry.key}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => usdText(value)}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <CardHead
          title="국가별 실적"
          description="평균 중량과 클레임률이 함께 보여야 어느 나라를 키울지 판단할 수 있어요"
        />
        <div className="h-[260px] px-2 py-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCountry}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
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
                cursor={{ fill: "var(--secondary)" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                  fontSize: 12,
                }}
                formatter={(value: number) => [usdText(value), "취급액"]}
              />
              <Bar dataKey="gross" radius={[6, 6, 0, 0]}>
                {byCountry.map((entry, index) => (
                  <Cell key={entry.code} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <TableWrap>
          <thead>
            <tr>
              <Th>국가</Th>
              <Th className="text-right">취급액</Th>
              <Th className="text-right">출고</Th>
              <Th className="text-right">평균 중량</Th>
              <Th className="text-right">클레임률</Th>
            </tr>
          </thead>
          <tbody>
            {byCountry.map((country) => (
              <tr key={country.code} className="hover:bg-secondary/40">
                <Td className="font-bold">
                  {country.flag} {country.name}
                </Td>
                <Td className="text-right tabular-nums">
                  {usdText(country.gross)}
                </Td>
                <Td className="text-right tabular-nums">{country.shipments}</Td>
                <Td className="text-right tabular-nums">
                  {country.avgWeightG.toLocaleString("ko-KR")}g
                </Td>
                <Td className="text-right tabular-nums text-muted-foreground">
                  {country.claimPct}%
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHead
            title="요청 상품 순위"
            description="최근 청구액 기준 TOP 10"
          />
          <TableWrap compact>
            <thead>
              <tr>
                <Th className="w-10">#</Th>
                <Th>상품</Th>
                <Th>스토어</Th>
                <Th className="text-right">수량</Th>
                <Th className="text-right">청구액</Th>
              </tr>
            </thead>
            <tbody>
              {topItems.map(([title, item], index) => (
                <tr key={title} className="hover:bg-secondary/40">
                  <Td className="font-black text-muted-foreground tabular-nums">
                    {index + 1}
                  </Td>
                  <Td className="max-w-[260px] truncate font-semibold">
                    {title}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {storeByKey[item.store as keyof typeof storeByKey].name}
                  </Td>
                  <Td className="text-right tabular-nums">{item.count}</Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(item.usd)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>

        <Card className="h-fit">
          <CardHead
            title="무게 구간별 출고"
            description="항공 운임은 0.5kg 단위라 무게 분포가 곧 마진입니다"
          />
          <TableWrap compact>
            <thead>
              <tr>
                <Th>구간</Th>
                <Th>비중</Th>
                <Th className="text-right">평균 배송비</Th>
              </tr>
            </thead>
            <tbody>
              {weightBuckets.map((bucket) => (
                <tr key={bucket.bucket} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap font-bold">
                    {bucket.bucket}
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(bucket.share / 35) * 100}%` }}
                        />
                      </div>
                      <span className="tabular-nums text-muted-foreground">
                        {bucket.share}%
                      </span>
                    </div>
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(bucket.avgUsd)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      </div>
    </div>
  );
}
