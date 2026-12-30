/**
 * 生成站内全部原创 SVG 插画素材。
 * 运行：node tools/build-art.mjs
 */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const avatar = require("../assets/js/avatar.js");
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "assets", "img");
mkdirSync(outDir, { recursive: true });

const characters = [
  ["char-01", { species: "fox", palette: "glacier", accessory: "scarf", eye: "ice", bg: "auto" }],
  ["char-02", { species: "wolf", palette: "mist", accessory: "none", eye: "ice", bg: "auto" }],
  ["char-03", { species: "cat", palette: "sky", accessory: "bow", eye: "ice", bg: "auto" }],
  ["char-04", { species: "bunny", palette: "mint", accessory: "flower", eye: "aqua", bg: "mint" }],
  ["char-05", { species: "dragon", palette: "midnight", accessory: "headphones", eye: "amber", bg: "lilac" }],
  ["char-06", { species: "cat", palette: "silver", accessory: "glasses", eye: "violet", bg: "auto" }],
  ["char-07", { species: "fox", palette: "sky", accessory: "headphones", eye: "ice", bg: "auto" }],
  ["char-08", { species: "bunny", palette: "sky", accessory: "scarf", eye: "aqua", bg: "auto" }],
  ["char-09", { species: "dragon", palette: "midnight", accessory: "glasses", eye: "amber", bg: "night" }],
  ["char-10", { species: "cat", palette: "mist", accessory: "scarf", eye: "coral", bg: "auto" }],
  ["char-11", { species: "wolf", palette: "glacier", accessory: "flower", eye: "amber", bg: "lilac" }],
  ["char-12", { species: "bunny", palette: "silver", accessory: "bow", eye: "violet", bg: "auto" }],
];

for (const [id, cfg] of characters) {
  writeFileSync(join(outDir, `${id}.svg`), avatar.createSVG(cfg), "utf8");
}

// 首页主视觉：与「澜澜」同一角色，增加一枚大号专属构图。
writeFileSync(
  join(outDir, "hero-mascot.svg"),
  avatar.createSVG({ species: "fox", palette: "glacier", accessory: "scarf", eye: "ice", bg: "auto" }),
  "utf8"
);

/* ------------------------------------------------------------------ */
/* 画廊与场景插画                                                       */
/* ------------------------------------------------------------------ */

const dataUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

function spark(x, y, s, fill = "#FFFFFF", opacity = 1) {
  const k = Number((s * 0.28).toFixed(2));
  return `<path d="M${x} ${y - s} Q${x + k} ${y - k} ${x + s} ${y} Q${x + k} ${y + k} ${x} ${y + s} Q${x - k} ${y + k} ${x - s} ${y} Q${x - k} ${y - k} ${x} ${y - s}Z" fill="${fill}" opacity="${opacity}"/>`;
}

function snowPaw(x, y, s, fill, opacity = 1, rotate = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${s})" fill="${fill}" opacity="${opacity}">
    <path d="M0 8 C-12 8 -20 1 -16 -8 C-11 -14 -5 -10 0 -3 C5 -10 11 -14 16 -8 C20 1 12 8 0 8Z"/>
    <ellipse cx="-20" cy="-15" rx="6" ry="8.5" transform="rotate(-24 -20 -15)"/><ellipse cx="-7" cy="-25" rx="6" ry="9" transform="rotate(-7 -7 -25)"/>
    <ellipse cx="7" cy="-25" rx="6" ry="9" transform="rotate(7 7 -25)"/><ellipse cx="20" cy="-15" rx="6" ry="8.5" transform="rotate(24 20 -15)"/>
  </g>`;
}

function art01() {
  const wolf = avatar.createSVG({ species: "wolf", palette: "glacier", accessory: "none", eye: "ice", bg: "night" });
  void wolf;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 560" role="img" aria-label="雾港来信：月夜港口提灯的雪狼">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061735"/><stop offset=".5" stop-color="#123C86"/><stop offset="1" stop-color="#7DC2FF"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2D69C2"/><stop offset=".35" stop-color="#113A79"/><stop offset="1" stop-color="#071C42"/></linearGradient>
    <radialGradient id="moon"><stop offset="0" stop-color="#F4FBFF"/><stop offset=".7" stop-color="#D7ECFF"/><stop offset="1" stop-color="#A9D4FF"/></radialGradient>
    <radialGradient id="lamp"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".45" stop-color="#FFD681" stop-opacity=".32"/><stop offset="1" stop-color="#FFD681" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF2BC" stop-opacity=".42"/><stop offset="1" stop-color="#FFF2BC" stop-opacity="0"/></linearGradient>
    <linearGradient id="coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F4F9F"/><stop offset="1" stop-color="#0A214C"/></linearGradient>
    <linearGradient id="tail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#76B9FF"/><stop offset="1" stop-color="#2B65CE"/></linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>
  <rect width="440" height="560" fill="url(#sky)"/>
  <g fill="#FFFFFF"><circle cx="44" cy="76" r="2.2" opacity=".8"/><circle cx="112" cy="42" r="1.6" opacity=".6"/><circle cx="174" cy="92" r="2.4" opacity=".7"/><circle cx="246" cy="54" r="1.8" opacity=".6"/><circle cx="384" cy="188" r="2" opacity=".65"/><circle cx="64" cy="186" r="1.5" opacity=".45"/><circle cx="146" cy="138" r="1.8" opacity=".5"/></g>
  ${spark(84, 112, 8, "#FFFFFF", 0.85)}${spark(220, 122, 6, "#FFFFFF", 0.7)}${spark(408, 76, 7, "#FFFFFF", 0.8)}${spark(286, 32, 5, "#FFFFFF", 0.65)}
  <circle cx="326" cy="102" r="96" fill="#CFE8FF" opacity=".17" filter="url(#blur)"/>
  <circle cx="326" cy="102" r="46" fill="url(#moon)"/>
  <g fill="#9BC5F2" opacity=".32"><circle cx="312" cy="90" r="8"/><circle cx="340" cy="116" r="11"/><circle cx="344" cy="80" r="4"/><circle cx="307" cy="122" r="4.5"/></g>
  <path d="M0 212 C80 184 136 216 206 194 C272 174 328 204 440 176 L440 340 L0 340Z" fill="#BFE2FF" opacity=".18"/>
  <path d="M0 270 C70 250 144 274 214 256 C300 236 366 262 440 244 L440 350 L0 350Z" fill="#D3EBFF" opacity=".16"/>
  <!-- 灯塔 -->
  <polygon points="370,206 440,126 440,306" fill="url(#beam)"/>
  <circle cx="373" cy="208" r="70" fill="#FFE5A0" opacity=".18" filter="url(#blur)"/>
  <path d="M356 390 L361 236 L383 236 L392 390Z" fill="#EAF5FF"/>
  <path d="M360 278 L386 278 L388 308 L358 308Z" fill="#2C64CF"/><path d="M358 338 L390 338 L391 368 L356 368Z" fill="#2C64CF"/>
  <rect x="355" y="222" width="34" height="16" rx="5" fill="#183B79"/><rect x="363" y="200" width="18" height="24" rx="4" fill="#FFE08A"/>
  <path d="M356 200 L372 178 L388 200Z" fill="#122E63"/><rect x="370" y="172" width="4" height="14" rx="2" fill="#D8EBFF"/>
  <rect x="349" y="234" width="46" height="5" rx="2.5" fill="#0C2552"/>
  <path d="M352 392 C352 406 340 418 316 430 L440 438 L440 392Z" fill="#071A3B" opacity=".72"/>
  <!-- 远岸房屋 -->
  <g fill="#0B2652"><rect x="20" y="338" width="58" height="40"/><path d="M14 338 L49 314 L84 338Z" fill="#173B78"/><rect x="86" y="324" width="48" height="52"/><path d="M80 324 L110 302 L140 324Z" fill="#1B4387"/><rect x="146" y="344" width="42" height="34"/></g>
  <g fill="#FFE08A"><rect x="34" y="350" width="9" height="12" rx="2"/><rect x="51" y="350" width="9" height="12" rx="2"/><rect x="102" y="338" width="8" height="11" rx="2"/><rect x="116" y="338" width="8" height="11" rx="2" opacity=".6"/><rect x="162" y="354" width="8" height="8" rx="2"/></g>
  <!-- 海面 -->
  <rect x="0" y="372" width="440" height="188" fill="url(#sea)"/>
  <g fill="none" stroke="#B8DFFF" stroke-linecap="round"><path d="M22 392 Q52 386 84 392 T146 392" stroke-width="3" opacity=".28"/><path d="M230 402 Q262 395 294 402 T360 402" stroke-width="3" opacity=".24"/><path d="M20 438 Q58 430 98 438 T178 438" stroke-width="4" opacity=".2"/><path d="M322 430 Q360 422 400 430 T440 428" stroke-width="3" opacity=".25"/><path d="M64 484 Q118 474 172 484 T278 484" stroke-width="4" opacity=".16"/></g>
  <g fill="#FFE08A" opacity=".5"><rect x="312" y="396" width="42" height="5" rx="2.5"/><rect x="320" y="410" width="26" height="5" rx="2.5"/><rect x="325" y="425" width="14" height="4" rx="2"/><rect x="367" y="444" width="26" height="4" rx="2" opacity=".55"/></g>
  <g fill="#CFE9FF" opacity=".35"><rect x="64" y="378" width="22" height="3" rx="1.5"/><rect x="118" y="382" width="34" height="3" rx="1.5"/><rect x="198" y="374" width="18" height="3" rx="1.5"/></g>
  <!-- 邮轮与飞鸟 -->
  <g fill="#0A2450"><path d="M70 360 L146 360 L136 374 L80 374Z"/><rect x="94" y="342" width="36" height="18" rx="2"/><rect x="108" y="328" width="8" height="16"/><path d="M112 328 L112 310 L136 322 L112 326Z" fill="#2457AF"/></g>
  <g fill="#FFE08A"><rect x="100" y="347" width="6" height="6" rx="1"/><rect x="112" y="347" width="6" height="6" rx="1"/><rect x="122" y="353" width="4" height="4"/></g>
  <g fill="none" stroke="#D6ECFF" stroke-width="2.5" stroke-linecap="round" opacity=".7"><path d="M254 152 Q262 144 270 152 Q278 144 286 152"/><path d="M232 170 Q238 164 244 170 Q250 164 256 170"/></g>
  <!-- 码头 -->
  <path d="M0 470 L440 448 L440 470 L0 498Z" fill="#0B2148"/>
  <path d="M0 470 L440 448" stroke="#5FA6F7" stroke-width="3" opacity=".45"/>
  <g stroke="#0A1A38" stroke-width="8"><path d="M28 492 L28 560"/><path d="M118 484 L118 560"/><path d="M214 476 L214 560"/><path d="M360 468 L360 560"/></g>
  <!-- 提灯的雪狼 -->
  <ellipse cx="168" cy="548" rx="108" ry="18" fill="#05132C" opacity=".55"/>
  <path d="M252 528 C310 510 354 522 376 548 C336 552 292 550 250 542Z" fill="url(#tail)"/>
  <path d="M350 528 C360 532 370 540 376 548 C360 550 346 549 334 547 C342 542 348 534 350 528Z" fill="#EAF6FF"/>
  <path d="M90 560 C86 500 106 464 146 448 C190 460 222 498 226 560Z" fill="url(#coat)"/>
  <path d="M112 560 C110 512 122 480 146 464" fill="none" stroke="#71B7FF" stroke-width="5" stroke-linecap="round" opacity=".5"/>
  <!-- 手臂与提灯 -->
  <path d="M187 478 C210 480 230 498 238 518 C230 528 214 526 202 516 C192 506 186 494 187 478Z" fill="#1B4A9A"/>
  <path d="M232 512 Q248 520 254 530" fill="none" stroke="#C7E4FF" stroke-width="7" stroke-linecap="round"/>
  <circle cx="260" cy="504" r="64" fill="url(#lamp)"/>
  <path d="M252 518 L252 484 Q252 476 260 476 Q268 476 268 484 L268 518" fill="none" stroke="#0A214C" stroke-width="4"/>
  <rect x="244" y="510" width="32" height="40" rx="8" fill="#E9F6FF" stroke="#173E84" stroke-width="3"/>
  <rect x="251" y="517" width="18" height="25" rx="5" fill="#FFE08A"/>
  <circle cx="260" cy="530" r="6" fill="#FFF6D4"/><circle cx="260" cy="530" r="22" fill="#FFE08A" opacity=".22"/>
  <!-- 头部 -->
  <path d="M113 416 L102 362 Q101 350 112 356 L146 384Z" fill="#163E86"/>
  <path d="M186 410 L208 360 Q214 350 220 360 L226 410Z" fill="#10316B"/>
  <path d="M116 402 L109 371 L128 388Z" fill="#7FBFFF" opacity=".55"/><path d="M199 401 L212 369 L217 401Z" fill="#5C9BFF" opacity=".45"/>
  <ellipse cx="169" cy="420" rx="49" ry="45" fill="#173F88"/>
  <path d="M126 410 C126 390 142 376 166 374" fill="none" stroke="#A9D8FF" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  <path d="M148 456 C140 470 128 476 114 478 C126 462 132 450 138 438Z" fill="#8CC5FF" opacity=".75"/>
  <path d="M190 448 C196 462 206 472 216 480 C206 464 202 450 198 438Z" fill="#173F88"/>
  <!-- 围巾 -->
  <path d="M124 452 C144 464 182 464 208 450 L214 474 C190 490 146 490 118 474Z" fill="#4D92F8"/>
  <path d="M130 460 C150 470 180 470 202 460" fill="none" stroke="#B6DEFF" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <path d="M202 478 L224 482 L218 532 L196 526Z" fill="#3E82EC"/>
  <path d="M204 491 L221 494 M201 505 L218 508 M199 518 L216 521" stroke="#AFD9FF" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>
  ${spark(200, 470, 6, "#FFF2BF", 0.9)}${spark(282, 466, 5, "#FFF2BF", 0.85)}
  <g fill="#FFE08A" opacity=".7"><circle cx="306" cy="488" r="2.4"/><circle cx="318" cy="510" r="1.8"/><circle cx="294" cy="528" r="2"/></g>
  <path d="M0 548 C90 536 180 552 270 544 C340 538 398 548 440 540 L440 560 L0 560Z" fill="#06152F" opacity=".42"/>
</svg>`;
}

