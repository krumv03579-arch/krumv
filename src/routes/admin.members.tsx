import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Crown, Globe2, Users } from "lucide-react";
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
  MEMBER_GRADES,
  countries,
  countryByCode,
  members,
  usdCompact,
  usdText,
  type MemberGrade,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/members")({
  component: MembersPage,
});

const PAGE_SIZE = 12;

function MembersPage() {
  const [grade, setGrade] = useState<MemberGrade | "all">("all");
  const [country, setCountry] = useState("all");
  const [status, setStatus] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return members
      .filter((member) => (grade === "all" ? true : member.grade === grade))
      .filter((member) =>
        country === "all" ? true : member.country === country,
      )
      .filter((member) => (status === "all" ? true : member.status === status))
      .filter((member) =>
        query
          ? member.handle.toLowerCase().includes(query) ||
            member.email.toLowerCase().includes(query) ||
            member.id.toLowerCase().includes(query)
          : true,
      )
      .sort((a, b) => b.spendUsd - a.spendUsd);
  }, [grade, country, status, keyword]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const active = members.filter((member) => member.status === "정상").length;
  const vip = members.filter((member) => member.grade === "VIP").length;
  const deposit = members.reduce((sum, member) => sum + member.depositUsd, 0);
  const stored = members.reduce((sum, member) => sum + member.inWarehouse, 0);

  const allChecked =
    rows.length > 0 && rows.every((row) => selected.includes(row.id));

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="회원 · 예치금"
        description="국가·언어별 회원과, 차액 환불에 쓰는 예치금 잔액을 관리합니다."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="전체 회원"
          value={`${members.length}명`}
          sub={`활동 ${active}명`}
          icon={Users}
        />
        <StatCard
          label="VIP"
          value={`${vip}명`}
          sub="누적 $2,000 이상"
          icon={Crown}
        />
        <StatCard
          label="예치금 잔액"
          value={usdCompact(deposit)}
          sub="회원 합계 · 부채 계정"
          icon={Globe2}
        />
        <StatCard
          label="웨어하우스 보관"
          value={`${stored}개`}
          sub="출고 대기 상품"
          icon={Boxes}
        />
      </div>

      <Card>
        <CardHead
          title="회원 등급"
          description="누적 결제액으로 매월 1일 자동 산정 · 등급이 대행 수수료율을 정합니다"
        />
        <div className="grid gap-2 px-5 py-4 sm:grid-cols-2 xl:grid-cols-4">
          {MEMBER_GRADES.map((item) => {
            const count = members.filter(
              (member) => member.grade === item.key,
            ).length;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setGrade(grade === item.key ? "all" : item.key);
                  setPage(1);
                }}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  grade === item.key
                    ? "border-primary bg-primary/5"
                    : "border-border/70 hover:bg-secondary/50",
                )}
              >
                <span
                  className={cn(
                    "inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset",
                    item.tone,
                  )}
                >
                  {item.label}
                </span>
                <p className="mt-2 text-[18px] font-black tabular-nums">
                  {count}명
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {item.condition}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                  {item.benefit}
                </p>
              </button>
            );
          })}
        </div>
      </Card>

      <FilterBar>
        <Field label="등급">
          <SelectInput
            value={grade}
            onChange={(value) => {
              setGrade(value as MemberGrade | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체" },
              ...MEMBER_GRADES.map((item) => ({
                value: item.key,
                label: item.label,
              })),
            ]}
          />
        </Field>
        <Field label="국가">
          <SelectInput
            value={country}
            onChange={(value) => {
              setCountry(value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "전체 국가" },
              ...countries.map((item) => ({
                value: item.code,
                label: `${item.flag} ${item.name}`,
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
              { value: "정상", label: "정상" },
              { value: "휴면", label: "휴면" },
              { value: "제재", label: "제재" },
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
            placeholder="회원번호 · 아이디 · 이메일"
          />
        </Field>
      </FilterBar>

      <Card>
        <BulkBar
          selected={selected.length}
          total={filtered.length}
          actions={["등급 변경", "예치금 지급", "쿠폰 발송", "메일 발송"]}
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
              <Th>회원번호</Th>
              <Th>아이디 / 이메일</Th>
              <Th>국가</Th>
              <Th>언어</Th>
              <Th>등급</Th>
              <Th className="text-right">요청</Th>
              <Th className="text-right">누적 결제</Th>
              <Th className="text-right">예치금</Th>
              <Th className="text-right">보관 중</Th>
              <Th>가입일</Th>
              <Th>최근 활동</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <EmptyRow colSpan={13} label="조건에 맞는 회원이 없어요." />
            )}
            {rows.map((member) => {
              const gradeMeta = MEMBER_GRADES.find(
                (item) => item.key === member.grade,
              )!;
              return (
                <tr key={member.id} className="hover:bg-secondary/40">
                  <Td>
                    <input
                      type="checkbox"
                      checked={selected.includes(member.id)}
                      onChange={() =>
                        setSelected((prev) =>
                          prev.includes(member.id)
                            ? prev.filter((value) => value !== member.id)
                            : [...prev, member.id],
                        )
                      }
                      className="h-3.5 w-3.5 accent-[var(--primary)]"
                      aria-label={`${member.id} 선택`}
                    />
                  </Td>
                  <Td className="font-bold">{member.id}</Td>
                  <Td>
                    <p className="font-bold">{member.handle}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {member.email}
                    </p>
                  </Td>
                  <Td className="whitespace-nowrap">
                    {countryByCode[member.country].flag}{" "}
                    {countryByCode[member.country].name}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {member.language}
                  </Td>
                  <Td>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset",
                        gradeMeta.tone,
                      )}
                    >
                      {gradeMeta.label}
                    </span>
                  </Td>
                  <Td className="text-right tabular-nums">{member.requests}</Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(member.spendUsd)}
                  </Td>
                  <Td className="text-right tabular-nums text-muted-foreground">
                    {usdText(member.depositUsd)}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {member.inWarehouse}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {member.joinedAt}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {member.lastActive}
                  </Td>
                  <Td>
                    <StatusBadge label={member.status} />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        <Pagination page={current} pageCount={pageCount} onChange={setPage} />
      </Card>
    </div>
  );
}
