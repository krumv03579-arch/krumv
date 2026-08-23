import { createFileRoute } from "@tanstack/react-router";
import {
  CircleDollarSign,
  PackageX,
  ShieldQuestion,
  Undo2,
} from "lucide-react";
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
  claims,
  countryByCode,
  memberById,
  shipments,
  usdText,
  type ClaimStatus,
  type ClaimType,
} from "@/lib/admin-data";

export const Route = createFileRoute("/admin/claims")({
  component: ClaimsPage,
});

const TYPES: ClaimType[] = [
  "파손",
  "분실",
  "오배송",
  "구성품 누락",
  "반품 요청",
];
const STATUSES: ClaimStatus[] = [
  "접수",
  "조사 중",
  "보상 승인",
  "환불 완료",
  "반려",
];

/** 귀책에 따라 누가 물어내는지가 달라집니다. */
const LIABILITY_RULES = [
  {
    who: "판매자",
    rule: "한국 쇼핑몰·개인 판매자 과실",
    action: "판매자에게 반품·교환 요청, 회수 후 재발송",
    cost: "판매자 부담 (회수 불가 시 당사 선보상 후 청구)",
  },
  {
    who: "운송사",
    rule: "국제 운송 중 파손·분실",
    action: "운송사 사고 접수 (EMS 30일 / DHL 14일 내)",
    cost: "신고가액 한도 내 보상 — 그래서 신고가액을 낮춰 쓰면 안 됩니다",
  },
  {
    who: "당사(검수)",
    rule: "검수에서 걸렀어야 할 누락·오배송",
    action: "즉시 재발송 또는 전액 환불",
    cost: "당사 부담 · 검수 사진 재확인 후 담당자 피드백",
  },
  {
    who: "구매자",
    rule: "단순 변심, 옵션 오선택",
    action: "반송 후 환불 (수수료 제외)",
    cost: "왕복 배송비 구매자 부담",
  },
];

function ClaimsPage() {
  const [type, setType] = useState<ClaimType | "all">("all");
  const [status, setStatus] = useState<ClaimStatus | "all">("all");
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return claims
      .filter((claim) => (type === "all" ? true : claim.type === type))
      .filter((claim) => (status === "all" ? true : claim.status === status))
      .filter((claim) =>
        query
          ? claim.id.toLowerCase().includes(query) ||
            claim.target.toLowerCase().includes(query) ||
            claim.detail.toLowerCase().includes(query)
          : true,
      );
  }, [type, status, keyword]);

  const pending = claims.filter((claim) =>
    ["접수", "조사 중"].includes(claim.status),
  ).length;
  const paid = claims
    .filter((claim) => claim.status === "환불 완료")
    .reduce((sum, claim) => sum + claim.amountUsd, 0);
  const ourFault = claims.filter(
    (claim) => claim.liability === "당사(검수)",
  ).length;
  const rate = Math.round((claims.length / shipments.length) * 1000) / 10;

  const allChecked =
    filtered.length > 0 && filtered.every((row) => selected.includes(row.id));

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="클레임 · 보상"
        description="파손·분실·오배송을 귀책별로 처리합니다. 검수 사진과 신고가액이 보상 한도를 정해요."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="처리 대기"
          value={`${pending}건`}
          sub="접수 + 조사 중"
          icon={ShieldQuestion}
          tone="text-destructive"
        />
        <StatCard
          label="보상 지급액"
          value={usdText(paid)}
          sub="환불 완료 합계"
          icon={CircleDollarSign}
        />
        <StatCard
          label="당사 귀책"
          value={`${ourFault}건`}
          sub="검수 단계에서 놓친 건"
          icon={PackageX}
          tone="text-amber-600"
        />
        <StatCard
          label="클레임률"
          value={`${rate}%`}
          sub="출고 건수 대비"
          icon={Undo2}
        />
      </div>

      <FilterBar>
        <Field label="유형">
          <SelectInput
            value={type}
            onChange={(value) => setType(value as ClaimType | "all")}
            options={[
              { value: "all", label: "전체" },
              ...TYPES.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="처리 상태">
          <SelectInput
            value={status}
            onChange={(value) => setStatus(value as ClaimStatus | "all")}
            options={[
              { value: "all", label: "전체" },
              ...STATUSES.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="검색어" className="min-w-[240px] flex-1">
          <SearchInput
            value={keyword}
            onChange={setKeyword}
            placeholder="접수번호 · 출고번호 · 내용"
          />
        </Field>
      </FilterBar>

      <ChipTabs
        value={type}
        onChange={setType}
        size="sm"
        items={[
          { value: "all" as const, label: "전체", count: claims.length },
          ...TYPES.map((item) => ({
            value: item,
            label: item,
            count: claims.filter((claim) => claim.type === item).length,
          })),
        ]}
      />

      <Card>
        <BulkBar
          selected={selected.length}
          total={filtered.length}
          actions={["조사 시작", "보상 승인", "환불 처리", "반려"]}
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
              <Th>접수번호</Th>
              <Th>대상 출고</Th>
              <Th>회원 / 국가</Th>
              <Th>유형</Th>
              <Th>내용</Th>
              <Th>귀책</Th>
              <Th className="text-right">청구액</Th>
              <Th>접수일시</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <EmptyRow colSpan={10} label="조건에 맞는 접수건이 없어요." />
            )}
            {filtered.map((claim) => {
              const member = memberById[claim.memberId];
              return (
                <tr key={claim.id} className="hover:bg-secondary/40">
                  <Td>
                    <input
                      type="checkbox"
                      checked={selected.includes(claim.id)}
                      onChange={() =>
                        setSelected((prev) =>
                          prev.includes(claim.id)
                            ? prev.filter((value) => value !== claim.id)
                            : [...prev, claim.id],
                        )
                      }
                      className="h-3.5 w-3.5 accent-[var(--primary)]"
                      aria-label={`${claim.id} 선택`}
                    />
                  </Td>
                  <Td className="font-bold">{claim.id}</Td>
                  <Td className="whitespace-nowrap text-primary">
                    {claim.target}
                  </Td>
                  <Td className="whitespace-nowrap">
                    {member.handle}
                    <span className="ml-1.5 text-muted-foreground">
                      {countryByCode[member.country].flag}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap font-semibold">
                    {claim.type}
                  </Td>
                  <Td className="max-w-[300px] truncate">{claim.detail}</Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {claim.liability}
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(claim.amountUsd)}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {claim.receivedAt}
                  </Td>
                  <Td>
                    <StatusBadge label={claim.status} />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>

      <Card>
        <CardHead
          title="귀책별 처리 기준"
          description="접수 즉시 귀책을 정해야 처리 속도가 나옵니다"
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>귀책</Th>
              <Th>해당하는 경우</Th>
              <Th>처리</Th>
              <Th>비용 부담</Th>
            </tr>
          </thead>
          <tbody>
            {LIABILITY_RULES.map((rule) => (
              <tr key={rule.who} className="hover:bg-secondary/40">
                <Td className="whitespace-nowrap font-bold">{rule.who}</Td>
                <Td>{rule.rule}</Td>
                <Td className="text-muted-foreground">{rule.action}</Td>
                <Td className="text-muted-foreground">{rule.cost}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
