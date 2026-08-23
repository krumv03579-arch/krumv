import { createFileRoute } from "@tanstack/react-router";
import { Banknote, CreditCard, Percent, Wallet } from "lucide-react";
import { useMemo, useState } from "react";

import {
  AdminPageHeader,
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
  USD_KRW,
  memberById,
  payments,
  requests,
  shipments,
  usdCompact,
  usdText,
  type PaymentKind,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/payments")({
  component: PaymentsPage,
});

const PAGE_SIZE = 14;

const KINDS: PaymentKind[] = [
  "구매 대금",
  "국제 배송비",
  "추가 결제(차액)",
  "환불",
  "예치금 충전",
];

const PG_ROWS = [
  {
    name: "PayPal",
    fee: "4.4% + $0.30",
    cycle: "출금 D+1",
    note: "구매자 분쟁(Dispute) 대응 필요",
  },
  {
    name: "Stripe (해외카드)",
    fee: "3.9% + $0.30",
    cycle: "D+7",
    note: "카드사 반영까지 추가 지연",
  },
  { name: "Alipay", fee: "3.0%", cycle: "D+3", note: "위안화 환차 발생" },
  {
    name: "예치금",
    fee: "무료",
    cycle: "즉시",
    note: "차액 환불이 쌓인 잔액 — 회계상 부채",
  },
];

/** 우리가 실제로 남기는 돈은 이 세 갈래입니다. */
const MARGIN_NOTES = [
  {
    title: "대행 수수료",
    body: "상품가의 5% (최소 $2), 수동 구매는 건당 $5가 더 붙습니다. 회원 등급이 오르면 요율이 내려갑니다.",
  },
  {
    title: "배송비 마진",
    body: "운송사에 내는 실제 요금과 공개 요율표의 차이입니다. 합배송으로 박스를 줄일수록 커집니다.",
  },
  {
    title: "환차 · 예치금 낙전",
    body: "결제일과 구매일의 환율 차이, 그리고 소액으로 남아 인출되지 않는 예치금입니다.",
  },
];

