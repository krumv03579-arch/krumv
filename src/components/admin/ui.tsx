/**
 * Shared building blocks for the admin console.
 *
 * Every forwarding back office (몰테일, 오마이집, 지니집, Superbuy) repeats the
 * same three pieces on each list screen: a search/filter box, a status tab
 * strip with counts, and a dense table with a bulk-action toolbar. These
 * components exist so each screen can be written in that same shape.
 */

import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Search } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { cn } from "@/lib/utils";

/* ------------------------------- surfaces ------------------------------- */

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border/70 bg-card shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHead({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
      <div className="min-w-0">
        <h2 className="text-[15px] font-extrabold tracking-[-0.01em]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/* --------------------------------- KPI ---------------------------------- */

export function StatCard({
  label,
  value,
  sub,
  changePct,
  icon: Icon,
  tone = "text-primary",
}: {
  label: string;
  value: string;
  sub?: string;
  changePct?: number;
  icon?: ComponentType<{ className?: string }>;
  tone?: string;
}) {
  const up = (changePct ?? 0) >= 0;
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold text-muted-foreground">{label}</p>
        {Icon && <Icon className={cn("h-4 w-4", tone)} />}
      </div>
      <p className="mt-2 text-[24px] font-black tracking-[-0.03em] tabular-nums">
        {value}
      </p>
      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {changePct !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-bold",
              up ? "text-emerald-600" : "text-destructive",
            )}
          >
            {up ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(changePct).toFixed(1)}%
          </span>
        )}
        {sub && <span className="text-muted-foreground">{sub}</span>}
      </div>
    </Card>
  );
}

/* -------------------------------- badges -------------------------------- */

const TONE_BY_LABEL: Record<string, string> = {
  // 구매 요청
  "견적 대기": "bg-amber-50 text-amber-700 ring-amber-100",
  "견적 발송": "bg-blue-50 text-blue-600 ring-blue-100",
  "결제 대기": "bg-amber-50 text-amber-700 ring-amber-100",
  "결제 완료": "bg-indigo-50 text-indigo-600 ring-indigo-100",
  "구매 진행": "bg-violet-50 text-violet-600 ring-violet-100",
  "구매 완료": "bg-emerald-50 text-emerald-600 ring-emerald-100",
  "품절 · 취소": "bg-rose-50 text-rose-600 ring-rose-100",
  // 입고
  "입고 예정": "bg-blue-50 text-blue-600 ring-blue-100",
  "입고 완료": "bg-emerald-50 text-emerald-600 ring-emerald-100",
  "검수 보류": "bg-rose-50 text-rose-600 ring-rose-100",
  "출고 대기": "bg-indigo-50 text-indigo-600 ring-indigo-100",
  "폐기 예정": "bg-secondary text-muted-foreground ring-border",
  // 출고
  "출고 요청": "bg-amber-50 text-amber-700 ring-amber-100",
  "패킹 중": "bg-violet-50 text-violet-600 ring-violet-100",
  "배송비 결제 대기": "bg-rose-50 text-rose-600 ring-rose-100",
  "발송 완료": "bg-blue-50 text-blue-600 ring-blue-100",
  "배송 중": "bg-sky-50 text-sky-600 ring-sky-100",
  "배송 완료": "bg-emerald-50 text-emerald-600 ring-emerald-100",
  // 클레임
  접수: "bg-amber-50 text-amber-700 ring-amber-100",
  "조사 중": "bg-blue-50 text-blue-600 ring-blue-100",
  "보상 승인": "bg-indigo-50 text-indigo-600 ring-indigo-100",
  "환불 완료": "bg-emerald-50 text-emerald-600 ring-emerald-100",
  반려: "bg-secondary text-muted-foreground ring-border",
  // 결제
  완료: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  대기: "bg-amber-50 text-amber-700 ring-amber-100",
  실패: "bg-rose-50 text-rose-600 ring-rose-100",
  환불: "bg-secondary text-muted-foreground ring-border",
  // CS
  미답변: "bg-rose-50 text-rose-600 ring-rose-100",
  "처리 중": "bg-amber-50 text-amber-700 ring-amber-100",
  "답변 완료": "bg-emerald-50 text-emerald-600 ring-emerald-100",
  // 공통
  정상: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  휴면: "bg-secondary text-muted-foreground ring-border",
  제재: "bg-rose-50 text-rose-600 ring-rose-100",
  진행중: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  예약: "bg-blue-50 text-blue-600 ring-blue-100",
  종료: "bg-secondary text-muted-foreground ring-border",
  노출중: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  중지: "bg-secondary text-muted-foreground ring-border",
  활성: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  정지: "bg-rose-50 text-rose-600 ring-rose-100",
  금지: "bg-rose-50 text-rose-600 ring-rose-100",
  조건부: "bg-amber-50 text-amber-700 ring-amber-100",
};

