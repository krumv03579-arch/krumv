import { createFileRoute } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useMemo, useState } from "react";

import {
  AdminPageHeader,
  BulkBar,
  Card,
  ChipTabs,
  EmptyRow,
  Field,
  FilterBar,
  Pagination,
  SearchInput,
  SelectInput,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import {
  NOW,
  REQUEST_STATUSES,
  countryByCode,
  feePolicy,
  krwText,
  memberById,
  requests,
  stamp,
  storeByKey,
  stores,
  toUsd,
  usdText,
  type PurchaseRequest,
  type RequestStatus,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/requests")({
  component: RequestsPage,
});

const PAGE_SIZE = 12;

const PERIODS = [
  { value: "3", label: "3일" },
  { value: "7", label: "7일" },
  { value: "14", label: "14일" },
  { value: "0", label: "전체" },
];

function ageInDays(request: PurchaseRequest) {
  return Math.floor((NOW.getTime() - request.requestedAt.getTime()) / 86400000);
}

function RequestsPage() {
  const [status, setStatus] = useState<RequestStatus | "all">("all");
  const [period, setPeriod] = useState("14");
  const [store, setStore] = useState("all");
  const [type, setType] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState<PurchaseRequest | null>(null);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return requests
      .filter((item) => (status === "all" ? true : item.status === status))
      .filter((item) =>
        period === "0" ? true : ageInDays(item) < Number(period),
      )
      .filter((item) => (store === "all" ? true : item.store === store))
      .filter((item) => (type === "all" ? true : item.type === type))
      .filter((item) =>
        query
          ? item.id.toLowerCase().includes(query) ||
            item.title.toLowerCase().includes(query) ||
            memberById[item.memberId].handle.toLowerCase().includes(query)
          : true,
      )
      .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime());
  }, [status, period, store, type, keyword]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const billed = filtered.reduce((sum, item) => sum + item.totalUsd, 0);
  const allChecked =
    rows.length > 0 && rows.every((row) => selected.includes(row.id));

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="구매 요청 · 견적"
        description="회원이 올린 상품 링크를 확인해 견적을 보내고, 결제된 건을 대신 주문합니다."
      />

      <FilterBar>
        <Field label="처리 상태">
          <SelectInput
            value={status}
            onChange={(value) => {
              setStatus(value as RequestStatus | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              ...REQUEST_STATUSES.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="접수 기간">
          <SelectInput
            value={period}
            onChange={(value) => {
              setPeriod(value);
              setPage(1);
            }}
            options={PERIODS}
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
        <Field label="구매 방식">
          <SelectInput
            value={type}
            onChange={(value) => {
              setType(value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              { value: "instant", label: "즉시 결제" },
              { value: "manual", label: "수동 구매" },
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
            placeholder="요청번호 · 상품명 · 회원"
          />
        </Field>
      </FilterBar>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChipTabs
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          size="sm"
          items={[
            { value: "all" as const, label: "전체", count: requests.length },
            ...REQUEST_STATUSES.map((item) => ({
              value: item,
              label: item,
              count: requests.filter((request) => request.status === item)
                .length,
            })),
          ]}
        />
        <p className="text-[12px] text-muted-foreground">
          조회 청구액 합계{" "}
          <strong className="text-foreground tabular-nums">
            {usdText(billed)}
          </strong>
        </p>
      </div>

      <Card>
        <BulkBar
          selected={selected.length}
          total={filtered.length}
          actions={["견적 발송", "결제 요청", "대리구매 완료", "품절 처리"]}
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
              <Th>요청번호</Th>
              <Th>접수일시</Th>
              <Th>회원 / 국가</Th>
              <Th>스토어</Th>
              <Th>상품 · 옵션</Th>
              <Th className="text-right">수량</Th>
              <Th>방식</Th>
              <Th className="text-right">상품가(원)</Th>
              <Th className="text-right">수수료</Th>
              <Th className="text-right">청구액</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <EmptyRow colSpan={12} label="조건에 맞는 요청이 없어요." />
            )}
            {rows.map((request) => {
              const member = memberById[request.memberId];
              return (
                <tr
                  key={request.id}
                  onClick={() => setDetail(request)}
                  className="cursor-pointer hover:bg-secondary/40"
                >
                  <Td>
                    <input
                      type="checkbox"
                      checked={selected.includes(request.id)}
                      onChange={() =>
                        setSelected((prev) =>
                          prev.includes(request.id)
                            ? prev.filter((value) => value !== request.id)
                            : [...prev, request.id],
                        )
                      }
                      onClick={(event) => event.stopPropagation()}
                      className="h-3.5 w-3.5 accent-[var(--primary)]"
                      aria-label={`${request.id} 선택`}
                    />
                  </Td>
                  <Td className="whitespace-nowrap font-bold text-primary">
                    {request.id}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {stamp(request.requestedAt)}
                  </Td>
                  <Td className="whitespace-nowrap">
                    {member.handle}
                    <span className="ml-1.5 text-muted-foreground">
                      {countryByCode[member.country].flag}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {storeByKey[request.store].name}
                  </Td>
                  <Td className="max-w-[220px]">
                    <p className="truncate">{request.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {request.option}
                    </p>
                  </Td>
                  <Td className="text-right tabular-nums">{request.qty}</Td>
                  <Td className="whitespace-nowrap">
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1 ring-inset",
                        request.type === "instant"
                          ? "bg-primary/10 text-primary ring-primary/20"
                          : "bg-secondary text-muted-foreground ring-border",
                      )}
                    >
                      {feePolicy[request.type].label}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap text-right text-muted-foreground tabular-nums">
                    {krwText(request.itemKrw)}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {usdText(request.feeUsd)}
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
        <Pagination page={current} pageCount={pageCount} onChange={setPage} />
      </Card>

      {detail && (
        <RequestDetail request={detail} onClose={() => setDetail(null)} />
      )}
    </div>
  );
}

/** 견적서 그대로 — 상품가·국내배송비·수수료를 나눠 보여줍니다. */
function RequestDetail({
  request,
  onClose,
}: {
  request: PurchaseRequest;
  onClose: () => void;
}) {
  const member = memberById[request.memberId];
  const country = countryByCode[member.country];
  const policy = feePolicy[request.type];

  const steps = [
    { label: "요청 접수", done: true },
    {
      label: "견적 발송",
      done: request.status !== "견적 대기",
    },
    {
      label: "결제 완료",
      done: ["결제 완료", "구매 진행", "구매 완료"].includes(request.status),
    },
    {
      label: "대리 구매",
      done: ["구매 진행", "구매 완료"].includes(request.status),
    },
    { label: "웨어하우스 입고", done: request.status === "구매 완료" },
  ];

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-foreground/30" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col bg-card shadow-[var(--shadow-pop)]">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold text-muted-foreground">
              구매 요청
            </p>
            <h2 className="text-[17px] font-black tracking-[-0.02em]">
              {request.id}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={request.status} />
            <span className="text-[12px] text-muted-foreground">
              {storeByKey[request.store].name} · {stamp(request.requestedAt)}
            </span>
          </div>

          <section>
            <h3 className="text-[13px] font-extrabold">요청 상품</h3>
            <div className="mt-2 rounded-xl border border-border/70 p-3">
              <p className="text-[13px] font-bold">{request.title}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                옵션 {request.option} · 수량 {request.qty}개
              </p>
              {request.storeOrderNo && (
                <p className="mt-2 text-[12px]">
                  스토어 주문번호{" "}
                  <strong className="tabular-nums">
                    {request.storeOrderNo}
                  </strong>
                </p>
              )}
            </div>
          </section>

          <section className="rounded-xl bg-secondary/60 p-4 text-[13px]">
            <Row label="상품 금액" value={krwText(request.itemKrw)} />
            <Row
              label="한국 내 배송비"
              value={
                request.domesticKrw === 0
                  ? "무료"
                  : krwText(request.domesticKrw)
              }
            />
            <Row
              label={`환산 (＄1 = ${(1342.5).toLocaleString("ko-KR")}원)`}
              value={usdText(toUsd(request.itemKrw + request.domesticKrw))}
              muted
            />
            <div className="my-2 border-t border-border/70" />
            <Row
              label={`대행 수수료 · ${policy.ratePct}%${policy.flatUsd ? ` + $${policy.flatUsd}` : ""} (최소 $${policy.minUsd})`}
              value={usdText(request.feeUsd)}
            />
            <div className="my-2 border-t border-border/70" />
            <Row label="회원 청구액" value={usdText(request.totalUsd)} strong />
            <Row label="국제 배송비" value="출고 시 별도 청구" muted />
          </section>

          <section>
            <h3 className="text-[13px] font-extrabold">회원</h3>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
              <Item label="아이디" value={member.handle} />
              <Item label="이메일" value={member.email} />
              <Item
                label="배송 국가"
                value={`${country.flag} ${country.name} (${country.code})`}
              />
              <Item label="사용 언어" value={member.language} />
              <Item label="등급" value={member.grade} />
              <Item label="예치금" value={usdText(member.depositUsd)} />
            </dl>
            {request.memo && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
                요청 메모 · {request.memo}
              </p>
            )}
          </section>

          <section>
            <h3 className="text-[13px] font-extrabold">진행 상황</h3>
            <ol className="mt-2 space-y-2">
              {steps.map((step) => (
                <li key={step.label} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      step.done ? "bg-primary" : "bg-border",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[13px] font-semibold",
                      step.done ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="flex gap-2 border-t border-border/70 px-5 py-4">
          <button
            type="button"
            className="flex-1 rounded-lg bg-primary py-2.5 text-[13px] font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            견적 발송
          </button>
          <button
            type="button"
            className="rounded-lg border border-border px-4 py-2.5 text-[13px] font-bold transition-colors hover:bg-secondary"
          >
            품절 처리
          </button>
        </div>
      </aside>
    </div>
  );
}

function Row({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-0.5">
      <span className={cn("text-muted-foreground", muted && "text-[12px]")}>
        {label}
      </span>
      <span
        className={cn(
          "shrink-0 tabular-nums",
          strong ? "text-[15px] font-black" : "font-semibold",
          muted && "text-[12px] font-medium text-muted-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-bold text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate font-semibold">{value}</dd>
    </div>
  );
}
