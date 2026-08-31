import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  MessageCircle,
  Menu,
  Search,
} from "lucide-react";

/**
 * 온라인 클래스 플랫폼 레이아웃 샘플.
 * 이미지는 쓰지 않고 회색 자리표시 블록으로 자리만 잡아 두었습니다.
 */

const GNB = ["파트너스", "스튜디오", "기업교육"] as const;

const HERO = [
  {
    tag: "실무·비즈니스·커리어",
    title: "말 잘하는 사람들의 비밀\n<스피치 챌린지>",
    tutor: "김도연 튜터",
  },
  {
    tag: "실무·비즈니스·커리어",
    title: "연봉·커리어 동시에 끌어올리는\n<60일 몸값 올리기 챌린지>",
    tutor: "모두의사수 튜터",
  },
  {
    tag: "마케팅·크리에이티브",
    title: "돈과 조회수 쓸어담는\n<콘텐츠의 본질>",
    tutor: "솔파 튜터",
  },
] as const;

const QUICK = [
  "실시간랭킹",
  "챌린지",
  "환급반",
  "엑셀",
  "유튜브수익",
  "블로그부업",
  "일본어",
  "메이크업",
  "이모티콘",
  "릴스조회수",
] as const;

const RANK_TABS = ["실시간", "주간", "월간"] as const;

const RANKING = [
  {
    rank: 1,
    badge: "VOD",
    title: "돈과 조회수 쓸어담는 <콘텐츠의 본질>",
    rating: "4.8",
    reviews: "225",
    tutor: "솔파",
    sale: "79%",
    price: "23,300 원/월",
  },
  {
    rank: 2,
    badge: "챌린지",
    title: "20대에 20억 자산 달성! 래빗해빛의 <60일 월급테크 챌린지>",
    rating: "4.9",
    reviews: "506",
    tutor: "래빗해빛",
    sale: "71%",
    price: "20,800 원/월",
  },
  {
    rank: 3,
    badge: "VOD",
    title: "천만 포스터로 배우는 노하우! <디자인 감각 클래스>",
    rating: "5.0",
    reviews: "215",
    tutor: "박시영",
    sale: "52%",
    price: "19,900 원/월",
  },
  {
    rank: 4,
    badge: "VOD",
    title: "왕초보도 4주 만에 입 터지는 <소리코드 영어>",
    rating: "4.9",
    reviews: "16",
    tutor: "Lynda",
    sale: "75%",
    price: "18,000 원/월",
  },
  {
    rank: 5,
    badge: "VOD",
    title: "무너진 체형 8주 만에 리셋! <체형 교정 솔루션 요가>",
    rating: "4.8",
    reviews: "26",
    tutor: "한소이",
    sale: "77%",
    price: "19,700 원/월",
  },
] as const;

const PREVIEW = [
  "하루 10분 습관 만들기 클래스",
  "첫 부업 수익 만드는 블로그 클래스",
  "왕초보 엑셀 실무 클래스",
  "포트폴리오까지 끝내는 디자인 클래스",
] as const;

const CATEGORIES = [
  "건강·자기관리",
  "외국어",
  "라이프·노하우",
  "재테크·부업",
  "마케팅",
  "취미·문화",
] as const;

const COMPANY = {
  name: "Deluxta Inc.",
  ceo: "김동준",
  address: "서울특별시 금천구 가산디지털2로 98 롯데IT캐슬 2동 1107호 (H029)",
  postalCode: "08506",
  businessNumber: "475-04-03102",
  mailOrderNumber: "2026-서울금천-1234",
} as const;

const FOOTER_LINKS = [
  { title: "서비스정책", items: ["이용약관", "개인정보 처리방침", "환불규정"] },
  { title: "고객지원", items: ["문의하기", "공지사항", "FAQ"] },
  { title: "B2B", items: ["기업교육", "블로그"] },
] as const;

