import { createFileRoute } from "@tanstack/react-router";
import { Camera, PackageCheck, PackageSearch, Timer } from "lucide-react";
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
  Pagination,
  SearchInput,
  SelectInput,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import {
  INBOUND_STATUSES,
  countryByCode,
  inbounds,
  memberById,
  stores,
  storeByKey,
  type InboundStatus,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/inbound")({
  component: InboundPage,
});

const PAGE_SIZE = 12;

function InboundPage() {
  const [status, setStatus] = useState<InboundStatus | "all">("all");
  const [store, setStore] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return inbounds
      .filter((item) => (status === "all" ? true : item.status === status))
      .filter((item) => (store === "all" ? true : item.store === store))
      .filter((item) =>
        query
          ? item.id.toLowerCase().includes(query) ||
            item.title.toLowerCase().includes(query) ||
            item.domesticTracking.toLowerCase().includes(query) ||
            memberById[item.memberId].handle.toLowerCase().includes(query)
          : true,
      );
  }, [status, store, keyword]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const held = inbounds.filter((item) => item.status === "검수 보류").length;
  const waiting = inbounds.filter((item) => item.status === "입고 예정").length;
  const stored = inbounds.filter((item) =>
    ["입고 완료", "출고 대기"].includes(item.status),
  ).length;
  const photos = inbounds.reduce((sum, item) => sum + item.photos, 0);

  const allChecked =
    rows.length > 0 && rows.every((row) => selected.includes(row.id));

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="입고 · 검수"
        description="부천 물류센터에 도착한 상품을 검수하고 실측합니다. 실측 무게가 국제 배송비의 기준이 돼요."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="입고 예정"
          value={`${waiting}건`}
          sub="국내 송장 등록됨"
          icon={PackageSearch}
        />
        <StatCard
          label="검수 보류"
          value={`${held}건`}
          sub="회원 확인 필요"
          icon={PackageCheck}
          tone="text-destructive"
        />
        <StatCard
          label="보관 중"
          value={`${stored}건`}
          sub="출고 대기 포함"
          icon={PackageCheck}
        />
        <StatCard
          label="검수 사진"
          value={`${photos}장`}
          sub={`건당 평균 ${(photos / inbounds.length).toFixed(1)}장`}
          icon={Camera}
        />
      </div>

      <FilterBar>
        <Field label="입고 상태">
          <SelectInput
            value={status}
            onChange={(value) => {
              setStatus(value as InboundStatus | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              ...INBOUND_STATUSES.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="스토어">
          <SelectInput
            value={store}
            onChange={(value) => {
              setStore(value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체 스토어" },
              ...stores.map((item) => ({ value: item.key, label: item.name })),
            ]}
          />
        </Field>
        <Field label="검색어" className="min-w-[240px] flex-1">
          <SearchInput
            value={keyword}
            onChange={(value) => {
              setKeyword(value);
              setPage(1);
            }}
            placeholder="입고번호 · 국내 송장 · 상품 · 회원"
          />
        </Field>
      </FilterBar>

      <ChipTabs
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        size="sm"
        items={[
          { value: "all" as const, label: "전체", count: inbounds.length },
          ...INBOUND_STATUSES.map((item) => ({
            value: item,
            label: item,
            count: inbounds.filter((inbound) => inbound.status === item).length,
          })),
        ]}
      />

      <Card>
        <BulkBar
          selected={selected.length}
          total={filtered.length}
          actions={["입고 확정", "검수 사진 등록", "실측 입력", "출고 대기로"]}
        />
        <TableWrap>
          <thead>
            <tr>
              <Th className="w-10">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={() =>
                    setSelected(allChecked ? [] : rows.map((row) => row.id))
                  }
                  className="h-3.5 w-3.5 accent-[var(--primary)]"
                  aria-label="전체 선택"
                />
              </Th>
              <Th>입고번호</Th>
              <Th>요청번호</Th>
              <Th>회원 / 국가</Th>
              <Th>스토어</Th>
              <Th>상품</Th>
              <Th>국내 송장</Th>
              <Th>입고일시</Th>
              <Th className="text-right">실중량</Th>
              <Th className="text-right">규격 (cm)</Th>
              <Th className="text-right">부피무게</Th>
              <Th className="text-right">사진</Th>
              <Th className="text-right">보관</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <EmptyRow colSpan={14} label="조건에 맞는 입고건이 없어요." />
            )}
            {rows.map((item) => {
              const member = memberById[item.memberId];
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
                  <Td className="whitespace-nowrap text-primary">
                    {item.requestId}
                  </Td>
                  <Td className="whitespace-nowrap">
                    {member.handle}
                    <span className="ml-1.5 text-muted-foreground">
                      {countryByCode[member.country].flag}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {storeByKey[item.store].name}
                  </Td>
                  <Td className="max-w-[220px]">
                    <p className="truncate">{item.title}</p>
                    {item.issue && (
                      <p className="truncate text-[11px] font-semibold text-destructive">
                        {item.issue}
                      </p>
                    )}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {item.domesticTracking}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {item.arrivedAt}
                  </Td>
                  <Td className="text-right font-semibold tabular-nums">
                    {item.weightG.toLocaleString("ko-KR")}g
                  </Td>
                  <Td className="whitespace-nowrap text-right text-muted-foreground tabular-nums">
                    {item.size.join(" × ")}
                  </Td>
                  <Td
                    className={cn(
                      "text-right tabular-nums",
                      item.volumetricG > item.weightG
                        ? "font-bold text-amber-600"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.volumetricG.toLocaleString("ko-KR")}g
                  </Td>
                  <Td className="text-right tabular-nums">{item.photos}</Td>
                  <Td
                    className={cn(
                      "text-right tabular-nums",
                      item.storageDaysLeft < 60
                        ? "font-bold text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    D-{item.storageDaysLeft}
                  </Td>
                  <Td>
                    <StatusBadge label={item.status} />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        <Pagination page={current} pageCount={pageCount} onChange={setPage} />
      </Card>

      <Card>
        <CardHead
          title="검수 기준"
          description="입고 사진과 실측값이 나중의 클레임을 가릅니다"
        />
        <ul className="grid gap-3 px-5 py-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "실중량 · 부피무게 동시 기록",
              body: "항공 운임은 둘 중 큰 값으로 매겨집니다. 규격을 안 재면 출고 때 배송비가 어긋나요.",
            },
            {
              title: "개봉 전 외박스 사진",
              body: "운송사 파손 클레임은 도착 상태 사진이 있어야 접수됩니다.",
            },
            {
              title: "옵션 · 구성품 대조",
              body: "요청서의 옵션과 다르면 바로 검수 보류로 돌리고 회원에게 확인합니다.",
            },
            {
              title: "항공 제한 품목 표시",
              body: "배터리·인화성 제품은 이 단계에서 걸러야 통관에서 막히지 않습니다.",
            },
          ].map((rule) => (
            <li
              key={rule.title}
              className="rounded-xl border border-border/70 p-3.5"
            >
              <p className="text-[13px] font-extrabold">{rule.title}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                {rule.body}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
