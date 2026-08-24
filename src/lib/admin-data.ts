/**
 * Admin console mock data.
 *
 * deluxta is a proxy-purchase / forwarding service: an overseas buyer sends us
 * a Korean store link, we buy it on their behalf, the parcel lands in the
 * Bucheon warehouse, and it ships out — often consolidated with other parcels
 * the same buyer is waiting on.
 *
 * So the back office is not a shop admin. It follows that pipeline, the way
 * 몰테일 · 오마이집 · 지니집 and the Chinese forwarders (Superbuy, Buyandship)
 * lay theirs out:
 *
 *   구매요청 → 견적 → 결제 → 대리구매 → 입고·검수 → 합배송 패킹 → 출고 → 배송
 *
 * There is no backend yet, so every row is generated from a fixed seed. The
 * generator never reads the clock, so server and client markup always agree.
 */

import { stores, type StoreKey } from "./shop-data";

/* ------------------------------------------------------------------ *
 * deterministic helpers
 * ------------------------------------------------------------------ */

function rng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  // Neighbouring seeds share their first LCG output, which would make every
  // row pick the same option. Burn a few.
  next();
  next();
  next();
  return next;
}

const pick = <T>(list: readonly T[], r: number) =>
  list[Math.floor(r * list.length) % list.length];

/** Every screen renders "as of" this moment instead of the real clock. */
export const NOW = new Date("2026-08-23T14:00:00+09:00");
export const AS_OF = "2026-08-23 14:00";