function art02() {
  const cloud = (x, y, s, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#FFFFFF" opacity="${op}">
    <ellipse cx="0" cy="0" rx="70" ry="28"/><circle cx="-38" cy="-16" r="28"/><circle cx="-6" cy="-32" r="38"/><circle cx="38" cy="-20" r="30"/><circle cx="66" cy="-4" r="20"/>
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" role="img" aria-label="云朵午睡指南：蜷在云上熟睡的蓝色小狐狸">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DD3FF"/><stop offset=".52" stop-color="#DEEFFF"/><stop offset="1" stop-color="#FBFDFF"/></linearGradient>
    <linearGradient id="fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B7DEFF"/><stop offset=".4" stop-color="#69A7FA"/><stop offset="1" stop-color="#3B76E1"/></linearGradient>
    <linearGradient id="tail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8CC3FF"/><stop offset="1" stop-color="#4A86EC"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#FFF4CE"/><stop offset=".75" stop-color="#FFE5A0"/><stop offset="1" stop-color="#FFE5A0" stop-opacity="0"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="12"/></filter>
  </defs>
  <rect width="480" height="480" fill="url(#sky)"/>
  <circle cx="378" cy="96" r="112" fill="url(#sun)" opacity=".8"/>
  <circle cx="378" cy="96" r="56" fill="#FFF0B8"/>
  ${cloud(96, 104, 0.78, 0.8)}${cloud(330, 170, 0.56, 0.62)}${cloud(438, 258, 0.58, 0.55)}
  ${spark(64, 64, 9, "#FFFFFF", 0.9)}${spark(250, 72, 7, "#FFFFFF", 0.85)}${spark(440, 154, 6, "#FFFFFF", 0.8)}${spark(110, 210, 5, "#FFFFFF", 0.8)}
  <g fill="#B2D8FF" opacity=".55"><circle cx="34" cy="186" r="3"/><circle cx="206" cy="152" r="2.5"/><circle cx="310" cy="228" r="2"/><circle cx="448" cy="352" r="3"/></g>
  <!-- 远处云层 -->
  ${cloud(66, 414, 1.2, 0.54)}${cloud(420, 408, 1.16, 0.6)}
  <!-- 主云朵 -->
  <ellipse cx="250" cy="344" rx="150" ry="34" fill="#79B7FF" opacity=".24" filter="url(#soft)"/>
  <g fill="#F5FBFF"><ellipse cx="90" cy="350" rx="58" ry="32"/><circle cx="112" cy="322" r="38"/><ellipse cx="160" cy="344" rx="64" ry="38"/><circle cx="207" cy="314" r="46"/><ellipse cx="262" cy="340" rx="72" ry="46"/><circle cx="316" cy="313" r="48"/><ellipse cx="368" cy="345" rx="68" ry="38"/><circle cx="394" cy="328" r="34"/></g>
  <g fill="#D8ECFF" opacity=".8"><path d="M62 370 Q142 394 240 388 Q322 384 422 364 Q352 408 236 410 Q136 408 62 370Z"/></g>
  <!-- 睡狐：尾巴 -->
  <path d="M282 300 C350 262 414 284 398 332 C384 370 316 366 286 334 C320 338 354 322 352 304 C350 290 320 288 292 302Z" fill="url(#tail)"/>
  <path d="M374 300 C394 310 400 326 392 340 C378 348 360 344 348 334 C362 330 372 318 374 300Z" fill="#F4FAFF"/>
  <!-- 身体 -->
  <ellipse cx="264" cy="294" rx="102" ry="53" transform="rotate(-9 264 294)" fill="url(#fur)"/>
  <path d="M182 309 C212 326 274 334 326 310 C300 340 220 346 182 309Z" fill="#D7EDFF" opacity=".8"/>
  <!-- 头与耳朵 -->
  <path d="M118 264 L98 210 Q95 200 106 204 L154 228Z" fill="url(#fur)"/><path d="M118 252 L106 220 L138 235Z" fill="#FFD4E4"/>
  <path d="M162 226 L182 178 Q188 168 194 180 L204 232Z" fill="url(#fur)"/><path d="M173 226 L184 193 L192 230Z" fill="#FFD4E4"/>
  <ellipse cx="154" cy="270" rx="57" ry="53" fill="url(#fur)"/>
  <path d="M106 272 C118 278 132 278 142 270 Z" fill="#F8FCFF"/>
  <path d="M122 282 C138 290 152 288 162 280 C182 286 198 278 204 262 L212 282 C194 300 165 306 144 300Z" fill="#F8FCFF" opacity=".95"/>
  <path d="M132 230 C138 220 148 214 158 212 C160 204 168 202 174 208 C182 202 192 205 194 214" fill="none" stroke="#C7E5FF" stroke-width="7" stroke-linecap="round" opacity=".7"/>
  <!-- 睡脸 -->
  <path d="M126 262 Q136 271 146 262" fill="none" stroke="#163362" stroke-width="4" stroke-linecap="round"/>
  <path d="M167 261 Q177 270 187 260" fill="none" stroke="#163362" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="116" cy="279" rx="11" ry="6" fill="#FFB7CE" opacity=".7"/><ellipse cx="194" cy="277" rx="11" ry="6" fill="#FFB7CE" opacity=".7"/>
  <path d="M151 270 C155 267 163 267 167 270 C166 276 162 280 159 282 C156 280 152 276 151 270Z" fill="#153360"/>
  <path d="M159 282 Q159 288 151 289 M159 282 Q159 288 167 289" fill="none" stroke="#153360" stroke-width="2.5" stroke-linecap="round"/>
  <g transform="rotate(-8 112 330)" fill="#6BA6F8"><ellipse cx="112" cy="330" rx="13" ry="20"/><ellipse cx="98" cy="313" rx="6" ry="8" transform="rotate(-20 98 313)"/><ellipse cx="112" cy="307" rx="6" ry="8"/><ellipse cx="126" cy="314" rx="6" ry="8" transform="rotate(22 126 314)"/></g>
  <!-- 星星与睡眠符号 -->
  <g font-family="Segoe UI, Arial, sans-serif" font-weight="800" fill="#FFFFFF" opacity=".92"><text x="228" y="168" font-size="34" transform="rotate(-8 228 168)">z</text><text x="256" y="140" font-size="25" transform="rotate(-4 256 140)">z</text><text x="278" y="122" font-size="18">z</text></g>
  ${spark(330, 232, 9, "#FFF0B8", 0.95)}${spark(72, 304, 7, "#FFFFFF", 0.9)}${spark(412, 180, 6, "#FFF0B8", 0.8)}
  <g fill="#FFFFFF" opacity=".85"><circle cx="262" cy="196" r="3"/><circle cx="304" cy="172" r="2"/><circle cx="52" cy="362" r="3"/><circle cx="430" cy="382" r="3"/></g>
</svg>`;
}

function art03() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400" role="img" aria-label="第七号极光车站：雪夜中亮着暖灯的极地小站">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06142F"/><stop offset=".55" stop-color="#123773"/><stop offset="1" stop-color="#4F88D9"/></linearGradient>
    <linearGradient id="aurora" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#79F2D6" stop-opacity="0"/><stop offset=".25" stop-color="#79F2D6" stop-opacity=".8"/><stop offset=".6" stop-color="#5FA8FF" stop-opacity=".75"/><stop offset="1" stop-color="#B18CFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DAF0FF"/><stop offset="1" stop-color="#8EBCED"/></linearGradient>
    <linearGradient id="mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#335FA8"/><stop offset="1" stop-color="#112C5F"/></linearGradient>
    <radialGradient id="lamp"><stop offset="0" stop-color="#FFE8A4" stop-opacity=".95"/><stop offset=".35" stop-color="#FFD87F" stop-opacity=".35"/><stop offset="1" stop-color="#FFD87F" stop-opacity="0"/></radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="blur2"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <rect width="560" height="400" fill="url(#sky)"/>
  <g fill="#FFFFFF"><circle cx="44" cy="62" r="1.8" opacity=".8"/><circle cx="98" cy="36" r="1.2" opacity=".6"/><circle cx="170" cy="72" r="2" opacity=".75"/><circle cx="250" cy="42" r="1.4" opacity=".6"/><circle cx="392" cy="54" r="1.8" opacity=".7"/><circle cx="466" cy="94" r="1.4" opacity=".55"/><circle cx="520" cy="42" r="1.8" opacity=".7"/><circle cx="308" cy="96" r="1.2" opacity=".55"/></g>
  ${spark(140, 92, 7, "#FFFFFF", 0.8)}${spark(468, 122, 6, "#FFFFFF", 0.8)}${spark(76, 122, 5, "#FFFFFF", 0.65)}
  <!-- 极光 -->
  <g filter="url(#blur)">
    <path d="M-20 160 C80 72 128 152 214 92 C296 34 350 112 448 62 C506 32 550 58 590 30 L590 98 C520 108 488 78 438 108 C344 162 284 94 204 140 C122 188 76 132 -20 206Z" fill="url(#aurora)" opacity=".65"/>
    <path d="M-20 198 C70 126 142 186 230 126 C308 74 382 142 474 96 C530 70 566 92 590 74 L590 112 C520 144 480 102 436 128 C352 176 292 112 216 164 C136 218 66 164 -20 228Z" fill="url(#aurora)" opacity=".46"/>
  </g>
  <g fill="none" filter="url(#blur2)" opacity=".5"><path d="M0 158 C84 82 132 152 214 96 C294 42 352 114 448 68" stroke="#9BF6E1" stroke-width="4"/><path d="M0 208 C74 140 140 190 230 132 C310 82 380 146 470 102" stroke="#9BC8FF" stroke-width="3"/></g>
  <!-- 雪山 -->
  <path d="M0 276 L62 220 L112 250 L172 180 L228 238 L282 206 L340 256 L406 196 L468 246 L522 218 L560 248 L560 330 L0 330Z" fill="url(#mtn)"/>
  <g fill="#D5EAFF" opacity=".88"><path d="M148 201 L172 180 L196 206 L180 200 L168 210 L160 198Z"/><path d="M388 212 L406 196 L428 218 L414 211 L404 220 L397 211Z"/><path d="M50 229 L62 220 L82 239 L68 232 L62 238Z"/><path d="M512 226 L522 218 L538 233 L526 229 L520 234Z"/></g>
  <!-- 雪地 -->
  <path d="M0 298 C88 282 180 300 278 292 C382 284 468 288 560 280 L560 400 L0 400Z" fill="url(#snow)"/>
  <path d="M0 322 C96 310 190 324 276 318 C372 312 460 312 560 304" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".45"/>
  <!-- 铁轨 -->
  <path d="M232 400 L304 302 L316 302 L338 400Z" fill="#5C7FB4"/>
  <g stroke="#294F8A" stroke-width="2.5"><path d="M262 322 L310 324"/><path d="M252 338 L322 341"/><path d="M243 356 L332 359"/><path d="M232 376 L342 380"/><path d="M218 396 L352 400"/></g>
  <g stroke="#EAF6FF" stroke-width="2" opacity=".85"><path d="M288 302 L242 400"/><path d="M298 302 L336 400"/></g>
  <!-- 站台与灯 -->
  <path d="M332 310 L560 296 L560 332 L332 344Z" fill="#0D2854"/>
  <path d="M332 310 L560 296" stroke="#8DC4FF" stroke-width="2" opacity=".6"/>
  <g fill="#0B2248"><rect x="384" y="252" width="7" height="66"/><rect x="480" y="248" width="7" height="66"/></g>
  <path d="M366 252 L542 240 L522 220 L394 230Z" fill="#1D4587"/>
  <path d="M366 252 L542 240" stroke="#B7DDFF" stroke-width="4" opacity=".7"/>
  <!-- 站牌 -->
  <rect x="462" y="262" width="68" height="36" rx="9" fill="#F2FAFF" stroke="#1C407D" stroke-width="4"/>
  <text x="496" y="288" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#173C7D">07</text>
  <circle cx="520" cy="258" r="36" fill="url(#lamp)"/>
  <rect x="514" y="248" width="12" height="16" rx="4" fill="#FFE08A"/>
  <!-- 站房 -->
  <path d="M352 310 L352 270 L386 248 L436 270 L436 310Z" fill="#173E7C"/>
  <path d="M342 272 L386 240 L447 272Z" fill="#0B224B"/>
  <rect x="384" y="284" width="20" height="26" rx="4" fill="#FFE08A"/><rect x="411" y="278" width="16" height="17" rx="3" fill="#FFD47A"/>
  <path d="M382 262 L382 240" stroke="#FFE08A" stroke-width="3" opacity=".8"/><circle cx="382" cy="260" r="28" fill="url(#lamp)" opacity=".7"/>
  <!-- 远处的列车 -->
  <g fill="#0A2148"><rect x="60" y="278" width="150" height="28" rx="8"/><rect x="82" y="264" width="102" height="18" rx="5"/><path d="M137 264 L137 246 L156 264Z" fill="#173B76"/></g>
  <g fill="#FFE08A"><rect x="76" y="272" width="12" height="8" rx="2"/><rect x="96" y="272" width="12" height="8" rx="2"/><rect x="116" y="272" width="12" height="8" rx="2"/><rect x="136" y="272" width="12" height="8" rx="2"/><rect x="156" y="272" width="12" height="8" rx="2"/></g>
  <circle cx="70" cy="294" r="24" fill="url(#lamp)" opacity=".75"/>
  <!-- 旅人剪影 -->
  <ellipse cx="210" cy="370" rx="44" ry="9" fill="#4C76AE" opacity=".5"/>
  <path d="M214 326 C240 318 258 336 264 356 C242 360 222 350 208 338Z" fill="#3868B4"/>
  <path d="M254 344 C260 348 265 352 268 358 C256 360 246 360 238 356 C246 352 251 348 254 344Z" fill="#EAF6FF"/>
  <path d="M188 370 C188 342 198 326 214 318 C230 326 240 344 242 370Z" fill="#123064"/>
  <ellipse cx="213" cy="304" rx="21" ry="19" fill="#1C4183"/>
  <path d="M197 296 L189 270 Q188 263 195 267 L214 282Z" fill="#173A76"/><path d="M219 281 L235 266 Q241 262 239 270 L234 298Z" fill="#173A76"/>
  <path d="M197 319 C206 326 224 326 232 318 L235 331 C222 337 204 337 193 331Z" fill="#6BA8FE"/>
  <path d="M225 331 L236 334 L233 360 L222 357Z" fill="#4F8EF2"/>
  ${snowPaw(248, 374, 0.55, "#5F8FC7", 0.75, 20)}${snowPaw(284, 378, 0.5, "#5F8FC7", 0.65, 18)}${snowPaw(316, 384, 0.46, "#5F8FC7", 0.55, 20)}
  <!-- 雪花 -->
  <g fill="#FFFFFF" opacity=".85"><circle cx="92" cy="178" r="2.4"/><circle cx="150" cy="226" r="1.8"/><circle cx="360" cy="122" r="2.2"/><circle cx="430" cy="184" r="1.8"/><circle cx="520" cy="172" r="2.4"/><circle cx="486" cy="272" r="1.8"/><circle cx="60" cy="332" r="2"/><circle cx="308" cy="252" r="1.6"/><circle cx="396" cy="324" r="1.8"/></g>
  ${spark(86, 244, 5, "#FFFFFF", 0.8)}${spark(482, 138, 6, "#FFFFFF", 0.8)}
  <text x="26" y="382" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="3" fill="#EAF6FF" opacity=".72">AURORA STATION · LINE 07</text>
</svg>`;
}

function art04() {
  const face = dataUri(avatar.createSVG({ species: "dragon", palette: "midnight", accessory: "headphones", eye: "amber", bg: "night" }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 560" role="img" aria-label="深海电台 03:17：戴着耳机的雾龙在舷窗直播间播音">
  <defs>
    <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#051634"/><stop offset=".42" stop-color="#0B3474"/><stop offset="1" stop-color="#0A6B98"/></linearGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7F4FF" stop-opacity=".32"/><stop offset="1" stop-color="#B7F4FF" stop-opacity="0"/></linearGradient>
    <radialGradient id="portal"><stop offset=".7" stop-color="#5DE4FF" stop-opacity=".22"/><stop offset=".9" stop-color="#5DE4FF" stop-opacity=".08"/><stop offset="1" stop-color="#5DE4FF" stop-opacity="0"/></radialGradient>
    <clipPath id="portrait"><circle cx="220" cy="238" r="122"/></clipPath>
    <filter id="blur"><feGaussianBlur stdDeviation="10"/></filter>
  </defs>
  <rect width="440" height="560" fill="url(#deep)"/>
  <g opacity=".25"><polygon points="40,0 115,0 222,440 146,440" fill="url(#ray)"/><polygon points="214,0 252,0 320,430 270,440" fill="url(#ray)"/><polygon points="334,0 386,0 380,420 332,430" fill="url(#ray)"/></g>
  <!-- 鱼群与气泡 -->
  <g fill="#124D8D" opacity=".65"><path d="M34 138 Q58 124 82 138 L96 128 L92 148 L96 168 L82 158 Q58 172 34 158 Q50 148 34 138Z"/><path d="M334 96 Q356 84 378 96 L392 86 L388 106 L392 126 L378 116 Q356 128 334 116 Q350 106 334 96Z"/><path d="M364 330 Q380 321 396 330 L406 322 L403 338 L406 352 L396 344 Q380 353 364 344 Q376 337 364 330Z"/></g>
  <g fill="#89D9FF" opacity=".7"><circle cx="44" cy="78" r="5"/><circle cx="62" cy="62" r="3"/><circle cx="324" cy="176" r="6"/><circle cx="344" cy="154" r="3.5"/><circle cx="396" cy="262" r="4"/><circle cx="30" cy="252" r="7"/><circle cx="50" cy="230" r="3.5"/><circle cx="406" cy="410" r="5"/><circle cx="388" cy="386" r="3"/></g>
  <g fill="none" stroke="#A5E9FF" stroke-width="2" opacity=".45"><circle cx="44" cy="78" r="10"/><circle cx="324" cy="176" r="12"/><circle cx="30" cy="252" r="14"/><circle cx="406" cy="410" r="10"/></g>
  <!-- 舷窗 -->
  <circle cx="220" cy="238" r="168" fill="url(#portal)"/>
  <circle cx="220" cy="238" r="148" fill="none" stroke="#56C9F4" stroke-width="3" stroke-dasharray="2 13" stroke-linecap="round" opacity=".55"/>
  <circle cx="220" cy="238" r="140" fill="#0B2656" stroke="#BEEBFF" stroke-width="9" opacity=".95"/>
  <circle cx="220" cy="238" r="131" fill="#0E2C60" stroke="#4697E8" stroke-width="4"/>
  <g clip-path="url(#portrait)"><image x="98" y="116" width="244" height="244" href="${face}"/><rect x="96" y="116" width="248" height="248" fill="#2EA9FF" opacity=".14"/></g>
  <circle cx="220" cy="238" r="122" fill="none" stroke="#8BE6FF" stroke-width="3" opacity=".65"/>
  <g fill="#D8F4FF"><circle cx="220" cy="104" r="4"/><circle cx="351" cy="165" r="4"/><circle cx="376" cy="282" r="4"/><circle cx="293" cy="381" r="4"/><circle cx="131" cy="360" r="4"/><circle cx="76" cy="204" r="4"/></g>
  <path d="M180 122 Q220 106 260 122" fill="none" stroke="#E4F8FF" stroke-width="5" stroke-linecap="round" opacity=".35"/>
  <!-- 信号波形 -->
  <g fill="none" stroke="#7BE8FF" stroke-linecap="round"><path d="M64 404 Q73 386 82 404 T100 404 T118 404 T136 404 T154 404" stroke-width="4" opacity=".65"/><path d="M286 404 Q295 386 304 404 T322 404 T340 404 T358 404 T376 404" stroke-width="4" opacity=".5"/></g>
  <!-- ON AIR -->
  <g transform="translate(60 52)"><rect width="112" height="36" rx="18" fill="#EAF8FF"/><circle cx="24" cy="18" r="6" fill="#FF6E97"/><text x="40" y="24" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="800" letter-spacing="2" fill="#14356D">ON AIR</text></g>
  <g transform="translate(286 48)"><rect width="94" height="36" rx="18" fill="#0B2856" stroke="#67CFF5" stroke-opacity=".45"/><text x="47" y="24" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#CDEEFF">FM 88.7</text></g>
  <!-- 底部字幕 -->
  <text x="220" y="486" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="800" letter-spacing="8" fill="#F2FBFF">DEEP SEA RADIO</text>
  <text x="220" y="522" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="600" letter-spacing="6" fill="#9EDFFF">03:17 · 今夜只播给失眠的鱼</text>
  <g fill="#FFE08A"><circle cx="86" cy="540" r="3"/><circle cx="354" cy="540" r="3"/></g>
</svg>`;
}

function art05() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" role="img" aria-label="雪地里的第一串脚印：围着蓝围巾的小兔在雪原上留下脚印">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D5FF"/><stop offset=".6" stop-color="#DBEEFF"/><stop offset="1" stop-color="#F6FBFF"/></linearGradient>
    <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BBDEFB"/><stop offset="1" stop-color="#EAF6FF"/></linearGradient>
    <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7FCFF"/><stop offset="1" stop-color="#CFE8FF"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#FFF7DD"/><stop offset=".7" stop-color="#FFE9B3"/><stop offset="1" stop-color="#FFE9B3" stop-opacity="0"/></radialGradient>
    <linearGradient id="scarf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4A8FF5"/><stop offset="1" stop-color="#2C65D0"/></linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  <rect width="480" height="480" fill="url(#sky)"/>
  <circle cx="370" cy="96" r="110" fill="url(#sun)" opacity=".8"/><circle cx="370" cy="96" r="48" fill="#FFF2C6"/>
  <g fill="#FFFFFF" opacity=".7"><circle cx="102" cy="70" r="4"/><circle cx="76" cy="140" r="3"/><circle cx="172" cy="108" r="2.5"/><circle cx="300" cy="152" r="3"/><circle cx="42" cy="198" r="3"/></g>
  ${spark(128, 80, 7, "#FFFFFF", 0.9)}${spark(446, 178, 6, "#FFFFFF", 0.85)}${spark(54, 130, 5, "#FFFFFF", 0.75)}
  <!-- 远山 -->
  <path d="M0 248 L70 188 L124 220 L188 162 L252 216 L306 184 L352 224 L416 176 L480 232 L480 300 L0 300Z" fill="#83B5EB" opacity=".7"/>
  <path d="M70 188 L93 207 L80 198 L70 208 L59 200Z" fill="#EAF6FF"/><path d="M188 162 L213 184 L200 175 L188 186 L175 176Z" fill="#EAF6FF"/><path d="M416 176 L438 197 L424 189 L414 198 L405 189Z" fill="#EAF6FF"/>
  <!-- 雪丘 -->
  <path d="M0 282 C80 250 168 274 244 262 C332 248 406 270 480 250 L480 480 L0 480Z" fill="url(#hill1)"/>
  <path d="M0 332 C92 306 172 332 270 314 C350 300 414 314 480 302 L480 480 L0 480Z" fill="url(#hill2)"/>
  <path d="M0 400 C110 366 212 400 318 376 C388 360 440 370 480 362 L480 480 L0 480Z" fill="#F8FDFF"/>
  <ellipse cx="160" cy="280" rx="150" ry="18" fill="#FFFFFF" opacity=".55" filter="url(#soft)"/>
  <!-- 松树 -->
  <g><rect x="52" y="238" width="10" height="46" rx="4" fill="#28558E"/><path d="M20 262 L57 188 L94 262Z" fill="#2F6D9C"/><path d="M28 238 L57 182 L86 238Z" fill="#3B83B4"/><path d="M36 214 L57 174 L78 214Z" fill="#4F9CCB"/><path d="M57 180 L75 214 L63 209 L56 220 L48 210Z" fill="#F4FBFF"/><path d="M57 226 L83 260 L66 254 L57 265 L48 254 L31 260Z" fill="#EAF6FF" opacity=".9"/></g>
  <g><rect x="402" y="252" width="9" height="42" rx="4" fill="#28558E"/><path d="M376 274 L406 210 L436 274Z" fill="#2F6D9C"/><path d="M383 254 L406 204 L429 254Z" fill="#3B83B4"/><path d="M406 206 L421 236 L411 232 L405 241 L399 232 L391 236Z" fill="#F4FBFF"/><path d="M406 245 L428 272 L414 267 L406 276 L398 267 L384 272Z" fill="#EAF6FF" opacity=".9"/></g>
  <!-- 远处小木屋 -->
  <g transform="translate(82 252)"><rect width="52" height="34" rx="4" fill="#3768A7"/><path d="M-6 4 L26 -18 L58 4Z" fill="#173A72"/><path d="M-3 1 L26 -17 L55 1 L48 4 L26 -11 L5 4Z" fill="#F4FBFF"/><rect x="10" y="12" width="11" height="11" rx="2" fill="#FFE08A"/><rect x="31" y="10" width="11" height="13" rx="2" fill="#2A4F88"/></g>
  <!-- 脚印路径：从远处蜿蜒到前景 -->
  <g opacity=".9">
    ${snowPaw(246, 318, 0.42, "#75A7DD", 0.7, 12)}${snowPaw(266, 330, 0.48, "#6C9FD8", 0.75, 14)}
    ${snowPaw(240, 348, 0.58, "#5F94D1", 0.8, 8)}${snowPaw(272, 364, 0.66, "#578ECF", 0.85, 12)}
    ${snowPaw(226, 394, 0.82, "#4E85C9", 0.86, 4)}${snowPaw(280, 414, 0.94, "#467EC5", 0.9, 8)}
    ${snowPaw(196, 448, 1.1, "#3D73BE", 0.9, 0)}${snowPaw(268, 468, 1.2, "#396DB8", 0.9, 4)}
  </g>
  <g fill="#FFFFFF" opacity=".65"><path d="M194 448 Q206 454 220 448 Q208 458 194 448Z"/><path d="M266 468 Q280 474 294 468 Q280 478 266 468Z"/></g>
  <!-- 小兔 -->
  <ellipse cx="218" cy="330" rx="45" ry="10" fill="#6FA2D9" opacity=".35" filter="url(#soft)"/>
  <path d="M236 300 C264 292 288 304 294 326 C272 332 248 322 232 310Z" fill="#F6FBFF"/><circle cx="282" cy="316" r="14" fill="#FFFFFF"/>
  <path d="M198 328 C196 300 204 280 218 270 C236 278 246 300 246 328Z" fill="#5C9AF8"/>
  <path d="M206 328 C206 306 210 292 218 282" fill="none" stroke="#B7DBFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="222" cy="254" rx="35" ry="31" fill="#F8FCFF"/>
  <ellipse cx="238" cy="228" rx="11" ry="37" transform="rotate(13 238 228)" fill="#EFF9FF"/><ellipse cx="239" cy="232" rx="5" ry="26" transform="rotate(13 239 232)" fill="#FFC7DA"/>
  <ellipse cx="207" cy="226" rx="11" ry="37" transform="rotate(-8 207 226)" fill="#F8FCFF"/><ellipse cx="207" cy="230" rx="5" ry="26" transform="rotate(-8 207 230)" fill="#FFC7DA"/>
  <path d="M234 264 Q242 270 250 263" fill="none" stroke="#24416E" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="252" cy="269" rx="7" ry="4" fill="#FFB6CC" opacity=".75"/>
  <circle cx="265" cy="282" r="8" fill="#FFFFFF" opacity=".78"/><circle cx="277" cy="291" r="5" fill="#FFFFFF" opacity=".6"/>
  <path d="M198 278 C212 286 232 286 246 276 L250 294 C234 302 212 302 194 294Z" fill="url(#scarf)"/>
  <path d="M204 284 C214 289 228 289 240 282" fill="none" stroke="#B4DAFF" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <path d="M236 294 L252 298 L248 324 L232 318Z" fill="#3978E2"/><path d="M237 303 L250 306 M235 312 L248 315" stroke="#B4DAFF" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="209" cy="344" rx="22" ry="8" fill="#FFFFFF" opacity=".7"/>
  <!-- 前景雪粒 -->
  <g fill="#FFFFFF"><circle cx="44" cy="430" r="4" opacity=".9"/><circle cx="368" cy="404" r="3" opacity=".8"/><circle cx="428" cy="448" r="4" opacity=".85"/><circle cx="118" cy="366" r="2.5" opacity=".8"/></g>
  ${spark(402, 352, 7, "#FFFFFF", 0.9)}${spark(74, 374, 6, "#FFFFFF", 0.85)}
</svg>`;
}

function art06() {
  const berry = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" fill="#6F8FEB"/><circle cx="-5" cy="-6" r="5" fill="#BBD0FF" opacity=".8"/><path d="M-7 -16 L0 -11 L7 -16 M0 -11 L0 -20" fill="none" stroke="#3C5BC2" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 560" role="img" aria-label="蓝莓味月亮：蓝色小猫抱着弯月，周围漂浮着蓝莓">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#CBCBFF"/><stop offset=".55" stop-color="#E8EEFF"/><stop offset="1" stop-color="#FAFCFF"/></linearGradient>
    <linearGradient id="moon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF8DB"/><stop offset=".65" stop-color="#FFE7A6"/><stop offset="1" stop-color="#FFD37A"/></linearGradient>
    <linearGradient id="fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9DD8FF"/><stop offset=".45" stop-color="#5C98F8"/><stop offset="1" stop-color="#3C6CDF"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#FFF2C4" stop-opacity=".8"/><stop offset="1" stop-color="#FFF2C4" stop-opacity="0"/></radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>
  <rect width="440" height="560" fill="url(#bg)"/>
  <circle cx="220" cy="268" r="220" fill="url(#glow)" opacity=".7"/>
  <circle cx="220" cy="268" r="194" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="3 12" stroke-linecap="round" opacity=".75"/>
  <circle cx="68" cy="96" r="116" fill="#FFFFFF" opacity=".22"/><circle cx="384" cy="470" r="150" fill="#B3B7FF" opacity=".25"/>
  ${spark(72, 148, 8, "#FFFFFF", 0.95)}${spark(370, 102, 7, "#FFFFFF", 0.95)}${spark(386, 264, 5, "#FFFFFF", 0.85)}${spark(90, 358, 6, "#FFFFFF", 0.85)}${spark(342, 446, 8, "#FFFFFF", 0.9)}
  <g fill="#FFFFFF" opacity=".75"><circle cx="48" cy="74" r="3"/><circle cx="142" cy="58" r="2"/><circle cx="300" cy="70" r="2.5"/><circle cx="400" cy="180" r="2"/><circle cx="54" cy="282" r="2.5"/><circle cx="34" cy="462" r="3"/></g>
  <!-- 弯月 -->
  <circle cx="244" cy="284" r="150" fill="#FFE5A6" opacity=".28" filter="url(#blur)"/>
  <path d="M324 132 C236 122 154 186 150 278 C146 364 204 430 286 432 C322 432 356 420 382 398 C340 406 286 386 258 342 C226 292 238 226 280 184 C296 168 314 152 324 132Z" fill="url(#moon)"/>
  <path d="M316 144 C238 136 168 194 164 278 C162 344 200 398 260 418 C206 390 176 330 180 272 C186 200 242 154 316 144Z" fill="#FFFFFF" opacity=".55"/>
  <g fill="#F4C970" opacity=".45"><circle cx="210" cy="214" r="4"/><circle cx="180" cy="300" r="6"/><circle cx="232" cy="386" r="5"/><circle cx="326" cy="376" r="3"/></g>
  <!-- 小猫坐在月亮上 -->
  <g transform="translate(228 300)">
    <!-- 尾巴 -->
    <path d="M58 36 C112 26 144 56 128 90 C112 114 70 96 60 72 C82 80 104 74 104 60 C104 48 82 44 60 50Z" fill="url(#fur)"/>
    <path d="M116 86 C128 86 136 82 140 76 C140 90 130 100 118 102 C124 96 124 90 116 86Z" fill="#F6FBFF"/>
    <!-- 身体 -->
    <ellipse cx="18" cy="46" rx="48" ry="57" transform="rotate(-4 18 46)" fill="url(#fur)"/>
    <path d="M-8 70 C2 94 32 100 48 80 C36 86 10 84 -8 70Z" fill="#F6FBFF" opacity=".9"/>
    <!-- 耳朵 -->
    <path d="M-42 -26 L-55 -76 Q-57 -86 -48 -81 L-14 -56Z" fill="url(#fur)"/><path d="M-42 -38 L-49 -68 L-27 -52Z" fill="#FFD3E3"/>
    <path d="M-10 -54 L8 -96 Q13 -105 18 -95 L32 -46Z" fill="url(#fur)"/><path d="M2 -52 L12 -82 L22 -50Z" fill="#FFD3E3"/>
    <!-- 头 -->
    <ellipse cx="0" cy="0" rx="55" ry="51" fill="url(#fur)"/>
    <path d="M-30 -24 C-24 -40 -4 -48 14 -40 C22 -48 38 -42 42 -28 C28 -36 14 -30 4 -20 C-6 -32 -18 -34 -30 -24Z" fill="#A9DCFF"/>
    <path d="M0 -24 L7 -13 L0 -2 L-7 -13Z" fill="#F8FCFF" opacity=".9"/>
    <!-- 表情 -->
    <ellipse cx="-22" cy="8" rx="13" ry="16" fill="#112A56"/><ellipse cx="-22" cy="11" rx="9" ry="12" fill="#58C5FF"/><ellipse cx="-22" cy="13" rx="5" ry="9" fill="#0A1D3F"/><circle cx="-27" cy="3" r="4.5" fill="#FFFFFF"/><circle cx="-17" cy="16" r="2" fill="#FFFFFF" opacity=".8"/>
    <ellipse cx="24" cy="8" rx="13" ry="16" fill="#112A56"/><ellipse cx="24" cy="11" rx="9" ry="12" fill="#58C5FF"/><ellipse cx="24" cy="13" rx="5" ry="9" fill="#0A1D3F"/><circle cx="19" cy="3" r="4.5" fill="#FFFFFF"/><circle cx="29" cy="16" r="2" fill="#FFFFFF" opacity=".8"/>
    <ellipse cx="-38" cy="27" rx="10" ry="5" fill="#FFB5CC" opacity=".75"/><ellipse cx="38" cy="27" rx="10" ry="5" fill="#FFB5CC" opacity=".75"/>
    <path d="M-18 24 C-24 18 -8 17 -2 23 C4 17 20 18 18 24 C22 36 10 47 0 48 C-10 47 -22 36 -18 24Z" fill="#FBFEFF"/>
    <path d="M-6 24 C-3 22 3 22 6 24 C5 29 3 32 0 34 C-3 32 -5 29 -6 24Z" fill="#15325F"/>
    <path d="M0 34 Q0 40 -7 40 M0 34 Q0 40 7 40" fill="none" stroke="#15325F" stroke-width="2.5" stroke-linecap="round"/>
    <!-- 抱着的星星 -->
    <g transform="translate(58 26) rotate(12)">${spark(0, 0, 20, "#FFF2B8", 1)}<circle r="9" fill="#FFE08A" opacity=".5"/></g>
    <path d="M36 36 C48 30 56 30 64 34 C58 42 50 46 40 46Z" fill="#5C98F8"/>
  </g>
  ${berry(84, 206, 1.05)}${berry(360, 210, 0.78)}${berry(94, 450, 0.86)}${berry(360, 478, 1.1)}${berry(148, 102, 0.62)}${berry(318, 54, 0.58)}
  <g fill="#5B7BD6" opacity=".45"><circle cx="116" cy="310" r="4"/><circle cx="330" cy="338" r="5"/><circle cx="284" cy="516" r="4"/><circle cx="146" cy="182" r="3"/></g>
  <text x="220" y="536" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="5" fill="#5471B5" opacity=".72">BLUEBERRY MOON · 蓝莓味月亮</text>
</svg>`;
}

function art07() {
  const face = dataUri(avatar.createSVG({ species: "bunny", palette: "silver", accessory: "glasses", eye: "aqua", bg: "night" }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" role="img" aria-label="星图管理员：夜色星图中戴眼镜的星兔与行星轨道">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071730" stop-opacity=".65"/><stop offset=".32" stop-color="#071730" stop-opacity="0"/><stop offset=".68" stop-color="#071730" stop-opacity="0"/><stop offset="1" stop-color="#071730" stop-opacity=".8"/></linearGradient>
    <linearGradient id="planet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B8EAFF"/><stop offset="1" stop-color="#4F8DF5"/></linearGradient>
    <radialGradient id="ringGlow"><stop offset=".6" stop-color="#8FE5FF" stop-opacity="0"/><stop offset=".86" stop-color="#8FE5FF" stop-opacity=".45"/><stop offset="1" stop-color="#8FE5FF" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="480" height="480" fill="#0B2455"/>
  <image width="480" height="480" href="${face}"/>
  <rect width="480" height="480" fill="url(#shade)"/>
  <!-- 轨道与星图 -->
  <g fill="none" stroke="#CDEEFF" stroke-linecap="round">
    <ellipse cx="240" cy="242" rx="216" ry="110" transform="rotate(-22 240 242)" stroke-width="2.2" stroke-dasharray="5 11" opacity=".6"/>
    <ellipse cx="240" cy="242" rx="228" ry="152" transform="rotate(26 240 242)" stroke-width="1.8" opacity=".32"/>
    <path d="M44 92 L112 132 L168 92 L222 138 L280 112" stroke-width="2" opacity=".55"/>
    <path d="M344 354 L386 306 L432 330 L458 286" stroke-width="2" opacity=".55"/>
  </g>
  <g fill="#FFFFFF"><circle cx="44" cy="92" r="4"/><circle cx="112" cy="132" r="3"/><circle cx="168" cy="92" r="4"/><circle cx="222" cy="138" r="3"/><circle cx="280" cy="112" r="4"/><circle cx="344" cy="354" r="3"/><circle cx="386" cy="306" r="4"/><circle cx="432" cy="330" r="3"/><circle cx="458" cy="286" r="4"/></g>
  <!-- 行星 -->
  <g transform="translate(66 326)"><circle r="48" fill="url(#ringGlow)"/><circle r="25" fill="url(#planet)"/><ellipse rx="42" ry="12" transform="rotate(-22)" fill="none" stroke="#EAF8FF" stroke-width="5" opacity=".88"/><circle cx="-8" cy="-8" r="6" fill="#FFFFFF" opacity=".45"/></g>
  <g transform="translate(420 110)"><circle r="34" fill="url(#ringGlow)"/><circle r="15" fill="#FFE08A"/><circle cx="-4" cy="-4" r="4" fill="#FFFFFF" opacity=".55"/><circle cx="30" cy="20" r="6" fill="#B5E2FF"/></g>
  ${spark(58, 196, 8, "#FFFFFF", 0.9)}${spark(428, 214, 7, "#FFFFFF", 0.9)}${spark(132, 46, 6, "#FFFFFF", 0.85)}${spark(330, 64, 5, "#FFFFFF", 0.8)}
  <!-- 底部标签 -->
  <g transform="translate(46 386)"><rect width="220" height="58" rx="18" fill="#EAF7FF" fill-opacity=".94"/><text x="22" y="25" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="3" fill="#4A76B5">STAR ATLAS · VOL. 07</text><text x="22" y="45" font-family="Microsoft YaHei, Segoe UI, sans-serif" font-size="16" font-weight="700" fill="#17376A">今夜也要认真数星星</text></g>
  <g transform="translate(378 390)"><circle r="34" fill="#FFE08A"/><circle r="34" fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".8"/>${snowPaw(0, 2, 0.6, "#173A76", 0.95, 0)}</g>
</svg>`;
}

function art08() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400" role="img" aria-label="霓虹兽屿：蓝紫色未来城市上空浮现巨大的发光兽耳与全息爪印">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050D26"/><stop offset=".5" stop-color="#14276B"/><stop offset="1" stop-color="#3A3DA6"/></linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE4AC"/><stop offset=".45" stop-color="#FF9BC4"/><stop offset="1" stop-color="#8C7BFF"/></linearGradient>
    <linearGradient id="beast" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#233A8D"/><stop offset="1" stop-color="#0A173E"/></linearGradient>
    <linearGradient id="neon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#64F1FF"/><stop offset="1" stop-color="#7D8CFF"/></linearGradient>
    <mask id="sunMask"><rect width="560" height="400" fill="#FFFFFF"/><g fill="#000000"><rect x="160" y="160" width="220" height="6"/><rect x="160" y="178" width="220" height="8"/><rect x="160" y="198" width="220" height="10"/><rect x="160" y="220" width="220" height="12"/><rect x="160" y="244" width="220" height="14"/></g></mask>
    <filter id="blur"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="560" height="400" fill="url(#sky)"/>
  <!-- 星点与太阳 -->
  <g fill="#FFFFFF"><circle cx="34" cy="52" r="2"/><circle cx="104" cy="34" r="1.5"/><circle cx="458" cy="38" r="1.8"/><circle cx="520" cy="86" r="2.2"/><circle cx="76" cy="114" r="1.5"/><circle cx="468" cy="136" r="1.6"/><circle cx="180" cy="64" r="1.4"/></g>
  ${spark(58, 80, 7, "#FFFFFF", 0.85)}${spark(504, 58, 6, "#FFFFFF", 0.85)}${spark(130, 142, 5, "#FFFFFF", 0.7)}
  <circle cx="280" cy="156" r="124" fill="#FF8DBA" opacity=".16" filter="url(#blur)"/>
  <g mask="url(#sunMask)"><circle cx="280" cy="156" r="102" fill="url(#sun)"/></g>
  <!-- 全息爪印环 -->
  <g transform="translate(96 92)" opacity=".7" filter="url(#glow)"><circle r="42" fill="none" stroke="#64F1FF" stroke-width="2" stroke-dasharray="4 8"/><circle r="34" fill="#58DDF5" opacity=".08"/>${snowPaw(0, 8, 0.8, "#80F0FF", 0.9, -16)}</g>
  <g transform="translate(478 246)" opacity=".75" filter="url(#glow)"><circle r="32" fill="none" stroke="#B59BFF" stroke-width="2" stroke-dasharray="4 7"/><circle r="25" fill="#A48BFF" opacity=".1"/>${spark(0, 0, 14, "#C8B8FF", 0.95)}</g>
  <!-- 远景山脉 -->
  <path d="M0 282 L64 232 L118 264 L172 218 L230 266 L294 238 L358 274 L426 226 L484 266 L534 244 L560 262 L560 340 L0 340Z" fill="#182D6F" opacity=".85"/>
  <!-- 巨兽剪影 -->
  <g filter="url(#glow)" opacity=".85">
    <path d="M214 292 C214 248 246 226 280 226 C314 226 346 248 346 292Z" fill="none" stroke="url(#neon)" stroke-width="3"/>
    <path d="M232 244 L206 190 L260 222 M328 244 L354 190 L300 222" fill="none" stroke="url(#neon)" stroke-width="3" stroke-linejoin="round"/>
  </g>
  <g>
    <path d="M216 306 C216 264 246 242 280 242 C314 242 344 264 344 306 C344 332 322 350 280 352 C238 350 216 332 216 306Z" fill="url(#beast)"/>
    <path d="M233 262 L209 200 L262 232Z" fill="url(#beast)"/><path d="M327 262 L351 200 L298 232Z" fill="url(#beast)"/>
    <path d="M233 262 L214 212 L255 236Z" fill="#62E7FF" opacity=".35"/><path d="M327 262 L346 212 L305 236Z" fill="#8B91FF" opacity=".35"/>
    <path d="M244 298 Q258 290 272 298" fill="none" stroke="#7CF1FF" stroke-width="5" stroke-linecap="round"/><path d="M288 298 Q302 290 316 298" fill="none" stroke="#7CF1FF" stroke-width="5" stroke-linecap="round"/>
    <path d="M258 316 Q280 328 302 316" fill="none" stroke="#8B9CFF" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M255 332 L266 346 L280 336 L294 346 L305 332 C292 342 268 342 255 332Z" fill="#A2C8FF" opacity=".6"/>
    <path d="M280 254 L288 266 L280 279 L272 266Z" fill="#7CEEFF" opacity=".85"/>
  </g>
  <!-- 城市 -->
  <g fill="#0B1A40">
    <rect x="0" y="302" width="58" height="52"/><rect x="52" y="280" width="42" height="74"/><rect x="88" y="296" width="50" height="58"/><rect x="132" y="270" width="38" height="84"/><rect x="164" y="290" width="46" height="64"/>
    <rect x="350" y="288" width="46" height="66"/><rect x="390" y="268" width="44" height="86"/><rect x="428" y="296" width="38" height="58"/><rect x="460" y="278" width="52" height="76"/><rect x="506" y="304" width="54" height="50"/>
  </g>
  <g fill="#163367"><rect x="56" y="274" width="34" height="8" rx="2"/><rect x="136" y="264" width="30" height="7" rx="2"/><rect x="394" y="260" width="36" height="8" rx="3"/><rect x="464" y="270" width="44" height="8" rx="2"/></g>
  <g fill="#77E9FF"><rect x="12" y="314" width="5" height="6"/><rect x="24" y="314" width="5" height="6"/><rect x="38" y="326" width="5" height="6"/><rect x="62" y="296" width="5" height="7"/><rect x="74" y="296" width="5" height="7"/><rect x="62" y="312" width="5" height="7"/><rect x="98" y="308" width="5" height="6"/><rect x="112" y="322" width="5" height="6"/><rect x="142" y="282" width="5" height="8"/><rect x="156" y="282" width="5" height="8"/><rect x="142" y="300" width="5" height="8"/><rect x="174" y="302" width="5" height="6"/><rect x="190" y="316" width="5" height="6"/></g>
  <g fill="#FFE08A"><rect x="122" y="286" width="5" height="6"/><rect x="28" y="330" width="5" height="6"/><rect x="152" y="320" width="5" height="6"/><rect x="190" y="302" width="3" height="5"/></g>
  <g fill="#8CEBFF"><rect x="360" y="298" width="5" height="7"/><rect x="376" y="312" width="5" height="7"/><rect x="400" y="280" width="5" height="8"/><rect x="414" y="280" width="5" height="8"/><rect x="400" y="298" width="5" height="8"/><rect x="438" y="308" width="5" height="6"/><rect x="472" y="290" width="5" height="8"/><rect x="486" y="290" width="5" height="8"/><rect x="472" y="308" width="5" height="8"/><rect x="518" y="316" width="5" height="6"/><rect x="534" y="326" width="5" height="6"/></g>
  <g fill="#FF9FC9"><rect x="384" y="302" width="5" height="6"/><rect x="508" y="298" width="4" height="6"/></g>
  <!-- 霓虹招牌 -->
  <g filter="url(#glow)"><rect x="108" y="270" width="42" height="16" rx="5" fill="#0E2254" stroke="#FF8FC1" stroke-width="2"/><rect x="424" y="276" width="18" height="42" rx="5" fill="#0E2254" stroke="#6DEBFF" stroke-width="2"/><path d="M430 286 L436 286 M430 294 L436 294 M430 302 L436 302" stroke="#6DEBFF" stroke-width="2.5" stroke-linecap="round"/></g>
  <!-- 地面网格 -->
  <rect x="0" y="346" width="560" height="54" fill="#050D26"/>
  <g stroke="#4AD9FF" fill="none"><path d="M0 358 L560 358" stroke-width="1.5" opacity=".55"/><path d="M0 372 L560 372" stroke-width="1.5" opacity=".42"/><path d="M0 390 L560 390" stroke-width="1.5" opacity=".3"/><g opacity=".38"><path d="M80 346 L-80 400"/><path d="M160 346 L64 400"/><path d="M240 346 L208 400"/><path d="M320 346 L352 400"/><path d="M400 346 L496 400"/><path d="M480 346 L640 400"/></g></g>
  <path d="M0 346 L560 346" stroke="#B6F2FF" stroke-width="2" opacity=".75" filter="url(#glow)"/>
  <!-- 前景光晕 -->
  <ellipse cx="280" cy="346" rx="170" ry="18" fill="#6DDAFF" opacity=".22" filter="url(#blur)"/>
  <text x="28" y="382" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="4" fill="#9EEBFF" opacity=".84">NEON PAW ISLE · NIGHT 09:30</text>
</svg>`;
}

function art09() {
  const face = dataUri(avatar.createSVG({ species: "bunny", palette: "sky", accessory: "bow", eye: "aqua", bg: "auto" }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" role="img" aria-label="兔耳电台贴纸：兔兔头像、复古收音机、黑胶唱片与爪印贴纸组合">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DDF2FF"/><stop offset="1" stop-color="#F9FDFF"/></linearGradient>
    <clipPath id="faceClip"><rect x="54" y="58" width="178" height="178" rx="40"/></clipPath>
    <clipPath id="recordClip"><circle cx="350" cy="276" r="48"/></clipPath>
    <filter id="shadow" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="0" flood-color="#17335F" flood-opacity=".22"/></filter>
  </defs>
  <rect width="480" height="480" fill="url(#bg)"/>
  <g opacity=".2" fill="#7BB7F5">${snowPaw(430, 54, 0.9, "#7BB7F5", 1, 18)}${snowPaw(34, 356, 0.8, "#7BB7F5", 1, -22)}${snowPaw(226, 30, 0.55, "#7BB7F5", 1, 8)}</g>
  <g fill="#AACFFA" opacity=".45"><circle cx="236" cy="230" r="3"/><circle cx="314" cy="198" r="2.5"/><circle cx="452" cy="330" r="3"/><circle cx="24" cy="250" r="2.5"/><circle cx="200" cy="444" r="3"/></g>
  ${spark(384, 380, 9, "#FFFFFF", 0.95)}${spark(194, 266, 7, "#FFFFFF", 0.9)}${spark(454, 444, 6, "#FFFFFF", 0.85)}
  <!-- 贴纸 1：兔兔主播 -->
  <g transform="rotate(-4 144 148)" filter="url(#shadow)">
    <rect x="46" y="50" width="196" height="196" rx="48" fill="#FFFFFF" stroke="#173866" stroke-width="5"/>
    <image x="54" y="58" width="178" height="178" href="${face}" clip-path="url(#faceClip)"/>
    <rect x="66" y="202" width="96" height="28" rx="14" fill="#173866"/><text x="114" y="222" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="800" letter-spacing="1.5" fill="#FFFFFF">PAW DJ</text>
    <circle cx="208" cy="84" r="17" fill="#FF8FB7" stroke="#173866" stroke-width="4"/><circle cx="208" cy="84" r="5" fill="#FFFFFF"/>
  </g>
  <!-- 贴纸 2：收音机 -->
  <g transform="rotate(5 336 118)" filter="url(#shadow)">
    <rect x="250" y="62" width="176" height="112" rx="30" fill="#FFFFFF" stroke="#173866" stroke-width="5"/>
    <path d="M320 82 L352 62" fill="none" stroke="#173866" stroke-width="4" stroke-linecap="round"/><circle cx="354" cy="61" r="5" fill="#FFE08A" stroke="#173866" stroke-width="3"/>
    <rect x="272" y="94" width="132" height="56" rx="15" fill="#5B9AF8" stroke="#173866" stroke-width="4"/>
    <circle cx="300" cy="122" r="16" fill="#EAF6FF" stroke="#173866" stroke-width="4"/><circle cx="300" cy="122" r="6" fill="#2C5BB5"/>
    <circle cx="372" cy="122" r="16" fill="#EAF6FF" stroke="#173866" stroke-width="4"/><circle cx="372" cy="122" r="6" fill="#2C5BB5"/>
    <rect x="320" y="106" width="32" height="11" rx="5" fill="#173866"/><rect x="322" y="128" width="14" height="5" rx="2.5" fill="#D8EEFF"/><rect x="340" y="128" width="10" height="5" rx="2.5" fill="#D8EEFF"/>
    <g fill="#173866"><path d="M306 78 l4 -8 v12 l-4 -4Z"/><rect x="312" y="69" width="3" height="14" rx="1.5"/><path d="M326 76 l4 -8 v12 l-4 -4Z"/><rect x="332" y="67" width="3" height="14" rx="1.5"/></g>
  </g>
  <!-- 贴纸 3：黑胶 -->
  <g transform="rotate(-5 350 278)" filter="url(#shadow)">
    <rect x="292" y="216" width="120" height="124" rx="28" fill="#FFFFFF" stroke="#173866" stroke-width="5"/>
    <circle cx="352" cy="274" r="46" fill="#162E5E"/>
    <circle cx="352" cy="274" r="38" fill="none" stroke="#79B4FF" stroke-width="2" opacity=".55"/><circle cx="352" cy="274" r="29" fill="none" stroke="#79B4FF" stroke-width="2" opacity=".4"/>
    <circle cx="352" cy="274" r="17" fill="#FFE08A" stroke="#FFFFFF" stroke-width="3"/><circle cx="352" cy="274" r="5" fill="#173866"/>
    <rect x="308" y="320" width="88" height="9" rx="4.5" fill="#B9D9FF"/>
  </g>
  <!-- 贴纸 4：ON AIR 对话框 -->
  <g transform="rotate(3 126 338)" filter="url(#shadow)">
    <path d="M48 286 L220 280 L230 362 Q232 384 210 385 L160 386 L136 410 L132 386 L62 388 Q42 388 41 368 L40 306 Q40 287 62 286Z" fill="#FFFFFF" stroke="#173866" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="76" cy="334" r="11" fill="#FF6E97"/><path d="M86 334 L178 334" stroke="#173866" stroke-width="4" stroke-linecap="round" opacity=".35"/>
    <text x="146" y="343" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="800" letter-spacing="2" fill="#173866">ON AIR</text>
    <path d="M72 302 L194 298" stroke="#6FB5FF" stroke-width="5" stroke-linecap="round" opacity=".6"/>
  </g>
  <!-- 贴纸 5：爪印徽章 -->
  <g transform="rotate(-7 266 392)" filter="url(#shadow)">
    <circle cx="266" cy="392" r="45" fill="#FFE08A" stroke="#FFFFFF" stroke-width="8"/>
    <circle cx="266" cy="392" r="42" fill="none" stroke="#173866" stroke-width="4"/>
    ${snowPaw(266, 398, 0.82, "#173866", 1, 0)}
  </g>
  <!-- 贴纸 6：云朵星星 -->
  <g transform="rotate(8 418 398)" filter="url(#shadow)">
    <path d="M378 404 C372 386 388 372 404 376 C408 356 438 352 446 374 C464 370 478 388 468 406 C462 418 382 418 378 404Z" fill="#FFFFFF" stroke="#173866" stroke-width="5"/>
    ${spark(422, 390, 15, "#6BA8FF", 1)}
  </g>
  <text x="240" y="461" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="4" fill="#5577B3">LANPAW RADIO CLUB · STICKER PACK</text>
</svg>`;
}

const artworks = [
  ["art-01", art01],
  ["art-02", art02],
  ["art-03", art03],
  ["art-04", art04],
  ["art-05", art05],
  ["art-06", art06],
  ["art-07", art07],
  ["art-08", art08],
  ["art-09", art09],
];

for (const [id, fn] of artworks) {
  writeFileSync(join(outDir, `${id}.svg`), fn(), "utf8");
}

console.log(`已生成 ${characters.length + 1} 张角色 SVG 与 ${artworks.length} 张画廊 SVG。`);

export { characters, artworks };