export const Route = createFileRoute("/platform")({
  head: () => ({
    meta: [
      { title: "플랫폼 레이아웃 샘플" },
      {
        name: "description",
        content:
          "헤더 · 본문 · 푸터 3단으로 구성한 온라인 클래스 플랫폼 레이아웃 샘플입니다.",
      },
    ],
  }),
  component: PlatformPage,
});

function Placeholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl bg-zinc-200 text-[11px] font-semibold text-zinc-500 ${className}`}
    >
      IMAGE
    </div>
  );
}

function PlatformPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* 1. 헤더 */}
      <header className="sticky top-0 z-30">
        <div className="bg-black">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4">
            <a
              href="/platform"
              className="text-xl font-black tracking-tight text-rose-500"
            >
              CLASS
            </a>
            <div className="ml-auto flex items-center gap-3">
              <label className="hidden items-center gap-2 rounded-md bg-white px-3 py-2 sm:flex">
                <input
                  className="w-52 bg-transparent text-sm outline-none placeholder:text-zinc-400"
                  placeholder="검색어를 입력해주세요."
                />
              </label>
              <button aria-label="검색" className="text-white">
                <Search className="size-5" />
              </button>
              <button aria-label="문의" className="text-white">
                <MessageCircle className="size-5" />
              </button>
              <button className="rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white">
                로그인
              </button>
            </div>
          </div>
        </div>

        <div className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex h-14 max-w-[1200px] items-center px-4">
            <button className="flex items-center gap-2 text-[15px] font-bold">
              <Menu className="size-5" />
              전체
            </button>
            <nav className="ml-auto hidden items-center gap-4 text-sm text-zinc-600 sm:flex">
              {GNB.map((item, i) => (
                <span key={item} className="flex items-center gap-4">
                  {i > 0 && <span className="text-zinc-300">|</span>}
                  <a href="#" className="hover:text-zinc-900">
                    {item}
                  </a>
                </span>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* 2. 내용 */}
      <main className="mx-auto max-w-[1200px] px-4 pb-20">
        {/* 히어로 배너 */}
        <section className="pt-8">
          <div className="grid gap-4 md:grid-cols-3">
            {HERO.map((slide) => (
              <article
                key={slide.title}
                className="relative flex h-72 flex-col justify-end overflow-hidden rounded-2xl bg-zinc-200 p-5"
              >
                <span className="absolute right-4 top-4 text-[11px] font-semibold text-zinc-500">
                  IMAGE
                </span>
                <span className="w-fit rounded bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
                  {slide.tag}
                </span>
                <h2 className="mt-3 whitespace-pre-line text-[17px] font-bold leading-snug">
                  {slide.title}
                </h2>
                <p className="mt-3 text-xs text-zinc-600">{slide.tutor}</p>
              </article>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-4">
            <div className="h-[3px] flex-1 bg-zinc-200">
              <div className="h-full w-1/3 bg-black" />
            </div>
            <button
              aria-label="이전"
              className="rounded-full border border-zinc-300 p-2"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              aria-label="다음"
              className="rounded-full border border-zinc-300 p-2"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </section>

        {/* 카테고리 바로가기 */}
        <section className="mt-10 grid grid-cols-5 gap-4 sm:grid-cols-10">
          {QUICK.map((item) => (
            <a key={item} href="#" className="flex flex-col items-center gap-2">
              <Placeholder className="size-14" />
              <span className="text-center text-xs font-semibold">{item}</span>
            </a>
          ))}
        </section>

        {/* 챌린지 배너 */}
        <section className="mt-12 rounded-2xl bg-zinc-50 p-7">
          <h2 className="text-xl font-bold">
            매일 챌린지 수행하고, 장학금까지!
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            지금 <b className="text-sky-600">10,529명</b> 도전 중 · 최근 7일{" "}
            <b className="text-sky-600">11,983건</b> 미션 수행
          </p>
        </section>

        {/* 베스트 클래스 */}
        <section className="mt-14">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">베스트 클래스</h2>
            <a href="#" className="text-sm text-zinc-500">
              전체 보기 &gt;
            </a>
          </div>

          <div className="mt-5 flex gap-2">
            {RANK_TABS.map((tab, i) => (
              <button
                key={tab}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                  i === 0
                    ? "bg-black text-white"
                    : "border border-zinc-300 text-zinc-600"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {RANKING.map((item) => (
              <article key={item.rank}>
                <div className="relative">
                  <Placeholder className="aspect-[4/3] w-full" />
                  <span className="absolute left-2 top-2 rounded bg-black/80 px-2 py-1 text-[11px] font-bold text-white">
                    {item.rank}위
                  </span>
                </div>
                <span className="mt-3 inline-block rounded border border-zinc-300 px-1.5 py-0.5 text-[11px] font-semibold">
                  {item.badge}
                </span>
                <h3 className="mt-2 line-clamp-2 text-sm leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-zinc-500">
                  <b className="text-zinc-900">★ {item.rating}</b>(
                  {item.reviews}) | {item.tutor}
                </p>
                <p className="mt-1 text-sm font-bold">
                  <span className="text-rose-500">{item.sale}</span>{" "}
                  {item.price}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              aria-label="이전"
              className="rounded-full border border-zinc-300 p-2"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              aria-label="다음"
              className="rounded-full border border-zinc-300 p-2"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </section>

        {/* 인기 클래스 미리보기 */}
        <section className="mt-14">
          <h2 className="text-2xl font-bold">인기 클래스 미리보기</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PREVIEW.map((title) => (
              <article key={title}>
                <Placeholder className="aspect-video w-full" />
                <h3 className="mt-3 text-sm leading-snug">{title}</h3>
                <p className="mt-1 text-xs text-zinc-500">★ 4.9 | 튜터명</p>
              </article>
            ))}
          </div>
        </section>

        {/* 카테고리 선택 */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold">
            아직 원하는 클래스를 못찾으셨나요?
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            원하는 카테고리를 선택해주세요!
          </p>
          <div className="mt-6 grid gap-x-10 gap-y-1 rounded-2xl bg-zinc-50 p-6 sm:grid-cols-2">
            {CATEGORIES.map((category) => (
              <a
                key={category}
                href="#"
                className="flex items-center gap-3 rounded-lg px-2 py-3 text-sm font-semibold hover:bg-white"
              >
                <Placeholder className="size-6 text-[8px]" />
                {category}
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* 3. 푸터 */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 lg:grid-cols-[1.2fr_1fr]">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div>
              <p className="text-sm font-bold">회사</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-500">
                <li>소개</li>
                <li>평생교육이용권</li>
              </ul>
            </div>
            {FOOTER_LINKS.map((column) => (
              <div key={column.title}>
                <p className="text-sm font-bold">{column.title}</p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-500">
                  {column.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-xs leading-relaxed text-zinc-500 lg:border-l lg:border-zinc-200 lg:pl-10">
            <p>통신판매업 신고번호 : {COMPANY.mailOrderNumber}</p>
            <p>
              상호 : {COMPANY.name} | 대표자명 : {COMPANY.ceo}
            </p>
            <p>사업자등록번호 : {COMPANY.businessNumber}</p>
            <p>
              주소 : {COMPANY.address} 우편번호 {COMPANY.postalCode}
            </p>
            <p className="pt-3">
              본 사이트는 통신판매중개자로서 거래 당사자가 아니며, 튜터가 등록한
              상품정보 및 거래 등에 관한 의무와 책임을 지지 않습니다.
            </p>
            <div className="flex gap-2 pt-4">
              <Placeholder className="size-8 rounded-full text-[8px]" />
              <Placeholder className="size-8 rounded-full text-[8px]" />
            </div>
            <p className="pt-4">Copyright ⓒ 2026 All rights reserved.</p>
          </div>
        </div>
      </footer>

      <button
        aria-label="맨 위로"
        className="fixed bottom-6 right-6 rounded-full border border-zinc-300 bg-white p-3 shadow"
      >
        <ArrowUp className="size-4" />
      </button>
    </div>
  );
}