function PaymentsPage() {
  const [kind, setKind] = useState<PaymentKind | "all">("all");
  const [method, setMethod] = useState("all");
  const [status, setStatus] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return payments
      .filter((item) => (kind === "all" ? true : item.kind === kind))
      .filter((item) => (method === "all" ? true : item.method === method))
      .filter((item) => (status === "all" ? true : item.status === status))
      .filter((item) =>
        query
          ? item.id.toLowerCase().includes(query) ||
            memberById[item.memberId].handle.toLowerCase().includes(query)
          : true,
      );
  }, [kind, method, status, keyword]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const collected = payments
    .filter((item) => item.status === "완료" && item.amountUsd > 0)
    .reduce((sum, item) => sum + item.amountUsd, 0);
  const pgFee = payments.reduce((sum, item) => sum + item.feeUsd, 0);
  const refunded = Math.abs(
    payments
      .filter((item) => item.amountUsd < 0)
      .reduce((sum, item) => sum + item.amountUsd, 0),
  );
  const serviceFee = requests.reduce((sum, item) => sum + item.feeUsd, 0);
  const shippingRevenue = shipments.reduce(
    (sum, item) => sum + item.shippingUsd,
    0,
  );

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="결제 · 정산"
        description="구매 대금·배송비·차액을 따로 받습니다. 여기서 보는 건 회원에게 받은 돈과 PG가 떼 간 몫이에요."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="수납액"
          value={usdCompact(collected)}
          sub="결제 완료 합계"
          icon={Banknote}
        />
        <StatCard
          label="PG 수수료"
          value={`-${usdCompact(pgFee)}`}
          sub={`수납액의 ${Math.round((pgFee / collected) * 1000) / 10}%`}
          icon={Percent}
          tone="text-amber-600"
        />
        <StatCard
          label="환불"
          value={`-${usdCompact(refunded)}`}
          sub="품절 취소 + 차액"
          icon={CreditCard}
          tone="text-destructive"
        />
        <StatCard
          label="우리 몫"
          value={usdCompact(serviceFee + shippingRevenue - pgFee)}
          sub="대행 수수료 + 배송비 − PG"
          icon={Wallet}
        />
      </div>

      <FilterBar>
        <Field label="결제 종류">
          <SelectInput
            value={kind}
            onChange={(value) => {
              setKind(value as PaymentKind | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              ...KINDS.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="결제수단">
          <SelectInput
            value={method}
            onChange={(value) => {
              setMethod(value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              ...PG_ROWS.map((item) => ({
                value: item.name,
                label: item.name,
              })),
            ]}
          />
        </Field>
        <Field label="상태">
          <SelectInput
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              { value: "완료", label: "완료" },
              { value: "대기", label: "대기" },
              { value: "실패", label: "실패" },
              { value: "환불", label: "환불" },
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
            placeholder="결제번호 · 회원"
          />
        </Field>
      </FilterBar>

      <ChipTabs
        value={kind}
        onChange={(value) => {
          setKind(value);
          setPage(1);
        }}
        size="sm"
        items={[
          { value: "all" as const, label: "전체", count: payments.length },
          ...KINDS.map((item) => ({
            value: item,
            label: item,
            count: payments.filter((payment) => payment.kind === item).length,
          })),
        ]}
      />

      <Card>
        <CardHead
          title="결제 내역"
          description={`적용 환율 $1 = ${USD_KRW.toLocaleString("ko-KR")}원`}
          action={
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
            >
              엑셀 다운로드
            </button>
          }
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>결제번호</Th>
              <Th>회원</Th>
              <Th>종류</Th>
              <Th>수단</Th>
              <Th className="text-right">금액</Th>
              <Th className="text-right">PG 수수료</Th>
              <Th className="text-right">실수령</Th>
              <Th className="text-right">원화 환산</Th>
              <Th>결제일시</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <EmptyRow colSpan={10} label="조건에 맞는 결제가 없어요." />
            )}
            {rows.map((payment) => (
              <tr key={payment.id} className="hover:bg-secondary/40">
                <Td className="font-bold">{payment.id}</Td>
                <Td className="whitespace-nowrap">
                  {memberById[payment.memberId].handle}
                </Td>
                <Td className="whitespace-nowrap">{payment.kind}</Td>
                <Td className="whitespace-nowrap text-muted-foreground">
                  {payment.method}
                </Td>
                <Td
                  className={cn(
                    "text-right font-bold tabular-nums",
                    payment.amountUsd < 0 && "text-destructive",
                  )}
                >
                  {usdText(payment.amountUsd)}
                </Td>
                <Td className="text-right tabular-nums text-muted-foreground">
                  {payment.feeUsd > 0 ? `-${usdText(payment.feeUsd)}` : "-"}
                </Td>
                <Td className="text-right tabular-nums">
                  {usdText(payment.netUsd)}
                </Td>
                <Td className="text-right tabular-nums text-muted-foreground">
                  {Math.round(payment.netUsd * USD_KRW).toLocaleString("ko-KR")}
                  원
                </Td>
                <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                  {payment.paidAt}
                </Td>
                <Td>
                  <StatusBadge label={payment.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        <Pagination page={current} pageCount={pageCount} onChange={setPage} />
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHead
            title="결제수단"
            description="해외 결제는 수수료와 입금 주기가 제각각입니다"
          />
          <TableWrap compact>
            <thead>
              <tr>
                <Th>수단</Th>
                <Th className="text-right">건수</Th>
                <Th>수수료</Th>
                <Th>입금</Th>
                <Th>메모</Th>
              </tr>
            </thead>
            <tbody>
              {PG_ROWS.map((pg) => (
                <tr key={pg.name} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap font-bold">{pg.name}</Td>
                  <Td className="text-right tabular-nums">
                    {payments.filter((item) => item.method === pg.name).length}
                  </Td>
                  <Td className="whitespace-nowrap">{pg.fee}</Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {pg.cycle}
                  </Td>
                  <Td className="text-muted-foreground">{pg.note}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>

        <Card className="h-fit">
          <CardHead title="수익 구조" description="대행업의 마진이 나오는 곳" />
          <ul className="divide-y divide-border/50">
            {MARGIN_NOTES.map((note) => (
              <li key={note.title} className="px-5 py-3">
                <p className="text-[13px] font-extrabold">{note.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {note.body}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