export function StatusBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset whitespace-nowrap",
        TONE_BY_LABEL[label] ??
          "bg-secondary text-muted-foreground ring-border",
        className,
      )}
    >
      {label}
    </span>
  );
}

/* -------------------------------- filters ------------------------------- */

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-end gap-3">{children}</div>
    </Card>
  );
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-[11px] font-bold text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

const CONTROL =
  "h-9 rounded-lg border border-input bg-background px-3 text-[13px] outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/25";

export function SelectInput({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(CONTROL, "min-w-[132px]", className)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(CONTROL, "w-full pl-8")}
      />
    </div>
  );
}

/** 기간 프리셋 — 오늘/7일/30일 처럼 모든 커머스 어드민에 있는 버튼 묶음. */
export function ChipTabs<T extends string>({
  value,
  onChange,
  items,
  size = "md",
}: {
  value: T;
  onChange: (value: T) => void;
  items: { value: T; label: string; count?: number }[];
  size?: "sm" | "md";
}) {
  return (
    <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full font-bold transition-colors",
              size === "sm"
                ? "px-3 py-1.5 text-[12px]"
                : "px-3.5 py-2 text-[13px]",
              active
                ? "bg-foreground text-background"
                : "bg-secondary text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  "tabular-nums",
                  active ? "text-background/70" : "text-muted-foreground/70",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------------- table -------------------------------- */

export function TableWrap({
  children,
  compact,
}: {
  children: ReactNode;
  /** Narrower minimum width, for tables sitting in a half-width card. */
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          "w-full border-collapse text-[13px]",
          compact ? "min-w-[520px]" : "min-w-[880px]",
        )}
      >
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-border/70 bg-secondary/60 px-3 py-2.5 text-left text-[11px] font-bold text-muted-foreground",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <td
      className={cn(
        "border-b border-border/50 px-3 py-2.5 align-middle",
        className,
      )}
    >
      {children}
    </td>
  );
}

export function EmptyRow({
  colSpan,
  label,
}: {
  colSpan: number;
  label: string;
}) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-3 py-14 text-center text-[13px] text-muted-foreground"
      >
        {label}
      </td>
    </tr>
  );
}

/** 목록 상단 툴바: 선택 건수 + 일괄 처리 버튼. */
export function BulkBar({
  selected,
  total,
  actions,
}: {
  selected: number;
  total: number;
  actions: string[];
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-3">
      <p className="text-xs text-muted-foreground">
        전체 <strong className="text-foreground tabular-nums">{total}</strong>건
        {selected > 0 && (
          <>
            {" · "}
            선택{" "}
            <strong className="text-primary tabular-nums">{selected}</strong>건
          </>
        )}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {actions.map((action) => (
          <button
            key={action}
            type="button"
            disabled={selected === 0}
            className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
          >
            {action}
          </button>
        ))}
        <button
          type="button"
          className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
        >
          엑셀 다운로드
        </button>
      </div>
    </div>
  );
}

/* ------------------------------- pagination ------------------------------ */

export function Pagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return (
    <div className="flex items-center justify-center gap-1 px-5 py-4">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-bold disabled:opacity-40"
      >
        이전
      </button>
      {pages.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={cn(
            "min-w-8 rounded-lg px-2.5 py-1.5 text-[12px] font-bold tabular-nums transition-colors",
            item === page
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:bg-secondary",
          )}
        >
          {item}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(Math.min(pageCount, page + 1))}
        disabled={page === pageCount}
        className="rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-bold disabled:opacity-40"
      >
        다음
      </button>
    </div>
  );
}

/* ------------------------------ page header ------------------------------ */

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[22px] font-black tracking-[-0.03em]">{title}</h1>
        <p className="mt-1.5 text-[13px] text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function LinkButton({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
    >
      {children}
    </Link>
  );
}
