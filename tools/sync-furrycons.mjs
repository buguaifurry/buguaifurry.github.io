#!/usr/bin/env node
/**
 * 从 FEC·兽展日历（https://www.furrycons.cn/）同步公开活动数据。
 *
 * 数据来源：
 *   1. 官网首页（Next.js __NEXT_DATA__）：全量活动（当前为 53 场）。
 *   2. 官网 legacy 近期活动接口（https://api.furrycons.cn/event/recent）：
 *      补充近期活动的详细地址与官方介绍原文。
 *
 * 用法：node tools/sync-furrycons.mjs
 * 输出：assets/js/official-events.js
 */
import { writeFile, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOMEPAGE = "https://www.furrycons.cn/";
const RECENT_API = "https://api.furrycons.cn/event/recent";
const here = dirname(fileURLToPath(import.meta.url));
const outFile = join(here, "..", "assets", "js", "official-events.js");
const UA = "LANPAW-Calendar-Sync/1.0 (static site calendar integration)";

function chinaDate(iso) {
  const time = new Date(iso).getTime();
  if (!Number.isFinite(time)) return "";
  return new Date(time + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function daysInclusive(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 1;
  return Math.max(1, Math.round((end - start) / 86400000) + 1);
}

function imageUrl(value) {
  if (!value) return "";
  const raw = String(value).trim();
  if (!raw) return "";
  if (raw.startsWith("//")) return `https:${raw}`;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://images.furrycons.cn/${raw.replace(/^\/+/, "")}`;
}

async function fetchText(url, asJson = false) {
  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: asJson ? "application/json" : "text/html" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`${url} 返回 HTTP ${response.status}`);
  return asJson ? response.json() : response.text();
}

function extractNextData(html) {
  const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!match) throw new Error("官网页面中未找到 __NEXT_DATA__ 数据载荷");
  return JSON.parse(match[1]);
}

function featureNames(list) {
  return (Array.isArray(list) ? list : [])
    .map((item) => (typeof item === "string" ? item : item && item.name))
    .filter((name) => typeof name === "string" && name.trim() && name.trim() !== "None");
}

function fromHomepage(entry, index) {
  if (!entry || !entry.urlKey) return null;
  const startDate = chinaDate(entry.startAt);
  if (!startDate) return null;
  const endDate = chinaDate(entry.endAt) || startDate;
  const orgs = [
    ...new Set(
      (Array.isArray(entry.organizations) ? entry.organizations : [])
        .map((org) => (org && org.name ? String(org.name).trim() : ""))
        .filter(Boolean)
    ),
  ];
  return {
    id: `fc-${entry.urlKey}`,
    urlKey: entry.urlKey,
    title: String(entry.name || "未命名活动").trim(),
    org: orgs[0] || "主办方待公布",
    orgs,
    city: (entry.region && entry.region.localName) || "待公布",
    startAt: entry.startAt,
    endAt: entry.endAt || entry.startAt,
    startDate,
    endDate,
    days: daysInclusive(startDate, endDate),
    venue: entry.placeName || "",
    address: "",
    detail: "",
    type: entry.type || "other",
    scale: entry.scale || "small",
    locationType: entry.locationType || "",
    features: featureNames(entry.features),
    status: "scheduled",
    url: `https://www.furrycons.cn/event/${entry.urlKey}`,
    image: imageUrl(entry.thumbnail),
    order: index,
  };
}

function fromRecent(entry, existing, index) {
  if (!entry || !entry.urlKey) return null;
  const startAt = entry.startDate || (existing && existing.startAt);
  const endAt = entry.endDate || (existing && existing.endAt) || startAt;
  const startDate = chinaDate(startAt);
  if (!startDate) return null;
  const endDate = chinaDate(endAt) || startDate;
  const orgName =
    (entry.organization && entry.organization.name) ||
    (existing && existing.org) ||
    "主办方待公布";
  return {
    id: `fc-${entry.urlKey}`,
    urlKey: entry.urlKey,
    title: String(entry.name || (existing && existing.title) || "未命名活动").trim(),
    org: String(orgName).trim(),
    orgs: [String(orgName).trim()],
    city: entry.city || (existing && existing.city) || "待公布",
    startAt,
    endAt,
    startDate,
    endDate,
    days: daysInclusive(startDate, endDate),
    venue: (existing && existing.venue) || "",
    address: entry.address || (existing && existing.address) || "",
    detail: entry.detail || (existing && existing.detail) || "",
    type: (existing && existing.type) || "other",
    scale: entry.scale || (existing && existing.scale) || "small",
    locationType: (existing && existing.locationType) || "",
    features: (existing && existing.features) || [],
    status: entry.status || (existing && existing.status) || "scheduled",
    url: entry.cnUrl || entry.globalUrl || (existing && existing.url) || `https://www.furrycons.cn/event/${entry.urlKey}`,
    image: imageUrl(entry.coverUrl) || (existing && existing.image) || "",
    order: existing ? existing.order : 1000 + index,
  };
}

async function main() {
  console.log("→ 读取 FEC·兽展日历官网首页…");
  const html = await fetchText(HOMEPAGE);
  const nextData = extractNextData(html);
  const rawEvents = nextData?.props?.pageProps?.events;
  if (!Array.isArray(rawEvents) || rawEvents.length === 0) {
    throw new Error("官网首页数据中没有活动，已中止写入");
  }

  const byKey = new Map();
  rawEvents.forEach((entry, index) => {
    const event = fromHomepage(entry, index);
    if (event) byKey.set(event.urlKey, event);
  });
  console.log(`  首页活动：${byKey.size} 场`);

  let recentCount = 0;
  try {
    console.log("→ 读取官网近期活动接口，补充活动详情…");
    const recent = await fetchText(RECENT_API, true);
    const rows = Array.isArray(recent?.data) ? recent.data : [];
    rows.forEach((entry, index) => {
      if (!entry || !entry.urlKey) return;
      const existing = byKey.get(entry.urlKey);
      const merged = fromRecent(entry, existing, index);
      if (merged) {
        byKey.set(merged.urlKey, merged);
        recentCount += 1;
      }
    });
    console.log(`  近期活动详情：${recentCount} 场`);
  } catch (error) {
    console.warn(`  ! 近期活动接口读取失败，仅写入首页快照：${error.message}`);
  }

  const events = [...byKey.values()]
    .filter((event) => event.startDate)
    .sort(
      (a, b) =>
        a.startDate.localeCompare(b.startDate) ||
        (a.startAt || "").localeCompare(b.startAt || "") ||
        a.order - b.order ||
        a.title.localeCompare(b.title, "zh-Hans-CN")
    );
  const snapshot = {
    source: {
      name: "FEC·兽展日历",
      homepage: HOMEPAGE,
      recentApi: RECENT_API,
      docs: "https://docs.furrycons.cn/docs",
      attribution: "活动数据来自 FEC·兽展日历（furrycons.cn），活动解释权归各主办方所有。",
    },
    fetchedAt: new Date().toISOString(),
    total: events.length,
    events,
  };
  const content = `/* 本文件由 tools/sync-furrycons.mjs 自动生成，请勿手动修改。 */\nwindow.FURRYCONS_SNAPSHOT = ${JSON.stringify(snapshot, null, 2)};\n`;
  try {
    await readFile(outFile, "utf8");
  } catch {
    /* 首次生成 */
  }
  await writeFile(outFile, content, "utf8");
  console.log(`✓ 已写入 ${outFile}`);
  console.log(`  共 ${events.length} 场活动，抓取时间 ${snapshot.fetchedAt}`);
  const withDetail = events.filter((event) => event.detail).length;
  console.log(`  其中 ${withDetail} 场带有官网活动介绍，${events.filter((event) => event.address).length} 场带有详细地址`);
}

main().catch((error) => {
  console.error(`同步失败：${error.message}`);
  process.exitCode = 1;
});
