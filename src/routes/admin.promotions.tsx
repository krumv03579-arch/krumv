import { createFileRoute } from "@tanstack/react-router";
import { Image as ImageIcon, Mail, Plus, Ticket } from "lucide-react";
import { useState } from "react";

import {
  AdminPageHeader,
  Card,
  CardHead,
  ChipTabs,
  EmptyRow,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/ui";
import { banners, promotions } from "@/lib/admin-data";

export const Route = createFileRoute("/admin/promotions")({
  component: PromotionsPage,
});

const CAMPAIGNS = [
  {
    name: "Instagram Reels — 언박싱",
    region: "US · EU",
    spend: 2400,
    roas: 3.8,
    status: "진행중",
  },
  {
    name: "TikTok — 올리브영 하울",
    region: "US · SG",
    spend: 1800,
    roas: 4.4,
    status: "진행중",
  },
  {
    name: "Google 검색 — proxy buy korea",
    region: "글로벌",
    spend: 1400,
    roas: 5.2,
    status: "진행중",
  },
  {
    name: "X 팬베이스 — 컴백 대행",
    region: "JP",
    spend: 600,
    roas: 6.1,
    status: "진행중",
  },
  {
    name: "Reddit r/kpophelp 스폰서",
    region: "US",
    spend: 400,
    roas: 2.4,
    status: "예약",
  },
];

const MAILS = [
  {
    title: "보관 만료 30일 전 안내",
    segment: "웨어하우스 보관 회원",
    sent: 1240,
    open: 61.2,
    click: 24.8,
  },
  {
    title: "합배송하면 배송비 이만큼 아껴요",
    segment: "보관 2건 이상",
    sent: 880,
    open: 48.4,
    click: 19.1,
  },
  {
    title: "첫 구매 수수료 무료",
    segment: "가입 후 미구매",
    sent: 2610,
    open: 33.8,
    click: 9.2,
  },
];

function PromotionsPage() {
  const [kind, setKind] = useState("all");

  const filtered = promotions.filter((item) =>
    kind === "all" ? true : item.kind === kind,
  );

  const running = promotions.filter((item) => item.status === "진행중").length;
  const issued = promotions.reduce((sum, item) => sum + item.issued, 0);
  const used = promotions.reduce((sum, item) => sum + item.used, 0);
  const usePct = Math.round((used / issued) * 1000) / 10;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="프로모션 · 배너"
        description="수수료·배송비 할인과 사이트 배너를 관리합니다. 대행업은 첫 주문의 장벽을 낮추는 게 전부예요."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            프로모션 만들기
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="진행중"
          value={`${running}개`}
          sub={`전체 ${promotions.length}개`}
          icon={Ticket}
        />
        <StatCard
          label="발급"
          value={issued.toLocaleString("ko-KR")}
          sub="누적"
          icon={Ticket}
        />
        <StatCard
          label="사용률"
          value={`${usePct}%`}
          sub="발급 대비"
          icon={Ticket}
        />
        <StatCard
          label="노출중 배너"
          value={`${banners.filter((b) => b.status === "노출중").length}개`}
          sub="히어로 · 이벤트 카드"
          icon={ImageIcon}
        />
      </div>

      <ChipTabs
        value={kind}
        onChange={setKind}
        size="sm"
        items={[
          { value: "all", label: "전체", count: promotions.length },
          ...["쿠폰", "수수료 할인", "배송비 할인", "이벤트"].map((item) => ({
            value: item,
            label: item,
            count: promotions.filter((promotion) => promotion.kind === item)
              .length,
          })),
        ]}
      />

      <Card>
        <CardHead
          title="프로모션"
          description="국가와 스토어를 따로 지정할 수 있어요"
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>코드</Th>
              <Th>이름</Th>
              <Th>유형</Th>
              <Th>대상</Th>
              <Th>혜택</Th>
              <Th>기간</Th>
              <Th className="text-right">사용 / 발급</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <EmptyRow colSpan={8} label="해당 유형의 프로모션이 없어요." />
            )}
            {filtered.map((promotion) => (
              <tr key={promotion.id} className="hover:bg-secondary/40">
                <Td className="font-bold">{promotion.id}</Td>
                <Td className="font-semibold">{promotion.name}</Td>
                <Td className="whitespace-nowrap text-muted-foreground">
                  {promotion.kind}
                </Td>
                <Td className="whitespace-nowrap">{promotion.target}</Td>
                <Td className="whitespace-nowrap">{promotion.benefit}</Td>
                <Td className="whitespace-nowrap text-muted-foreground tabular-nums">
                  {promotion.period}
                </Td>
                <Td className="text-right tabular-nums">
                  {promotion.used.toLocaleString("ko-KR")} /{" "}
                  {promotion.issued.toLocaleString("ko-KR")}
                </Td>
                <Td>
                  <StatusBadge label={promotion.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHead
            title="배너"
            description="언어별로 다른 이미지를 올릴 수 있어요"
            action={
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
              >
                배너 등록
              </button>
            }
          />
          <TableWrap compact>
            <thead>
              <tr>
                <Th>영역</Th>
                <Th>제목</Th>
                <Th>언어</Th>
                <Th className="text-right">클릭</Th>
                <Th>상태</Th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner) => (
                <tr key={banner.id} className="hover:bg-secondary/40">
                  <Td className="whitespace-nowrap font-bold">{banner.slot}</Td>
                  <Td className="max-w-[220px] truncate">{banner.title}</Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {banner.locale}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {banner.clicks.toLocaleString("ko-KR")}
                  </Td>
                  <Td>
                    <StatusBadge label={banner.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>

        <Card>
          <CardHead
            title="광고 캠페인"
            description="최근 30일 집행 · ROAS 기준"
          />
          <TableWrap compact>
            <thead>
              <tr>
                <Th>캠페인</Th>
                <Th>지역</Th>
                <Th className="text-right">집행액</Th>
                <Th className="text-right">ROAS</Th>
                <Th>상태</Th>
              </tr>
            </thead>
            <tbody>
              {CAMPAIGNS.map((campaign) => (
                <tr key={campaign.name} className="hover:bg-secondary/40">
                  <Td className="max-w-[220px] truncate font-semibold">
                    {campaign.name}
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">
                    {campaign.region}
                  </Td>
                  <Td className="text-right tabular-nums">
                    ${campaign.spend.toLocaleString("en-US")}
                  </Td>
                  <Td className="text-right font-bold tabular-nums">
                    {campaign.roas}x
                  </Td>
                  <Td>
                    <StatusBadge label={campaign.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      </div>

      <Card>
        <CardHead
          title="이메일 발송"
          description="보관 만료 안내와 합배송 유도가 재구매를 만듭니다"
          action={
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-secondary"
            >
              <Mail className="h-3.5 w-3.5" />새 발송
            </button>
          }
        />
        <TableWrap>
          <thead>
            <tr>
              <Th>제목</Th>
              <Th>세그먼트</Th>
              <Th className="text-right">발송</Th>
              <Th className="text-right">오픈율</Th>
              <Th className="text-right">클릭률</Th>
            </tr>
          </thead>
          <tbody>
            {MAILS.map((mail) => (
              <tr key={mail.title} className="hover:bg-secondary/40">
                <Td className="font-semibold">{mail.title}</Td>
                <Td className="text-muted-foreground">{mail.segment}</Td>
                <Td className="text-right tabular-nums">
                  {mail.sent.toLocaleString("ko-KR")}
                </Td>
                <Td className="text-right tabular-nums">{mail.open}%</Td>
                <Td className="text-right tabular-nums">{mail.click}%</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}
