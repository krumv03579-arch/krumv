import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import {
  AdminPageHeader,
  Card,
  CardHead,
  ChipTabs,
  Field,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import {
  USD_KRW,
  auditLogs,
  countries,
  feePolicy,
  operators,
  restrictedItems,
  usdText,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsPage,
});

const TABS = [
  { value: "fees", label: "수수료 · 환율" },
  { value: "rates", label: "배송 요율" },
  { value: "policy", label: "운영 정책" },
  { value: "operators", label: "운영자 권한" },
  { value: "logs", label: "변경 이력" },
];

const CONTROL =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-[13px] outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/25";

function SettingsPage() {
  const [tab, setTab] = useState("fees");
  const [autoRate, setAutoRate] = useState(true);
  const [autoReject, setAutoReject] = useState(true);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="요율 · 권한"
        description="수수료와 배송 요율은 사이트에 그대로 공개되는 값입니다. 바꾸면 /service · /warehouse 페이지도 함께 바뀝니다."
      />

      <ChipTabs value={tab} onChange={setTab} items={TABS} size="sm" />

      {tab === "fees" && (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHead
              title="대행 수수료"
              description="서비스 페이지에 공개된 요율"
            />
            <div className="space-y-4 px-5 py-4">
              {(Object.keys(feePolicy) as (keyof typeof feePolicy)[]).map(
                (key) => {
                  const policy = feePolicy[key];
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-border/70 p-4"
                    >
                      <p className="text-[14px] font-extrabold">
                        {policy.label}
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        <Field label="요율 (%)">
                          <input
                            defaultValue={policy.ratePct}
                            className={CONTROL}
                          />
                        </Field>
                        <Field label="최소 수수료 ($)">
                          <input
                            defaultValue={policy.minUsd}
                            className={CONTROL}
                          />
                        </Field>
                        <Field label="건당 고정 ($)">
                          <input
                            defaultValue={policy.flatUsd}
                            className={CONTROL}
                          />
                        </Field>
                      </div>
                      <p className="mt-2 text-[12px] text-muted-foreground">
                        $100 상품이면 수수료{" "}
                        <strong className="text-foreground tabular-nums">
                          {usdText(
                            Math.max(
                              (100 * policy.ratePct) / 100,
                              policy.minUsd,
                            ) + policy.flatUsd,
                          )}
                        </strong>
                      </p>
                    </div>
                  );
                },
              )}
            </div>
            <div className="border-t border-border/70 px-5 py-3">
              <button
                type="button"
                className="rounded-lg bg-primary px-4 py-2 text-[13px] font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                저장
              </button>
            </div>
          </Card>

          <Card className="h-fit">
            <CardHead
              title="환율"
              description="견적을 원화에서 달러로 바꿀 때 쓰는 값"
            />
            <div className="space-y-3 px-5 py-4">
              <Toggle
                label="매일 09:00 환율 자동 반영"
                desc="한국수출입은행 매매기준율 + 1.5% 스프레드"
                on={autoRate}
                onToggle={() => setAutoRate((prev) => !prev)}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="현재 적용 환율 (₩ / $1)">
                  <input defaultValue={USD_KRW} className={CONTROL} />
                </Field>
                <Field label="스프레드 (%)">
                  <input defaultValue="1.5" className={CONTROL} />
                </Field>
              </div>
              <p className="rounded-lg bg-secondary/60 px-3 py-2 text-[12px] text-muted-foreground">
                견적 발송 시점의 환율로 금액이 고정됩니다. 결제가 늦어져 환율이
                오르면 차액은 당사 부담이에요.
              </p>
            </div>
          </Card>
        </div>
      )}

      {tab === "rates" && (
        <Card>
          <CardHead
            title="국가별 배송 요율"
            description="웨어하우스 페이지의 표와 같은 값 · 항공 0.5kg 기준"
            action={
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
              >
                국가 추가
              </button>
            }
          />
          <TableWrap>
            <thead>
              <tr>
                <Th>국가</Th>
                <Th>평균 소요</Th>
                <Th className="text-right">기본 0.5kg</Th>
                <Th className="text-right">추가 0.5kg당</Th>
                <Th className="text-right">1kg</Th>
                <Th className="text-right">2kg</Th>
                <Th>면세 한도</Th>
              </tr>
            </thead>
            <tbody>
              {countries.map((country) => (
                <tr key={country.code} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap font-bold">
                    {country.flag} {country.name}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {country.days}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {usdText(country.first)}
                  </Td>
                  <Td className="text-right tabular-nums text-muted-foreground">
                    {usdText(country.extra)}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {usdText(country.first + country.extra)}
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {usdText(country.first + country.extra * 3)}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {country.deMinimis}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <p className="border-t border-border/70 px-5 py-3 text-[12px] text-muted-foreground">
            부피무게 계산식은 가로 × 세로 × 높이 ÷ 6,000이며, 실중량과 비교해 큰
            값으로 청구합니다.
          </p>
        </Card>
      )}

      {tab === "policy" && (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHead
              title="보관 · 출고 정책"
              description="사이트 안내 문구와 같은 값이어야 합니다"
            />
            <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">
              <Field label="무료 보관 기간">
                <input defaultValue="12개월" className={CONTROL} />
              </Field>
              <Field label="보관 만료 안내">
                <input defaultValue="만료 30일 전 이메일" className={CONTROL} />
              </Field>
              <Field label="합배송 최대 대기">
                <input defaultValue="제한 없음" className={CONTROL} />
              </Field>
              <Field label="검수 사진">
                <input defaultValue="입고 시 기본 3장" className={CONTROL} />
              </Field>
              <Field label="관세 부담">
                <select className={CONTROL} defaultValue="ddu">
                  <option value="ddu">DDU · 수취인 부담</option>
                  <option value="ddp">DDP · 당사 선납</option>
                </select>
              </Field>
              <Field label="품절 시 처리">
                <select className={CONTROL} defaultValue="deposit">
                  <option value="deposit">예치금 환급</option>
                  <option value="refund">결제수단 환불</option>
                </select>
              </Field>
            </div>
          </Card>

          <Card>
            <CardHead
              title="반입 제한 품목"
              description="요청 접수 화면에서 자동으로 걸립니다"
            />
            <div className="px-5 pt-4">
              <Toggle
                label="금지 품목 자동 거절"
                desc="키워드가 걸리면 견적 단계로 넘어가지 않습니다"
                on={autoReject}
                onToggle={() => setAutoReject((prev) => !prev)}
              />
            </div>
            <TableWrap compact>
              <thead>
                <tr>
                  <Th>품목</Th>
                  <Th>기준</Th>
                  <Th className="text-right">구분</Th>
                </tr>
              </thead>
              <tbody>
                {restrictedItems.map((item) => (
                  <tr key={item.item} className="hover:bg-secondary/40">
                    <Td className="whitespace-nowrap font-bold">{item.item}</Td>
                    <Td className="text-muted-foreground">{item.rule}</Td>
                    <Td className="text-right">
                      <StatusBadge label={item.level} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Card>
        </div>
      )}

      {tab === "operators" && (
        <Card>
          <CardHead
            title="운영자 권한"
            description="구매 담당과 물류 담당이 보는 화면이 다릅니다"
            action={
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
              >
                운영자 초대
              </button>
            }
          />
          <TableWrap>
            <thead>
              <tr>
                <Th>이름</Th>
                <Th>이메일</Th>
                <Th>역할</Th>
                <Th>접근 범위</Th>
                <Th>최근 접속</Th>
                <Th>상태</Th>
              </tr>
            </thead>
            <tbody>
              {operators.map((operator) => (
                <tr key={operator.id} className="hover:bg-secondary/40">
                  <Td className="font-bold">{operator.name}</Td>
                  <Td className="text-muted-foreground">{operator.email}</Td>
                  <Td className="whitespace-nowrap">{operator.role}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {operator.scopes.map((scope) => (
                        <span
                          key={scope}
                          className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground"
                        >
                          {scope}
                        </span>
                      ))}
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {operator.lastAccess}
                  </Td>
                  <Td>
                    <StatusBadge label={operator.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}

      {tab === "logs" && (
        <Card>
          <CardHead
            title="변경 이력"
            description="견적 금액과 보상 승인은 90일간 보관합니다"
          />
          <TableWrap>
            <thead>
              <tr>
                <Th>일시</Th>
                <Th>운영자</Th>
                <Th>작업</Th>
                <Th>대상</Th>
                <Th>접속 IP</Th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {log.at}
                  </Td>
                  <Td className="font-bold">{log.who}</Td>
                  <Td>{log.action}</Td>
                  <Td className="whitespace-nowrap text-primary">
                    {log.target}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {log.ip}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}
    </div>
  );
}

function Toggle({
  label,
  desc,
  on,
  onToggle,
}: {
  label: string;
  desc: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center gap-3 rounded-xl border border-border/70 px-3.5 py-3 text-left transition-colors hover:bg-secondary/50"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold">{label}</span>
        <span className="block text-[11px] text-muted-foreground">{desc}</span>
      </span>
      <span
        className={cn(
          "inline-flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition-colors",
          on ? "bg-primary" : "bg-border",
        )}
      >
        <span
          className={cn(
            "h-4 w-4 rounded-full bg-white transition-transform",
            on ? "translate-x-4" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}
