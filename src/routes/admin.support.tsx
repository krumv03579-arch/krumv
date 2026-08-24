import { createFileRoute } from "@tanstack/react-router";
import { Clock, MessageSquare, Timer, Languages } from "lucide-react";
import { useMemo, useState } from "react";

import {
  AdminPageHeader,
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
import { countryByCode, inquiries, memberById } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/support")({
  component: SupportPage,
});

const CATEGORIES = [
  "구매 요청",
  "결제",
  "입고 · 검수",
  "배송",
  "통관",
  "기타",
] as const;

/** 대행업 문의는 거의 같은 질문이라 템플릿 재사용률이 높습니다. */
const TEMPLATES = [
  {
    title: "견적이 스토어 표시가보다 높은 이유",
    locales: "EN · JA · ZH",
    used: 412,
  },
  { title: "부피무게 안내 (가볍지만 큰 상품)", locales: "EN · JA", used: 331 },
  { title: "합배송 요청 방법", locales: "EN · JA · ZH · DE", used: 286 },
  { title: "관세는 수취인 부담", locales: "EN · DE", used: 204 },
  { title: "무료 보관 12개월 · 연장 안내", locales: "EN · JA", used: 168 },
  { title: "배터리 내장 상품 항공 제한", locales: "EN · JA · ZH", used: 152 },
];

function SupportPage() {
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [keyword, setKeyword] = useState("");

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return inquiries
      .filter((item) => (status === "all" ? true : item.status === status))
      .filter((item) =>
        category === "all" ? true : item.category === category,
      )
      .filter((item) =>
        query
          ? item.subject.toLowerCase().includes(query) ||
            memberById[item.memberId].handle.toLowerCase().includes(query)
          : true,
      )
      .sort((a, b) => b.waitingHours - a.waitingHours);
  }, [status, category, keyword]);

  const unanswered = inquiries.filter(
    (item) => item.status === "미답변",
  ).length;
  const overdue = inquiries.filter(
    (item) => item.status !== "답변 완료" && item.waitingHours >= 24,
  ).length;
  const avgWait =
    Math.round(
      (inquiries.reduce((sum, item) => sum + item.waitingHours, 0) /
        inquiries.length) *
        10,
    ) / 10;
  const languages = new Set(
    inquiries.map((item) => memberById[item.memberId].language),
  ).size;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="고객 문의"
        description="웹 문의와 메신저를 한 곳에 모읍니다. 구매대행은 답변이 늦어지면 그대로 취소로 이어져요."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="미답변"
          value={`${unanswered}건`}
          sub="즉시 응답 필요"
          icon={MessageSquare}
          tone="text-destructive"
        />
        <StatCard
          label="24시간 초과"
          value={`${overdue}건`}
          sub="응답 약속 위반"
          icon={Clock}
          tone="text-amber-600"
        />
        <StatCard
          label="평균 대기"
          value={`${avgWait}시간`}
          sub="접수 → 첫 응답"
          icon={Timer}
        />
        <StatCard
          label="사용 언어"
          value={`${languages}개`}
          sub="번역 없이 응대 중"
          icon={Languages}
        />
      </div>

      <FilterBar>
        <Field label="처리 상태">
          <SelectInput
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "전체" },
              { value: "미답변", label: "미답변" },
              { value: "처리 중", label: "처리 중" },
              { value: "답변 완료", label: "답변 완료" },
            ]}
          />
        </Field>
        <Field label="문의 유형">
          <SelectInput
            value={category}
            onChange={setCategory}
            options={[
              { value: "all", label: "전체" },
              ...CATEGORIES.map((item) => ({ value: item, label: item })),
            ]}
          />
        </Field>
        <Field label="검색어" className="min-w-[240px] flex-1">
          <SearchInput
            value={keyword}
            onChange={setKeyword}
            placeholder="제목 · 회원"
          />
        </Field>
      </FilterBar>

      <ChipTabs
        value={category}
        onChange={setCategory}
        size="sm"
        items={[
          { value: "all", label: "전체", count: inquiries.length },
          ...CATEGORIES.map((item) => ({
            value: item as string,
            label: item,
            count: inquiries.filter((inquiry) => inquiry.category === item)
              .length,
          })),
        ]}
      />

      <Card>
        <CardHead
          title="문의"
          description="대기 시간이 긴 순서로 정렬됩니다"
          action={
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
            >
              답변 템플릿 관리
            </button>
          }
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>문의번호</Th>
              <Th>제목</Th>
              <Th>회원</Th>
              <Th>국가 / 언어</Th>
              <Th>접수 경로</Th>
              <Th>유형</Th>
              <Th className="text-right">대기</Th>
              <Th>접수일시</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <EmptyRow colSpan={9} label="조건에 맞는 문의가 없어요." />
            )}
            {filtered.map((item) => {
              const member = memberById[item.memberId];
              return (
                <tr key={item.id} className="hover:bg-secondary/40">
                  <Td className="font-bold">{item.id}</Td>
                  <Td className="max-w-[340px] truncate">{item.subject}</Td>
                  <Td className="whitespace-nowrap">{member.handle}</Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {countryByCode[member.country].flag} {member.language}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {item.via}
                  </Td>
                  <Td className="whitespace-nowrap">{item.category}</Td>
                  <Td
                    className={cn(
                      "text-right font-bold tabular-nums",
                      item.waitingHours >= 24 &&
                        item.status !== "답변 완료" &&
                        "text-destructive",
                    )}
                  >
                    {item.waitingHours}h
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {item.receivedAt}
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

      <Card>
        <CardHead title="답변 템플릿" description="사용량이 많은 순" />
        <TableWrap>
          <thead>
            <tr>
              <Th>제목</Th>
              <Th>언어</Th>
              <Th className="text-right">사용</Th>
            </tr>
          </thead>
          <tbody>
            {TEMPLATES.map((template) => (
              <tr key={template.title} className="hover:bg-secondary/40">
                <Td className="font-semibold">{template.title}</Td>
                <Td className="text-muted-foreground">{template.locales}</Td>
                <Td className="text-right tabular-nums">{template.used}회</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