function daysAgo(days: number, hour = 10, minute = 24) {
  const d = new Date(NOW);
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "08-21 10:24" — short stamp for dense tables. */
export function stamp(date: Date) {
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "2026-08-21" */
export function day(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/* ------------------------------------------------------------------ *
 * money — buyers are billed in USD, Korean stores are paid in KRW
 * ------------------------------------------------------------------ */

export const USD_KRW = 1342.5;

export function usdText(amount: number) {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function krwText(amount: number) {
  return `${Math.round(amount).toLocaleString("ko-KR")}원`;
}

/** Compact USD for KPI tiles: 128400 → "$128.4k" */
export function usdCompact(amount: number) {
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}k`;
  return usdText(amount);
}

export function toUsd(krw: number) {
  return Math.round((krw / USD_KRW) * 100) / 100;
}

/* ------------------------------------------------------------------ *
 * 취급 스토어 · 국가
 * ------------------------------------------------------------------ */

export const storeKeys = stores.map((store) => store.key);
export { stores, storeByKey } from "./shop-data";
export type { StoreKey } from "./shop-data";

/** How the front office actually buys from each store. */
export const storeOps: {
  key: StoreKey;
  account: string;
  payment: string;
  /** Average hours from paid request to a placed order. */
  leadHours: number;
  /** Share of requests that come back 품절 or option-mismatched. */
  failPct: number;
  note: string;
}[] = [
  {
    key: "oliveyoung",
    account: "deluxta-buy-01",
    payment: "법인카드",
    leadHours: 2.4,
    failPct: 3.1,
    note: "1+1 기획은 옵션 코드가 자주 바뀜",
  },
  {
    key: "bunjang",
    account: "번개장터 개인계정",
    payment: "계좌이체",
    leadHours: 9.6,
    failPct: 14.2,
    note: "개인 판매자 — 응답 지연과 취소가 잦음",
  },
  {
    key: "fansshop",
    account: "deluxta-buy-02",
    payment: "법인카드",
    leadHours: 3.2,
    failPct: 5.4,
    note: "응원봉은 배터리 분리 후 발송",
  },
  {
    key: "ktown4u",
    account: "deluxta-buy-02",
    payment: "법인카드",
    leadHours: 4.1,
    failPct: 6.8,
    note: "예약판매는 발매일까지 입고 대기",
  },
  {
    key: "yes24",
    account: "deluxta-buy-03",
    payment: "법인카드",
    leadHours: 3.6,
    failPct: 4.2,
    note: "티켓은 본인인증 필요 — 수동 구매만",
  },
];

export type Country = {
  code: string;
  name: string;
  flag: string;
  /** Base rate for the first 0.5kg, in USD — matches /warehouse. */
  first: number;
  /** Each additional 0.5kg. */
  extra: number;
  days: string;
  deMinimis: string;
};

/** The rate table the warehouse page publishes, plus customs thresholds. */
export const countries: Country[] = [
  {
    code: "US",
    name: "미국",
    flag: "🇺🇸",
    first: 14.9,
    extra: 4.2,
    days: "5-8일",
    deMinimis: "USD 800",
  },
  {
    code: "JP",
    name: "일본",
    flag: "🇯🇵",
    first: 9.6,
    extra: 2.8,
    days: "2-4일",
    deMinimis: "JPY 10,000",
  },
  {
    code: "SG",
    name: "싱가포르",
    flag: "🇸🇬",
    first: 12.4,
    extra: 3.6,
    days: "4-6일",
    deMinimis: "SGD 400",
  },
  {
    code: "DE",
    name: "독일",
    flag: "🇩🇪",
    first: 17.8,
    extra: 5.1,
    days: "6-10일",
    deMinimis: "EUR 150",
  },
  {
    code: "AU",
    name: "호주",
    flag: "🇦🇺",
    first: 16.2,
    extra: 4.8,
    days: "6-9일",
    deMinimis: "AUD 1,000",
  },
  {
    code: "TW",
    name: "대만",
    flag: "🇹🇼",
    first: 11.8,
    extra: 3.4,
    days: "3-5일",
    deMinimis: "TWD 2,000",
  },
];

export const countryByCode = Object.fromEntries(
  countries.map((c) => [c.code, c]),
) as Record<string, Country>;

/** Air freight is billed on whichever is larger — real weight or volume. */
export function volumetricG(l: number, w: number, h: number) {
  return Math.round(((l * w * h) / 6000) * 1000);
}

export function shippingUsd(code: string, chargeableG: number) {
  const country = countryByCode[code];
  const halfKilos = Math.max(1, Math.ceil(chargeableG / 500));
  return (
    Math.round((country.first + (halfKilos - 1) * country.extra) * 100) / 100
  );
}

/* ------------------------------------------------------------------ *
 * 수수료 정책 — /service 페이지가 공개하는 값과 같아야 합니다
 * ------------------------------------------------------------------ */

export const feePolicy = {
  instant: { label: "즉시 결제", ratePct: 5, minUsd: 2, flatUsd: 0 },
  manual: { label: "수동 구매", ratePct: 5, minUsd: 2, flatUsd: 5 },
} as const;

export type PurchaseType = keyof typeof feePolicy;

export function serviceFeeUsd(type: PurchaseType, itemUsd: number) {
  const policy = feePolicy[type];
  const rate = Math.max((itemUsd * policy.ratePct) / 100, policy.minUsd);
  return Math.round((rate + policy.flatUsd) * 100) / 100;
}

/* ------------------------------------------------------------------ *
 * 회원
 * ------------------------------------------------------------------ */

export type MemberGrade = "BASIC" | "SILVER" | "GOLD" | "VIP";

export const MEMBER_GRADES: {
  key: MemberGrade;
  label: string;
  condition: string;
  benefit: string;
  tone: string;
}[] = [
  {
    key: "BASIC",
    label: "베이직",
    condition: "가입 즉시",
    benefit: "수수료 5%",
    tone: "bg-secondary text-muted-foreground ring-border",
  },
  {
    key: "SILVER",
    label: "실버",
    condition: "누적 $300",
    benefit: "수수료 4.5% · 보관 12개월",
    tone: "bg-slate-100 text-slate-600 ring-slate-200",
  },
  {
    key: "GOLD",
    label: "골드",
    condition: "누적 $800",
    benefit: "수수료 4% · 검수 사진 무제한",
    tone: "bg-amber-50 text-amber-700 ring-amber-100",
  },
  {
    key: "VIP",
    label: "VIP",
    condition: "누적 $2,000",
    benefit: "수수료 3% · 우선 패킹 · 전담 CS",
    tone: "bg-primary/10 text-primary ring-primary/20",
  },
];

export type Member = {
  id: string;
  handle: string;
  email: string;
  country: string;
  language: string;
  grade: MemberGrade;
  joinedAt: string;
  requests: number;
  spendUsd: number;
  /** 예치금 — 차액 환불과 배송비 선결제에 쓰입니다. */
  depositUsd: number;
  /** 웨어하우스에 지금 쌓여 있는 상품 수. */
  inWarehouse: number;
  lastActive: string;
  status: "정상" | "휴면" | "제재";
};

const HANDLES = [
  "emily_c",
  "sakura.t",
  "weichen",
  "marie_d",
  "liam.ob",
  "hana_y",
  "sophia_m",
  "noah_tan",
  "yuki_s",
  "olivia_b",
  "yuting",
  "lucas_b",
  "mia_ng",
  "haruto",
  "ava_w",
  "ines_l",
  "kenji_m",
  "grace_lim",
  "ethan_c",
  "rina_k",
  "daniel_p",
  "chloe_w",
  "kaito_n",
  "elena_r",
  "jasmine_l",
  "tomas_h",
  "aiko_f",
  "ryan_ok",
];

const LANGUAGES = ["English", "日本語", "繁體中文", "Deutsch"];

export const members: Member[] = HANDLES.map((handle, index) => {
  const r = rng(9100 + index * 5);
  const country = pick(countries, r());
  const spendUsd = Math.round(r() ** 2 * 3400 * 100) / 100;
  const grade: MemberGrade =
    spendUsd >= 2000
      ? "VIP"
      : spendUsd >= 800
        ? "GOLD"
        : spendUsd >= 300
          ? "SILVER"
          : "BASIC";
  return {
    id: `M${String(10240 + index)}`,
    handle,
    email: `${handle.replace(/\./g, "")}@mail.com`,
    country: country.code,
    language: pick(LANGUAGES, r()),
    grade,
    joinedAt: day(daysAgo(Math.floor(r() * 520))),
    requests: Math.max(1, Math.round(spendUsd / 38)),
    spendUsd,
    depositUsd: Math.round(r() * 120 * 100) / 100,
    inWarehouse: Math.floor(r() * 9),
    lastActive: stamp(
      daysAgo(Math.floor(r() * 20), 9 + (index % 11), (index * 7) % 60),
    ),
    status: index === 9 ? "제재" : r() > 0.88 ? "휴면" : "정상",
  };
});

export const memberById = Object.fromEntries(
  members.map((m) => [m.id, m]),
) as Record<string, Member>;

/* ------------------------------------------------------------------ *
 * 구매 요청 (주문)
 * ------------------------------------------------------------------ */

export type RequestStatus =
  | "견적 대기"
  | "견적 발송"
  | "결제 대기"
  | "결제 완료"
  | "구매 진행"
  | "구매 완료"
  | "품절 · 취소";

export const REQUEST_STATUSES: RequestStatus[] = [
  "견적 대기",
  "견적 발송",
  "결제 대기",
  "결제 완료",
  "구매 진행",
  "구매 완료",
  "품절 · 취소",
];

export type PurchaseRequest = {
  id: string;
  memberId: string;
  store: StoreKey;
  title: string;
  option: string;
  qty: number;
  type: PurchaseType;
  /** What the Korean store charges, in KRW. */
  itemKrw: number;
  /** Korean domestic delivery to our warehouse. */
  domesticKrw: number;
  itemUsd: number;
  feeUsd: number;
  totalUsd: number;
  status: RequestStatus;
  requestedAt: Date;
  /** Order number at the store, once we have actually bought it. */
  storeOrderNo: string;
  memo: string;
};

const ITEMS: [StoreKey, string, string, number][] = [
  ["oliveyoung", "메디힐 PDRN 캡슐 패치 60+60매 기획", "본품 + 리필", 27200],
  ["oliveyoung", "닥터지 레드 블레미쉬 수딩 크림 70ml 더블", "2개입", 32800],
  ["oliveyoung", "아이소이 브라이트닝 아이&미간패치 90매", "단품", 32100],
  ["oliveyoung", "리쥬덱스 더마 리페어링 마스크 10매", "10매 묶음", 9900],
  ["ktown4u", "LUMI 3rd Mini 'Paper Moon' (특전 포함)", "A/B/C 랜덤", 24800],
  ["ktown4u", "NOVA 정규 1집 'Satellite' 세트", "3종 세트", 74400],
  ["ktown4u", "ORBIT 미니 2집 'Echo'", "B 버전", 23800],
  ["fansshop", "LUMI 공식 응원봉 ver.2", "본체 + 스트랩", 48000],
  ["fansshop", "NOVA 공식 응원봉", "본체", 46000],
  ["fansshop", "MELLOW 콘서트 티셔츠", "L", 38000],
  ["bunjang", "LUMI 포토카드 (미개봉, 소야 ver.)", "낱장", 42000],
  ["bunjang", "NOVA 트레카 벌크 30장", "일괄", 65000],
  ["bunjang", "VELVET 초회한정반 (중고)", "케이스 손상", 28000],
  ["yes24", "MELLOW 'Blue Hour' LP 패키지", "LP + 포스터", 52000],
  ["yes24", "KIDO 포토북 + DVD", "단품", 43800],
  ["yes24", "ASTER 콘서트 블루레이", "예약판매", 68000],
];

export const requests: PurchaseRequest[] = Array.from(
  { length: 54 },
  (_, index) => {
    const r = rng(7000 + index * 13);
    const member = pick(members, r());
    const [store, title, option, unitKrw] = pick(ITEMS, r());
    const qty = 1 + Math.floor(r() * 3);
    const itemKrw = unitKrw * qty;
    const domesticKrw =
      store === "bunjang" ? 4000 : itemKrw >= 30000 ? 0 : 3000;
    const type: PurchaseType =
      store === "bunjang" || (store === "yes24" && r() > 0.6)
        ? "manual"
        : r() > 0.35
          ? "instant"
          : "manual";
    const itemUsd = toUsd(itemKrw + domesticKrw);
    const feeUsd = serviceFeeUsd(type, itemUsd);
    const ageDays = Math.floor(r() * 12);
    const hour = 8 + Math.floor(r() * (ageDays === 0 ? 6 : 12));
    const status = pick<RequestStatus>(
      [
        "견적 대기",
        "견적 대기",
        "견적 발송",
        "결제 대기",
        "결제 완료",
        "구매 진행",
        "구매 진행",
        "구매 완료",
        "구매 완료",
        "구매 완료",
        "품절 · 취소",
      ],
      r(),
    );
    return {
      id: `RQ-2608${String(1200 + index)}`,
      memberId: member.id,
      store,
      title,
      option,
      qty,
      type,
      itemKrw,
      domesticKrw,
      itemUsd,
      feeUsd,
      totalUsd: Math.round((itemUsd + feeUsd) * 100) / 100,
      status,
      requestedAt: daysAgo(ageDays, hour, Math.floor(r() * 60)),
      storeOrderNo:
        status === "구매 완료" || status === "구매 진행"
          ? `${store.slice(0, 2).toUpperCase()}-${Math.floor(r() * 900000) + 100000}`
          : "",
      memo:
        store === "bunjang" && r() > 0.5
          ? "판매자에게 상태 사진 요청함"
          : r() > 0.9
            ? "특전 포토카드 누락 없이 요청"
            : "",
    };
  },
);

export function requestsByStatus(status: RequestStatus) {
  return requests.filter((request) => request.status === status);
}

/* ------------------------------------------------------------------ *
 * 입고 · 검수 (웨어하우스)
 * ------------------------------------------------------------------ */

export type InboundStatus =
  "입고 예정" | "입고 완료" | "검수 보류" | "출고 대기" | "폐기 예정";

export const INBOUND_STATUSES: InboundStatus[] = [
  "입고 예정",
  "입고 완료",
  "검수 보류",
  "출고 대기",
  "폐기 예정",
];

export type Inbound = {
  id: string;
  requestId: string;
  memberId: string;
  store: StoreKey;
  title: string;
  /** Korean courier waybill into the warehouse. */
  domesticTracking: string;
  arrivedAt: string;
  weightG: number;
  /** L × W × H in cm. */
  size: [number, number, number];
  volumetricG: number;
  photos: number;
  status: InboundStatus;
  /** Free storage runs 12 months from arrival. */
  storageDaysLeft: number;
  issue: string;
};

const ISSUES = [
  "",
  "",
  "",
  "외박스 눌림 — 내용물 이상 없음",
  "옵션 상이 (요청 B / 도착 A)",
  "구성품 누락 (특전 포토카드)",
  "액체류 — 항공 제한 확인 필요",
];

export const inbounds: Inbound[] = requests
  .filter((request) => request.status === "구매 완료")
  .map((request, index) => {
    const r = rng(3100 + index * 7);
    // The warehouse holds a standing pile, not just this month's arrivals:
    // free storage runs a year, so some items have been sitting for months.
    const arrived = daysAgo(Math.floor(r() ** 2 * 330), 11, (index * 13) % 60);
    const size: [number, number, number] = [
      12 + Math.floor(r() * 26),
      10 + Math.floor(r() * 20),
      4 + Math.floor(r() * 14),
    ];
    const weightG = 120 + Math.floor(r() * 1600);
    const issue = pick(ISSUES, r());
    const status: InboundStatus = issue.startsWith("옵션")
      ? "검수 보류"
      : pick<InboundStatus>(
          [
            "입고 예정",
            "입고 완료",
            "입고 완료",
            "출고 대기",
            "출고 대기",
            "폐기 예정",
          ],
          r(),
        );
    return {
      id: `IN-${String(4100 + index)}`,
      requestId: request.id,
      memberId: request.memberId,
      store: request.store,
      title: request.title,
      domesticTracking: `${["CJ", "롯데", "한진", "우체국"][Math.floor(r() * 4)]} ${Math.floor(r() * 900000000) + 100000000}`,
      arrivedAt: stamp(arrived),
      weightG,
      size,
      volumetricG: volumetricG(size[0], size[1], size[2]),
      photos: 2 + Math.floor(r() * 5),
      status,
      storageDaysLeft:
        365 - Math.floor((NOW.getTime() - arrived.getTime()) / 86400000),
      issue,
    };
  });

/* ------------------------------------------------------------------ *
 * 출고 · 합배송
 * ------------------------------------------------------------------ */

export type ShipmentStatus =
  | "출고 요청"
  | "패킹 중"
  | "배송비 결제 대기"
  | "발송 완료"
  | "배송 중"
  | "배송 완료";

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  "출고 요청",
  "패킹 중",
  "배송비 결제 대기",
  "발송 완료",
  "배송 중",
  "배송 완료",
];

export type Shipment = {
  id: string;
  memberId: string;
  country: string;
  /** How many warehouse items went into this box. */
  itemCount: number;
  boxes: number;
  realWeightG: number;
  volumetricG: number;
  chargeableG: number;
  shippingUsd: number;
  /** Declared value for customs, in USD. */
  declaredUsd: number;
  carrier: "EMS" | "K-Packet" | "DHL" | "FedEx";
  tracking: string;
  status: ShipmentStatus;
  requestedAt: string;
  /** How much the buyer saved by consolidating instead of shipping each box. */
  savedUsd: number;
};

export const shipments: Shipment[] = Array.from({ length: 26 }, (_, index) => {
  const r = rng(5200 + index * 11);
  const member = pick(members, r());
  const country = countryByCode[member.country];
  const itemCount = 1 + Math.floor(r() * 6);
  const realWeightG = 300 + Math.floor(r() * 3400);
  const volumetric = 260 + Math.floor(r() * 3000);
  const chargeableG = Math.max(realWeightG, volumetric);
  const shipping = shippingUsd(country.code, chargeableG);
  const separate =
    itemCount * country.first +
    Math.max(0, itemCount - 1) * country.extra * 0.5;
  return {
    id: `SH-${String(7100 + index)}`,
    memberId: member.id,
    country: country.code,
    itemCount,
    boxes: chargeableG > 3000 ? 2 : 1,
    realWeightG,
    volumetricG: volumetric,
    chargeableG,
    shippingUsd: shipping,
    declaredUsd: Math.round((20 + r() * 180) * 100) / 100,
    carrier: pick(["EMS", "K-Packet", "DHL", "FedEx"] as const, r()),
    tracking:
      r() > 0.3 ? `EE${String(100000000 + Math.floor(r() * 899999999))}KR` : "",
    status: pick<ShipmentStatus>(
      [
        "출고 요청",
        "패킹 중",
        "패킹 중",
        "배송비 결제 대기",
        "발송 완료",
        "배송 중",
        "배송 중",
        "배송 완료",
        "배송 완료",
      ],
      r(),
    ),
    requestedAt: stamp(daysAgo(Math.floor(r() * 14), 13, (index * 11) % 60)),
    savedUsd: Math.max(0, Math.round((separate - shipping) * 100) / 100),
  };
});

/* ------------------------------------------------------------------ *
 * 클레임
 * ------------------------------------------------------------------ */

export type ClaimType =
  "파손" | "분실" | "오배송" | "구성품 누락" | "반품 요청";
export type ClaimStatus =
  "접수" | "조사 중" | "보상 승인" | "환불 완료" | "반려";

export type Claim = {
  id: string;
  target: string;
  memberId: string;
  type: ClaimType;
  detail: string;
  liability: "판매자" | "운송사" | "당사(검수)" | "구매자";
  amountUsd: number;
  status: ClaimStatus;
  receivedAt: string;
};

const CLAIM_DETAILS = [
  "포토카드 모서리 눌림 — 검수 사진에는 없던 손상",
  "박스 도착했으나 응원봉 미포함",
  "현지 배송 중 분실 (마지막 스캔 이후 12일)",
  "요청 옵션과 다른 버전 도착",
  "LP 자켓 모서리 찍힘",
  "세관 반송 후 재발송 요청",
  "중고 상품 상태가 설명과 다름",
];

export const claims: Claim[] = Array.from({ length: 14 }, (_, index) => {
  const r = rng(6200 + index * 11);
  const shipment = pick(shipments, r());
  const type = pick<ClaimType>(
    ["파손", "분실", "오배송", "구성품 누락", "반품 요청"],
    r(),
  );
  return {
    id: `CL-${String(902 + index)}`,
    target: shipment.id,
    memberId: shipment.memberId,
    type,
    detail: pick(CLAIM_DETAILS, r()),
    liability:
      type === "분실"
        ? "운송사"
        : type === "구성품 누락"
          ? "당사(검수)"
          : type === "반품 요청"
            ? "구매자"
            : pick(["판매자", "운송사", "당사(검수)"] as const, r()),
    amountUsd: Math.round((15 + r() * 220) * 100) / 100,
    status: pick<ClaimStatus>(
      ["접수", "접수", "조사 중", "조사 중", "보상 승인", "환불 완료", "반려"],
      r(),
    ),
    receivedAt: stamp(daysAgo(Math.floor(r() * 10), 12, (index * 17) % 60)),
  };
});

/* ------------------------------------------------------------------ *
 * 결제 · 정산
 * ------------------------------------------------------------------ */

export type PaymentKind =
  "구매 대금" | "국제 배송비" | "추가 결제(차액)" | "환불" | "예치금 충전";

export type Payment = {
  id: string;
  memberId: string;
  kind: PaymentKind;
  method: "PayPal" | "Stripe (해외카드)" | "Alipay" | "예치금";
  amountUsd: number;
  feeUsd: number;
  netUsd: number;
  paidAt: string;
  status: "완료" | "대기" | "실패" | "환불";
};

const PG_FEE: Record<string, (amount: number) => number> = {
  PayPal: (a) => Math.round((a * 0.044 + 0.3) * 100) / 100,
  "Stripe (해외카드)": (a) => Math.round((a * 0.039 + 0.3) * 100) / 100,
  Alipay: (a) => Math.round(a * 0.03 * 100) / 100,
  예치금: () => 0,
};

export const payments: Payment[] = Array.from({ length: 40 }, (_, index) => {
  const r = rng(8300 + index * 7);
  const member = pick(members, r());
  const kind = pick<PaymentKind>(
    [
      "구매 대금",
      "구매 대금",
      "구매 대금",
      "국제 배송비",
      "국제 배송비",
      "추가 결제(차액)",
      "환불",
      "예치금 충전",
    ],
    r(),
  );
  const method = pick(
    ["PayPal", "Stripe (해외카드)", "Alipay", "예치금"] as const,
    r(),
  );
  const amount =
    kind === "국제 배송비"
      ? Math.round((10 + r() * 60) * 100) / 100
      : kind === "환불"
        ? -Math.round((5 + r() * 90) * 100) / 100
        : Math.round((12 + r() * 260) * 100) / 100;
  const fee = amount > 0 ? PG_FEE[method](amount) : 0;
  return {
    id: `PY-${String(20500 + index)}`,
    memberId: member.id,
    kind,
    method,
    amountUsd: amount,
    feeUsd: fee,
    netUsd: Math.round((amount - fee) * 100) / 100,
    paidAt: stamp(
      daysAgo(Math.floor(r() * 14), 9 + (index % 12), (index * 9) % 60),
    ),
    status: pick(
      ["완료", "완료", "완료", "완료", "대기", "실패", "환불"] as const,
      r(),
    ),
  };
});

/* ------------------------------------------------------------------ *
 * CS
 * ------------------------------------------------------------------ */

export type Inquiry = {
  id: string;
  subject: string;
  memberId: string;
  via: "웹 문의" | "이메일" | "Instagram DM" | "WhatsApp" | "LINE";
  category: "구매 요청" | "결제" | "입고 · 검수" | "배송" | "통관" | "기타";
  status: "미답변" | "처리 중" | "답변 완료";
  waitingHours: number;
  receivedAt: string;
};

const SUBJECTS = [
  "Can you buy this Bunjang listing? Seller wants Korean bank transfer",
  "倉庫の荷物をまとめて発送してください",
  "Why is my quote higher than the store price?",
  "包裹到了嗎？追蹤番號還沒更新",
  "Can I add one more item before you pack?",
  "Zollgebühren — wer zahlt das?",
  "Lightstick battery — is it shippable by air?",
  "Photocard arrived bent, inspection photos looked fine",
  "Please hold my parcel until the comeback album arrives",
  "Refund for the sold-out item hasn't arrived",
  "領収書を発行してもらえますか",
  "Change delivery address before shipping",
  "How long is free storage exactly?",
  "Split my warehouse items into two boxes",
];

export const inquiries: Inquiry[] = SUBJECTS.map((subject, index) => {
  const r = rng(6400 + index * 17);
  const member = pick(members, r());
  return {
    id: `Q-${String(3120 + index)}`,
    subject,
    memberId: member.id,
    via: pick(
      ["웹 문의", "이메일", "Instagram DM", "WhatsApp", "LINE"] as const,
      r(),
    ),
    category: pick(
      ["구매 요청", "결제", "입고 · 검수", "배송", "통관", "기타"] as const,
      r(),
    ),
    status: pick(["미답변", "미답변", "처리 중", "답변 완료"] as const, r()),
    waitingHours: Math.floor(r() * 46),
    receivedAt: stamp(
      daysAgo(Math.floor(r() * 5), 9 + (index % 12), (index * 9) % 60),
    ),
  };
});

/* ------------------------------------------------------------------ *
 * 프로모션 · 배너
 * ------------------------------------------------------------------ */

export type Promotion = {
  id: string;
  name: string;
  kind: "쿠폰" | "수수료 할인" | "배송비 할인" | "이벤트";
  target: string;
  benefit: string;
  period: string;
  used: number;
  issued: number;
  status: "진행중" | "예약" | "종료";
};

export const promotions: Promotion[] = [
  {
    id: "PM-31",
    name: "첫 구매 수수료 무료",
    kind: "수수료 할인",
    target: "신규 회원 · 전체 국가",
    benefit: "첫 요청 1건 수수료 $0",
    period: "상시",
    used: 842,
    issued: 2100,
    status: "진행중",
  },
  {
    id: "PM-30",
    name: "합배송 배송비 20% 할인",
    kind: "배송비 할인",
    target: "3개 이상 합배송",
    benefit: "국제 배송비 20%",
    period: "08.15 – 08.31",
    used: 316,
    issued: 316,
    status: "진행중",
  },
  {
    id: "PM-29",
    name: "컴백 시즌 앨범 이벤트",
    kind: "이벤트",
    target: "Ktown4u · FANS SHOP",
    benefit: "특전 보관 + 검수 사진 무제한",
    period: "08.18 – 09.07",
    used: 204,
    issued: 204,
    status: "진행중",
  },
  {
    id: "PM-28",
    name: "일본 회원 $5 쿠폰",
    kind: "쿠폰",
    target: "일본",
    benefit: "$5 (최소 $40)",
    period: "09.01 – 09.14",
    used: 0,
    issued: 0,
    status: "예약",
  },
  {
    id: "PM-27",
    name: "여름 웨어하우스 무료 보관 연장",
    kind: "이벤트",
    target: "GOLD 이상",
    benefit: "보관 18개월",
    period: "07.01 – 07.31",
    used: 128,
    issued: 400,
    status: "종료",
  },
];

export type BannerSlot = {
  id: string;
  slot: "홈 히어로" | "홈 이벤트 카드" | "스토어 상단" | "웨어하우스 상단";
  title: string;
  locale: string;
  period: string;
  status: "노출중" | "예약" | "중지";
  clicks: number;
};

export const banners: BannerSlot[] = [
  {
    id: "B-51",
    slot: "홈 히어로",
    title: "1년 무료 보관 · 합배송으로 배송비 절감",
    locale: "KO / EN / JA",
    period: "상시",
    status: "노출중",
    clicks: 18420,
  },
  {
    id: "B-50",
    slot: "홈 이벤트 카드",
    title: "첫 구매 수수료 무료",
    locale: "EN / JA / ZH",
    period: "상시",
    status: "노출중",
    clicks: 9260,
  },
  {
    id: "B-49",
    slot: "스토어 상단",
    title: "Olive Young 여름 세일 대신 구매해 드립니다",
    locale: "EN",
    period: "08.10 – 08.31",
    status: "노출중",
    clicks: 4180,
  },
  {
    id: "B-48",
    slot: "웨어하우스 상단",
    title: "국가별 배송비 계산기",
    locale: "KO / EN",
    period: "상시",
    status: "노출중",
    clicks: 2640,
  },
  {
    id: "B-47",
    slot: "홈 히어로",
    title: "9월 컴백 앨범 예약 대행",
    locale: "KO / EN / JA",
    period: "09.01 – 09.14",
    status: "예약",
    clicks: 0,
  },
];

/* ------------------------------------------------------------------ *
 * 통계
 * ------------------------------------------------------------------ */

/** 30-day trend: gross handled, our own revenue (수수료 + 배송 마진), volume. */
export const revenueTrend = Array.from({ length: 30 }, (_, index) => {
  const r = rng(2200 + index);
  const weekday = (index + 3) % 7;
  const weekendBoost = weekday === 5 || weekday === 6 ? 1.22 : 1;
  const gross = Math.round(
    (6800 + index * 90) * weekendBoost * (0.82 + r() * 0.4),
  );
  return {
    date: day(daysAgo(29 - index)),
    label: day(daysAgo(29 - index)).slice(5),
    gross,
    revenue: Math.round(gross * (0.11 + r() * 0.03)),
    requests: Math.round(gross / 74),
  };
});

export const byCountry = countries
  .map((country, index) => {
    const r = rng(4400 + index * 3);
    const gross = Math.round((1 - index * 0.13) * (0.8 + r() * 0.45) * 62000);
    return {
      code: country.code,
      name: country.name,
      flag: country.flag,
      gross,
      shipments: Math.round(gross / 210),
      avgWeightG: 900 + Math.round(r() * 1400),
      claimPct: Math.round((0.8 + r() * 3.4) * 10) / 10,
    };
  })
  .sort((a, b) => b.gross - a.gross);

export const byStore = stores.map((store, index) => {
  const r = rng(4800 + index * 9);
  const gross = Math.round((0.3 + r()) * 74000);
  return {
    key: store.key,
    name: store.name,
    gross,
    requests: Math.round(gross / 62),
    failPct: storeOps[index]?.failPct ?? 5,
  };
});

/** Air freight is billed per 0.5kg, so the weight mix drives the margin. */
export const weightBuckets = [
  { bucket: "0.5kg 이하", share: 34.2, avgUsd: 13.4 },
  { bucket: "0.5 – 1kg", share: 27.8, avgUsd: 18.6 },
  { bucket: "1 – 2kg", share: 21.4, avgUsd: 27.2 },
  { bucket: "2 – 5kg", share: 12.1, avgUsd: 46.8 },
  { bucket: "5kg 초과", share: 4.5, avgUsd: 82.4 },
];

/* ------------------------------------------------------------------ *
 * 운영자 · 로그 · 금지품목
 * ------------------------------------------------------------------ */

export type Operator = {
  id: string;
  name: string;
  email: string;
  role: "최고관리자" | "구매 담당" | "물류 담당" | "CS" | "정산";
  scopes: string[];
  lastAccess: string;
  status: "활성" | "정지";
};

export const operators: Operator[] = [
  {
    id: "OP-1",
    name: "김운영",
    email: "owner@deluxta.kr",
    role: "최고관리자",
    scopes: ["전체"],
    lastAccess: "08-23 13:58",
    status: "활성",
  },
  {
    id: "OP-2",
    name: "박구매",
    email: "buy@deluxta.kr",
    role: "구매 담당",
    scopes: ["구매요청", "견적", "스토어"],
    lastAccess: "08-23 13:41",
    status: "활성",
  },
  {
    id: "OP-3",
    name: "이물류",
    email: "wh@deluxta.kr",
    role: "물류 담당",
    scopes: ["입고", "검수", "출고"],
    lastAccess: "08-23 11:20",
    status: "활성",
  },
  {
    id: "OP-4",
    name: "최상담",
    email: "cs@deluxta.kr",
    role: "CS",
    scopes: ["문의", "클레임"],
    lastAccess: "08-22 17:04",
    status: "활성",
  },
  {
    id: "OP-5",
    name: "정정산",
    email: "finance@deluxta.kr",
    role: "정산",
    scopes: ["결제", "정산", "통계"],
    lastAccess: "08-20 09:12",
    status: "정지",
  },
];

export type AuditLog = {
  id: string;
  who: string;
  action: string;
  target: string;
  ip: string;
  at: string;
};

export const auditLogs: AuditLog[] = [
  {
    id: "L-9001",
    who: "박구매",
    action: "견적 발송 (상품가 + 수수료)",
    target: "RQ-26081207",
    ip: "211.36.—.18",
    at: "08-23 13:41",
  },
  {
    id: "L-9000",
    who: "이물류",
    action: "입고 검수 완료 · 실측 1,240g",
    target: "IN-4106",
    ip: "211.36.—.24",
    at: "08-23 11:20",
  },
  {
    id: "L-8999",
    who: "이물류",
    action: "합배송 패킹 · 3건 → 1박스",
    target: "SH-7104",
    ip: "211.36.—.24",
    at: "08-23 10:02",
  },
  {
    id: "L-8998",
    who: "김운영",
    action: "운영자 권한 정지",
    target: "OP-5",
    ip: "211.36.—.18",
    at: "08-22 19:38",
  },
  {
    id: "L-8997",
    who: "최상담",
    action: "클레임 보상 승인 · $48.00",
    target: "CL-905",
    ip: "121.184.—.9",
    at: "08-22 16:12",
  },
  {
    id: "L-8996",
    who: "정정산",
    action: "환불 처리 (품절 취소분)",
    target: "PY-20512",
    ip: "121.184.—.9",
    at: "08-22 09:31",
  },
];

/** 항공 운송이 막히거나 통관에서 잡히는 품목 — 요청 접수 단계에서 걸러냅니다. */
export const restrictedItems = [
  {
    item: "리튬배터리 내장 응원봉",
    rule: "배터리 분리 후 발송 · 일부 국가 항공 불가",
    level: "조건부",
  },
  {
    item: "향수 · 네일 리무버 등 인화성",
    rule: "항공 운송 불가 — 접수 단계에서 거절",
    level: "금지",
  },
  {
    item: "식품 · 건강기능식품",
    rule: "국가별 검역 · 수량 제한 확인 필요",
    level: "조건부",
  },
  {
    item: "중고 전자기기 (배터리 포함)",
    rule: "특송만 가능 · 신고가액 필수",
    level: "조건부",
  },
  {
    item: "의약품 · 콘택트렌즈",
    rule: "대부분 국가에서 개인 반입 제한",
    level: "금지",
  },
  {
    item: "정품 인증 불가 명품",
    rule: "위조품 위험 — 접수 거절",
    level: "금지",
  },
];

/* ------------------------------------------------------------------ *
 * 대시보드 요약
 * ------------------------------------------------------------------ */

const paidToday = payments.filter((p) => p.status === "완료");

export const todaySummary = {
  grossUsd: 8420,
  grossChangePct: 12.4,
  requestCount: requests.length,
  requestChangePct: 8.1,
  revenueUsd: Math.round(
    requests.reduce((sum, request) => sum + request.feeUsd, 0),
  ),
  revenueChangePct: 6.4,
  shipmentsOut: shipments.filter((s) =>
    ["발송 완료", "배송 중", "배송 완료"].includes(s.status),
  ).length,
  shipmentChangePct: 4.2,
  newMembers: 38,
  newMemberChangePct: 21.5,
  pgFeeUsd: Math.round(paidToday.reduce((sum, p) => sum + p.feeUsd, 0)),
  pgFeeChangePct: -2.1,
};

/** "처리해야 할 일" — 국내 커머스 어드민 홈이 늘 여는 블록. */
export const todoBoard = [
  {
    key: "quote",
    label: "견적 대기",
    count: requestsByStatus("견적 대기").length,
    to: "/admin/requests",
    hint: "24시간 내 발송",
  },
  {
    key: "pay",
    label: "결제 대기",
    count: requestsByStatus("결제 대기").length,
    to: "/admin/requests",
    hint: "",
  },
  {
    key: "buy",
    label: "대리구매 진행",
    count: requestsByStatus("구매 진행").length,
    to: "/admin/requests",
    hint: "품절 확인",
  },
  {
    key: "inbound",
    label: "입고 예정",
    count: inbounds.filter((i) => i.status === "입고 예정").length,
    to: "/admin/inbound",
    hint: "",
  },
  {
    key: "hold",
    label: "검수 보류",
    count: inbounds.filter((i) => i.status === "검수 보류").length,
    to: "/admin/inbound",
    hint: "회원 확인 필요",
  },
  {
    key: "pack",
    label: "패킹 대기",
    count: shipments.filter(
      (s) => s.status === "출고 요청" || s.status === "패킹 중",
    ).length,
    to: "/admin/shipments",
    hint: "",
  },
  {
    key: "claim",
    label: "클레임",
    count: claims.filter((c) => c.status === "접수" || c.status === "조사 중")
      .length,
    to: "/admin/claims",
    hint: "",
  },
  {
    key: "cs",
    label: "미답변 문의",
    count: inquiries.filter((i) => i.status === "미답변").length,
    to: "/admin/support",
    hint: "24시간 내 응답",
  },
];
