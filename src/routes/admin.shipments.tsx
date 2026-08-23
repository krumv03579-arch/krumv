import { createFileRoute } from "@tanstack/react-router";
import { Boxes, PiggyBank, Plane, Scale } from "lucide-react";
import { useMemo, useState } from "react";

import {
  AdminPageHeader,
  BulkBar,
  Card,
  CardHead,
  ChipTabs,
  EmptyRow,
  Field,
  FilterBar,
  SearchInput,
  SelectInput,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import {
  SHIPMENT_STATUSES,
  countries,
  countryByCode,
  memberById,
  shipments,
  usdCompact,
  usdText,
  type ShipmentStatus,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/shipments")({
  component: ShipmentsPage,
});

function ShipmentsPage() {
  const [status, setStatus] = useState<ShipmentStatus | "all">("all");
  const [country, setCountry] = useState("all");
  const [carrier, setCarrier] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const carriers = useMemo(
    () => Array.from(new Set(shipments.map((item) => item.carrier))),
    [],
  );

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return shipments
      .filter((item) => (status === "all" ? true : item.status === status))
      .filter((item) => (country === "all" ? true : item.country === country))
      .filter((item) => (carrier === "all" ? true : item.carrier === carrier))
      .filter((item) =>
        query
          ? item.id.toLowerCase().includes(query) ||
            item.tracking.toLowerCase().includes(query) ||
            memberById[item.memberId].handle.toLowerCase().includes(query)
          : true,
      );
  }, [status, country, carrier, keyword]);

  const packing = shipments.filter((item) =>
    ["출고 요청", "패킹 중"].includes(item.status),
  ).length;
  const unpaid = shipments.filter(
    (item) => item.status === "배송비 결제 대기",
  ).length;
  const revenue = shipments.reduce((sum, item) => sum + item.shippingUsd, 0);
  const saved = shipments.reduce((sum, item) => sum + item.savedUsd, 0);

  const allChecked =
    filtered.length > 0 && filtered.every((row) => selected.includes(row.id));

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="출고 · 합배송"
        description="회원이 고른 보관 상품을 한 상자에 담아 내보냅니다. 실중량과 부피무게 중 큰 값으로 배송비를 매겨요."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="패킹 대기"
          value={`${packing}건`}
          sub="출고 요청 + 패킹 중"
          icon={Boxes}
        />
        <StatCard
          label="배송비 미결제"
          value={`${unpaid}건`}
          sub="결제 후 발송"
          icon={PiggyBank}
          tone="text-destructive"
        />
        <StatCard
          label="배송비 청구액"
          value={usdCompact(revenue)}
          sub={`${shipments.length}건 합계`}
          icon={Plane}
        />
        <StatCard
          label="합배송 절감액"
          value={usdCompact(saved)}
          sub="건별 발송 대비"
          icon={Scale}
        />
      </div>

      <FilterBar>
        <Field label="출고 상태">
          <SelectInput
            value={status}
            onChange={(value) => setStatus(value as ShipmentStatus | "all")}
            options={[
              { value: "all", label: "전체" },
              ...SHIPMENT_STATUSES.map((item) => ({
                value: item,
                label: item,
              })),
            ]}
          />
        </Field>
        <Field label="배송 국가">
          <SelectInput
            value={country}
            onChange={setCountry}
            options={[
              { value: "all", label: "전체 국가" },
              ...countries.map((item) => ({
                value: item.code,
                label: `${item.flag} ${item.name}`,
              })),
            ]}
          />
        </Field>
        <Field label="운송사">
          <SelectInput
            value={carrier}
            onChange={setCarrier}
            options={[
              { value: "all", label: "전체" },
              ...carriers.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="검색어" className="min-w-[240px] flex-1">
          <SearchInput
            value={keyword}
            onChange={setKeyword}
            placeholder="출고번호 · 송장번호 · 회원"
          />
        </Field>
      </FilterBar>

      <ChipTabs
        value={status}
        onChange={setStatus}
        size="sm"
        items={[
          { value: "all" as const, label: "전체", count: shipments.length },
          ...SHIPMENT_STATUSES.map((item) => ({
            value: item,
            label: item,
            count: shipments.filter((shipment) => shipment.status === item)
              .length,
          })),
        ]}
      />

      <Card>
        <BulkBar
          selected={selected.length}
          total={filtered.length}
          actions={["패킹 시작", "배송비 청구", "송장 발행", "인보이스 출력"]}
        />
        <TableWrap>
          <thead>
            <tr>
              <Th className="w-10">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={() =>
                    setSelected(allChecked ? [] : filtered.map((row) => row.id))
                  }
                  className="h-3.5 w-3.5 accent-[var(--primary)]"
                  aria-label="전체 선택"
                />
              </Th>
              <Th>출고번호</Th>
              <Th>회원</Th>
              <Th>국가</Th>
              <Th className="text-right">상품 수</Th>
              <Th className="text-right">박스</Th>
              <Th className="text-right">실중량</Th>
              <Th className="text-right">부피무게</Th>
              <Th className="text-right">청구 중량</Th>
              <Th className="text-right">배송비</Th>
              <Th className="text-right">절감액</Th>
              <Th className="text-right">신고가액</Th>
              <Th>운송사 / 송장</Th>
              <Th>요청일시</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <EmptyRow colSpan={15} label="조건에 맞는 출고건이 없어요." />
            )}
            {filtered.map((item) => {
              const member = memberById[item.memberId];
              const volumetricWins = item.volumetricG > item.realWeightG;
              return (
                <tr key={item.id} className="hover:bg-secondary/40">
                  <Td>
                    <input
                      type="checkbox"
                      checked={selected.includes(item.id)}
                      onChange={() =>
                        setSelected((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((value) => value !== item.id)
                            : [...prev, item.id],
                        )
                      }
                      className="h-3.5 w-3.5 accent-[var(--primary)]"
                      aria-label={`${item.id} 선택`}
                    />
                  </Td>
                  <Td className="font-bold">{item.id}</Td>
                  <Td className="whitespace-nowrap">{member.handle}</Td>
                  <Td className="whitespace-nowrap">
                    {countryByCode[item.country].flag}{" "}
                    {countryByCode[item.country].name}
                  </Td>
                  <Td className="text-right tabular-nums">{item.itemCount}</Td>
                  <Td className="text-right tabular-nums">{item.boxes}</Td>
                  <Td
                    className={cn(
                      "text-right tabular-nums",
                      volumetricWins ? "text-muted-foreground" : "font-bold",
                    )}
                  >
                    {item.realWeightG.toLocaleString("ko-KR")}g
                  </Td>
                  <Td
                    className={cn(
                      "text-right tabular-nums",
                      volumetricWins
                        ? "font-bold text-amber-600"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.volumetricG.toLocaleString("ko-KR")}g
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {item.chargeableG.toLocaleString("ko-KR")}g
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(item.shippingUsd)}
                  </Td>
                  <Td className="text-right tabular-nums text-emerald-600">
                    {item.savedUsd > 0 ? usdText(item.savedUsd) : "-"}
                  </Td>
                  <Td className="text-right tabular-nums text-muted-foreground">
                    {usdText(item.declaredUsd)}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {item.tracking ? (
                      <>
                        {item.carrier}
                        <span className="ml-1.5 tabular-nums">
                          {item.tracking}
                        </span>
                      </>
                    ) : (
                      <span className="text-muted-foreground/60">
                        {item.carrier} · 미발행
                      </span>
                    )}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {item.requestedAt}
                  </Td>
                  <Td>
                    <StatusBadge label={item.status} />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHead
            title="국가별 요율"
            description="웨어하우스 페이지에 공개된 표와 같은 값입니다"
          />
          <TableWrap compact>
            <thead>
              <tr>
                <Th>국가</Th>
                <Th>평균 소요</Th>
                <Th className="text-right">기본 0.5kg</Th>
                <Th className="text-right">추가 0.5kg당</Th>
                <Th className="text-right">2kg 예시</Th>
              </tr>
            </thead>
            <tbody>
              {countries.map((item) => (
                <tr key={item.code} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap font-bold">
                    {item.flag} {item.name}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {item.days}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {usdText(item.first)}
                  </Td>
                  <Td className="text-right tabular-nums text-muted-foreground">
                    {usdText(item.extra)}
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(item.first + item.extra * 3)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>

        <Card className="h-fit">
          <CardHead
            title="패킹 규칙"
            description="박스를 어떻게 싸느냐가 그대로 마진입니다"
          />
          <ul className="divide-y divide-border/50">
            {[
              {
                title: "부피무게를 먼저 계산",
                body: "가로×세로×높이 ÷ 6,000. 응원봉·LP처럼 가벼우면서 큰 상품은 부피무게로 청구됩니다.",
              },
              {
                title: "완충재는 최소로",
                body: "빈 공간을 채우면 박스가 커지고 부피무게가 올라갑니다. 작은 박스에 단단히.",
              },
              {
                title: "배터리는 분리 포장",
                body: "응원봉 배터리는 빼서 기내 규정에 맞게 따로 넣고 신고서에 적습니다.",
              },
              {
                title: "신고가액은 실결제액",
                body: "낮춰 적으면 분실 보상이 그 금액까지만 나오고, 통관에서 걸리면 반송됩니다.",
              },
            ].map((rule) => (
              <li key={rule.title} className="px-5 py-3">
                <p className="text-[13px] font-extrabold">{rule.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {rule.body}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
