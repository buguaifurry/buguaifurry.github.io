/*
 * LANPAW 兽设头像生成器
 * 同一份绘制逻辑同时用于站内插画素材与「爪爪工坊」的实时预览。
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LanpawAvatar = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const PALETTES = {
    glacier: {
      label: "冰川蓝",
      primary: "#5B9AF8",
      light: "#A9D8FF",
      dark: "#2D61CC",
      bg1: "#D8ECFF",
      bg2: "#F6FBFF",
      ear: "#FFD8E7",
      eye: "#5BC9FF",
      accent: "#FFE08A",
      white: "#FAFDFF",
    },
    sky: {
      label: "晴空蓝",
      primary: "#4C8CF5",
      light: "#B8E1FF",
      dark: "#2454C6",
      bg1: "#E0F2FF",
      bg2: "#F9FDFF",
      ear: "#FFDCEC",
      eye: "#57D9FF",
      accent: "#FFE38F",
      white: "#FFFFFF",
    },
    mist: {
      label: "雾霭蓝",
      primary: "#7F9BE8",
      light: "#CBDBFF",
      dark: "#455FB9",
      bg1: "#E4EBFF",
      bg2: "#F8FAFF",
      ear: "#FFD9E8",
      eye: "#79F0E0",
      accent: "#FFE8A3",
      white: "#FCFDFF",
    },
    mint: {
      label: "薄荷蓝",
      primary: "#55B9DC",
      light: "#B9F0FF",
      dark: "#287FA9",
      bg1: "#DBF7FF",
      bg2: "#F5FDFF",
      ear: "#FFD7E4",
      eye: "#6CFFD8",
      accent: "#FFF0A8",
      white: "#FCFEFF",
    },
    midnight: {
      label: "星夜靛",
      primary: "#5874E5",
      light: "#A8BAFF",
      dark: "#2B43B1",
      bg1: "#D7E0FF",
      bg2: "#F2F4FF",
      ear: "#FFD3E6",
      eye: "#FFD86B",
      accent: "#FFE38F",
      white: "#FCFDFF",
    },
    silver: {
      label: "月光银",
      primary: "#ABC5E9",
      light: "#E4F2FF",
      dark: "#6585B7",
      bg1: "#EAF4FF",
      bg2: "#FBFEFF",
      ear: "#FFD9E7",
      eye: "#4C9CFF",
      accent: "#FFE293",
      white: "#FFFFFF",
    },
  };

  const SPECIES = {
    fox: { label: "蓝狐", mark: "狐系" },
    wolf: { label: "雪狼", mark: "狼系" },
    cat: { label: "云猫", mark: "猫系" },
    bunny: { label: "星兔", mark: "兔系" },
    dragon: { label: "雾龙", mark: "龙系" },
  };

  const ACCESSORIES = {
    scarf: "围巾",
    glasses: "眼镜",
    headphones: "耳机",
    flower: "小花",
    bow: "蝴蝶结",
    none: "不戴",
  };

  const BACKGROUNDS = {
    auto: "柔光",
    night: "星夜",
    mint: "薄荷",
    lilac: "暮紫",
  };

  const EYE_COLORS = {
    ice: { label: "冰川", value: "#5BC9FF" },
    aqua: { label: "薄荷", value: "#6DF3D6" },
    amber: { label: "琥珀", value: "#FFD467" },
    violet: { label: "暮紫", value: "#B39BFF" },
    coral: { label: "珊瑚", value: "#FF9EB1" },
  };

  const BG_THEMES = {
    night: ["#112B62", "#3D70DB"],
    mint: ["#CFF4F4", "#F4FEFF"],
    lilac: ["#E1DEFF", "#F9F8FF"],
  };

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function star(x, y, s, color, opacity) {
    const k = Number((s * 0.28).toFixed(1));
    return `<path d="M${x} ${y - s} Q${x + k} ${y - k} ${x + s} ${y} Q${x + k} ${y + k} ${x} ${y + s} Q${x - k} ${y + k} ${x - s} ${y} Q${x - k} ${y - k} ${x} ${y - s}Z" fill="${color}" opacity="${opacity == null ? 1 : opacity}"/>`;
  }

  function paw(x, y, s, color, opacity, rotate) {
    return `<g transform="translate(${x} ${y}) rotate(${rotate || 0}) scale(${s})" fill="${color}" opacity="${opacity == null ? 1 : opacity}">
      <path d="M0 8 C-13 8 -21 0 -17 -9 C-12 -15 -5 -11 0 -4 C5 -11 12 -15 17 -9 C21 0 13 8 0 8Z"/>
      <ellipse cx="-21" cy="-16" rx="6.5" ry="9" transform="rotate(-24 -21 -16)"/>
      <ellipse cx="-7" cy="-26" rx="6.5" ry="9.5" transform="rotate(-7 -7 -26)"/>
      <ellipse cx="8" cy="-26" rx="6.5" ry="9.5" transform="rotate(8 8 -26)"/>
      <ellipse cx="22" cy="-16" rx="6.5" ry="9" transform="rotate(25 22 -16)"/>
    </g>`;
  }

  function ears(species, p) {
    if (species === "bunny") {
      return `<g transform="rotate(-10 136 84)"><ellipse cx="136" cy="84" rx="27" ry="73" fill="url(#furGrad)"/><ellipse cx="136" cy="88" rx="13" ry="53" fill="${p.ear}" opacity=".92"/></g>
      <g transform="rotate(10 224 84)"><ellipse cx="224" cy="84" rx="27" ry="73" fill="url(#furGrad)"/><ellipse cx="224" cy="88" rx="13" ry="53" fill="${p.ear}" opacity=".92"/></g>`;
    }
    if (species === "cat") {
      return `<path d="M116 134 C102 108 94 78 92 52 C113 58 143 78 161 98 Z" fill="url(#furGrad)"/><path d="M117 121 C107 102 101 84 100 70 C113 76 129 88 141 99 Z" fill="${p.ear}"/>
      <path d="M244 134 C258 108 266 78 268 52 C247 58 217 78 199 98 Z" fill="url(#furGrad)"/><path d="M243 121 C253 102 259 84 260 70 C247 76 231 88 219 99 Z" fill="${p.ear}"/>`;
    }
    if (species === "wolf") {
      return `<path d="M111 132 C102 98 98 62 102 35 C126 53 150 76 164 96 Z" fill="url(#furGrad)"/><path d="M116 118 C110 94 108 72 109 57 C123 68 138 83 148 97 Z" fill="${p.ear}"/><path d="M102 35 C110 44 115 54 118 64 C110 56 104 48 102 35Z" fill="${p.dark}" opacity=".55"/>
      <path d="M249 132 C258 98 262 62 258 35 C234 53 210 76 196 96 Z" fill="url(#furGrad)"/><path d="M244 118 C250 94 252 72 251 57 C237 68 222 83 212 97 Z" fill="${p.ear}"/><path d="M258 35 C250 44 245 54 242 64 C250 56 256 48 258 35Z" fill="${p.dark}" opacity=".55"/>`;
    }
    if (species === "dragon") {
      return `<path d="M114 154 C88 152 64 136 50 112 C78 114 104 128 124 142 Z" fill="url(#furGrad)"/><path d="M246 154 C272 152 296 136 310 112 C282 114 256 128 236 142 Z" fill="url(#furGrad)"/>
      <path d="M111 147 C92 142 76 132 64 119" fill="none" stroke="${p.ear}" stroke-width="4" stroke-linecap="round" opacity=".75"/><path d="M249 147 C268 142 284 132 296 119" fill="none" stroke="${p.ear}" stroke-width="4" stroke-linecap="round" opacity=".75"/>
      <path d="M132 128 C110 104 98 72 100 36 C121 54 142 80 156 100 Z" fill="${p.accent}"/><path d="M144 106 C127 85 114 64 110 48" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".45"/>
      <path d="M228 128 C250 104 262 72 260 36 C239 54 218 80 204 100 Z" fill="${p.accent}"/><path d="M216 106 C233 85 246 64 250 48" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".45"/>`;
    }
    // fox default
    return `<path d="M122 138 C96 114 68 80 58 40 C86 48 140 68 166 94 Z" fill="url(#furGrad)"/><path d="M120 120 C101 102 84 82 76 64 C97 72 125 85 145 99 Z" fill="${p.ear}"/><path d="M58 40 C70 48 81 58 90 68 C78 61 67 52 58 40Z" fill="${p.dark}" opacity=".5"/>
      <path d="M238 138 C264 114 292 80 302 40 C274 48 220 68 194 94 Z" fill="url(#furGrad)"/><path d="M240 120 C259 102 276 82 284 64 C263 72 235 85 215 99 Z" fill="${p.ear}"/><path d="M302 40 C290 48 279 58 270 68 C282 61 293 52 302 40Z" fill="${p.dark}" opacity=".5"/>`;
  }

  function topFur(species, p) {
    if (species === "wolf") {
      return `<path d="M148 103 L158 81 L169 98 L180 75 L191 98 L202 81 L212 103 C199 96 190 100 180 111 C170 99 160 96 148 103Z" fill="${p.light}"/>`;
    }
    if (species === "bunny") {
      return `<path d="M158 102 C164 88 175 88 180 99 C185 88 196 88 202 102 C192 98 186 101 180 108 C174 101 168 97 158 102Z" fill="${p.light}"/>`;
    }
    if (species === "dragon") {
      return `<path d="M158 101 L166 86 L174 98 L180 82 L186 98 L194 86 L202 101 C192 96 186 100 180 108 C174 100 168 96 158 101Z" fill="${p.light}"/><path d="M180 108 L188 122 L180 137 L172 122Z" fill="${p.accent}"/>`;
    }
    if (species === "cat") {
      return `<path d="M152 101 C157 86 169 87 178 101 C185 85 200 86 208 101 C198 96 189 100 180 110 C171 100 163 96 152 101Z" fill="${p.light}"/><path d="M180 109 L186 120 L180 131 L174 120Z" fill="${p.white}" opacity=".88"/>`;
    }
    return `<path d="M146 101 C150 82 167 80 178 101 C185 79 206 80 214 101 C200 95 191 100 180 111 C169 99 159 96 146 101Z" fill="${p.light}"/><path d="M180 108 L187 120 L180 133 L173 120Z" fill="${p.white}" opacity=".9"/>`;
  }

  function cheekFluff(species, p) {
    if (species === "fox" || species === "wolf") {
      const k = species === "wolf" ? 0.88 : 1;
      return `<g transform="translate(180 190) scale(${k}) translate(-180 -190)">
        <path d="M109 171 C86 182 76 201 71 220 C95 218 114 206 130 188 Z" fill="${p.white}" opacity=".96"/>
        <path d="M251 171 C274 182 284 201 289 220 C265 218 246 206 230 188 Z" fill="${p.white}" opacity=".96"/>
      </g>`;
    }
    if (species === "dragon") {
      return `<path d="M103 172 L82 180 L99 188 L86 204 L109 204 Z" fill="${p.light}" opacity=".9"/><path d="M257 172 L278 180 L261 188 L274 204 L251 204 Z" fill="${p.light}" opacity=".9"/>`;
    }
    return "";
  }

  function accessorySvg(accessory, p) {
    if (accessory === "scarf") {
      return `<g>
        <path d="M212 277 L240 281 L234 337 L207 330 Z" fill="${p.dark}"/>
        <path d="M214 291 L237 295 M211 306 L234 310 M209 321 L232 325" fill="none" stroke="${p.light}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
        <path d="M119 247 C143 263 217 263 241 247 L247 271 C217 292 143 292 113 271 Z" fill="${p.dark}"/>
        <path d="M124 254 C151 267 209 267 236 254" fill="none" stroke="${p.light}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
        <path d="M131 267 C154 276 206 276 229 267" fill="none" stroke="${p.primary}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
      </g>`;
    }
    if (accessory === "glasses") {
      return `<g fill="#FFFFFF" fill-opacity=".14" stroke="#132B56" stroke-width="4">
        <rect x="127" y="146" width="45" height="41" rx="17"/><rect x="188" y="146" width="45" height="41" rx="17"/>
        <path d="M172 163 Q180 156 188 163" fill="none"/><path d="M127 163 L106 157 M233 163 L254 157" fill="none" stroke-linecap="round"/>
        <path d="M138 158 L146 153" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".85"/>
        <path d="M199 158 L207 153" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".85"/>
      </g>`;
    }
    if (accessory === "headphones") {
      return `<g>
        <path d="M102 162 C103 91 257 91 258 162" fill="none" stroke="${p.dark}" stroke-width="14" stroke-linecap="round"/>
        <path d="M106 150 C116 97 244 97 254 150" fill="none" stroke="${p.light}" stroke-width="4" stroke-linecap="round" opacity=".65"/>
        <rect x="86" y="149" width="29" height="58" rx="14" fill="${p.dark}"/><rect x="93" y="158" width="12" height="40" rx="6" fill="${p.light}" opacity=".82"/>
        <rect x="245" y="149" width="29" height="58" rx="14" fill="${p.dark}"/><rect x="255" y="158" width="12" height="40" rx="6" fill="${p.light}" opacity=".82"/>
      </g>`;
    }
    if (accessory === "flower") {
      return `<g transform="translate(89 128) rotate(-10)">
        <path d="M7 10 Q20 18 25 31" fill="none" stroke="#6BCFC8" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="20" cy="27" rx="10" ry="6" transform="rotate(-28 20 27)" fill="#81DDD3"/>
        <g fill="#FFFFFF">
          <ellipse cx="0" cy="-15" rx="10" ry="14"/><ellipse cx="0" cy="-15" rx="10" ry="14" transform="rotate(72)"/>
          <ellipse cx="0" cy="-15" rx="10" ry="14" transform="rotate(144)"/><ellipse cx="0" cy="-15" rx="10" ry="14" transform="rotate(216)"/>
          <ellipse cx="0" cy="-15" rx="10" ry="14" transform="rotate(288)"/>
        </g>
        <circle r="8" fill="${p.accent}"/><circle cx="-2" cy="-2" r="2.5" fill="#FFFFFF" opacity=".8"/>
      </g>`;
    }
    if (accessory === "bow") {
      return `<g transform="translate(254 126) rotate(12)">
        <path d="M0 0 C-14 -19 -37 -20 -35 0 C-37 20 -14 19 0 0Z" fill="#FF8FB7"/>
        <path d="M0 0 C14 -19 37 -20 35 0 C37 20 14 19 0 0Z" fill="#FFB1CC"/>
        <path d="M-29 -7 C-22 -9 -14 -6 -8 -1" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".55"/>
        <circle r="8" fill="#FFFFFF"/><circle r="4.5" fill="#FF6F9F"/>
      </g>`;
    }
    return "";
  }

  function createSVG(config) {
    const cfg = Object.assign({ species: "fox", palette: "glacier", accessory: "scarf", bg: "auto", eye: null }, config || {});
    const p = Object.assign({}, PALETTES[cfg.palette] || PALETTES.glacier);
    if (cfg.eye && EYE_COLORS[cfg.eye]) p.eye = EYE_COLORS[cfg.eye].value;
    const species = SPECIES[cfg.species] ? cfg.species : "fox";
    const accessory = ACCESSORIES[cfg.accessory] ? cfg.accessory : "scarf";
    const bg = cfg.bg && cfg.bg !== "auto" && BG_THEMES[cfg.bg] ? BG_THEMES[cfg.bg] : [p.bg1, p.bg2];
    const night = cfg.bg === "night";
    const starColor = night ? "#FFFFFF" : "#FFFFFF";
    const starOpacity = night ? 0.92 : 0.75;
    const furDark = night ? p.dark : p.dark;
    const label = `${SPECIES[species].label}头像，${p.label ?? p.label}，${ACCESSORIES[accessory]}`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="${esc(label)}">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/>
    </linearGradient>
    <linearGradient id="furGrad" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="${night ? p.primary : p.light}"/>
      <stop offset="0.38" stop-color="${p.primary}"/>
      <stop offset="1" stop-color="${furDark}"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="${night ? 0.25 : 0.82}"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="eyeGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${p.eye}" stop-opacity="0.95"/><stop offset="1" stop-color="${p.eye}" stop-opacity="0.65"/>
    </radialGradient>
    <clipPath id="frame"><rect width="360" height="360" rx="0"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="360" height="360" fill="url(#skyGrad)"/>
    <circle cx="180" cy="178" r="156" fill="url(#halo)"/>
    <circle cx="300" cy="62" r="76" fill="#FFFFFF" opacity="${night ? 0.12 : 0.38}"/>
    <circle cx="44" cy="292" r="92" fill="${p.primary}" opacity="${night ? 0.22 : 0.1}"/>
    <circle cx="308" cy="264" r="42" fill="none" stroke="${night ? "#FFFFFF" : p.primary}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round" opacity=".45"/>
    <g opacity="${night ? 0.3 : 0.5}">${paw(300, 306, 0.72, p.primary, 1, 24)}${paw(56, 125, 0.6, p.primary, 1, -18)}</g>
    <circle cx="68" cy="66" r="3" fill="#FFFFFF" opacity=".72"/><circle cx="286" cy="122" r="4" fill="#FFFFFF" opacity=".55"/><circle cx="322" cy="204" r="2.5" fill="#FFFFFF" opacity=".8"/><circle cx="40" cy="186" r="2.5" fill="#FFFFFF" opacity=".7"/>
    ${star(62, 88, 10, starColor, starOpacity)}
    ${star(302, 174, 12, starColor, starOpacity)}
    ${star(54, 230, 8, starColor, starOpacity)}
    ${star(314, 316, 9, starColor, starOpacity)}
    ${star(102, 38, 6, starColor, 0.75)}
    <ellipse cx="180" cy="356" rx="126" ry="25" fill="${night ? "#071A3E" : p.dark}" opacity=".2"/>
    <!-- body -->
    <path d="M60 360 C64 314 102 284 138 270 L222 270 C258 284 296 314 300 360 Z" fill="${p.dark}"/>
    <path d="M114 360 C115 330 120 307 131 290 C142 305 151 327 156 360 Z" fill="${p.primary}" opacity=".85"/>
    <path d="M246 360 C245 330 240 307 229 290 C218 305 209 327 204 360 Z" fill="${p.primary}" opacity=".85"/>
    <path d="M180 293 C160 280 145 282 130 292 C146 300 157 317 163 340 C170 328 176 315 180 308 C184 315 190 328 197 340 C203 317 214 300 230 292 C215 282 200 280 180 293 Z" fill="${p.white}" opacity=".96"/>
    <path d="M180 307 C176 321 172 334 169 348 M180 307 C184 321 188 334 191 348" fill="none" stroke="${p.light}" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>
    <!-- ears -->
    ${ears(species, p)}
    ${species === "dragon" ? `<path d="M164 101 L180 79 L196 101 Z" fill="${p.accent}"/>` : ""}
    <!-- head -->
    <ellipse cx="180" cy="168" rx="${species === "bunny" ? 82 : 81}" ry="${species === "bunny" ? 75 : 77}" fill="url(#furGrad)"/>
    ${cheekFluff(species, p)}
    <path d="M117 137 C122 117 134 105 150 99" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".23"/>
    ${topFur(species, p)}
    <!-- blush -->
    <ellipse cx="123" cy="194" rx="14" ry="7" fill="${p.ear}" opacity=".62"/>
    <ellipse cx="237" cy="194" rx="14" ry="7" fill="${p.ear}" opacity=".62"/>
    <!-- eyes -->
    <g>
      <ellipse cx="149" cy="167" rx="15" ry="19" fill="#0E2347"/>
      <ellipse cx="149" cy="170" rx="10" ry="14" fill="${p.eye}"/>
      <ellipse cx="149" cy="172" rx="5.5" ry="10" fill="#081A38"/>
      <circle cx="144" cy="160" r="5" fill="#FFFFFF"/><circle cx="154" cy="175" r="2.4" fill="#FFFFFF" opacity=".85"/>
      <path d="M134 152 Q149 144 164 152" fill="none" stroke="#0E2347" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    </g>
    <g>
      <ellipse cx="211" cy="167" rx="15" ry="19" fill="#0E2347"/>
      <ellipse cx="211" cy="170" rx="10" ry="14" fill="${p.eye}"/>
      <ellipse cx="211" cy="172" rx="5.5" ry="10" fill="#081A38"/>
      <circle cx="206" cy="160" r="5" fill="#FFFFFF"/><circle cx="216" cy="175" r="2.4" fill="#FFFFFF" opacity=".85"/>
      <path d="M196 152 Q211 144 226 152" fill="none" stroke="#0E2347" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    </g>
    <!-- muzzle -->
    <path d="M131 189 C134 176 156 174 168 184 C174 178 186 178 192 184 C204 174 226 176 229 189 C234 205 214 224 180 225 C146 224 126 205 131 189Z" fill="${p.white}"/>
    <ellipse cx="180" cy="207" rx="30" ry="20" fill="${p.white}"/>
    <path d="M168 188 C173 183 187 183 192 188 C191 195 186 200 180 203 C174 200 169 195 168 188Z" fill="#12254A"/>
    <ellipse cx="176" cy="187" rx="4" ry="2.2" fill="#FFFFFF" opacity=".42"/>
    <path d="M180 203 C180 212 168 216 159 210 M180 203 C180 212 192 216 201 210" fill="none" stroke="#17325F" stroke-width="3" stroke-linecap="round"/>
    ${species === "cat" || species === "fox" || species === "bunny" ? `<g fill="none" stroke="${night ? "#D7E8FF" : "#17325F"}" stroke-width="2.4" stroke-linecap="round" opacity=".34"><path d="M130 195 L105 189"/><path d="M131 203 L106 208"/><path d="M230 195 L255 189"/><path d="M229 203 L254 208"/></g>` : ""}
    ${accessorySvg(accessory, p)}
    ${star(291, 226, 7, "#FFFFFF", 0.9)}
    ${star(72, 314, 6, "#FFFFFF", 0.8)}
    <circle cx="326" cy="92" r="5" fill="${p.accent}" opacity=".85"/><circle cx="34" cy="246" r="4" fill="${p.light}" opacity=".9"/>
  </g>
</svg>`;
  }

  function randomConfig() {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    return {
      species: pick(Object.keys(SPECIES)),
      palette: pick(Object.keys(PALETTES)),
      accessory: pick(Object.keys(ACCESSORIES)),
      eye: pick(Object.keys(EYE_COLORS)),
      bg: pick(Object.keys(BACKGROUNDS)),
    };
  }

  return {
    PALETTES,
    SPECIES,
    ACCESSORIES,
    BACKGROUNDS,
    EYE_COLORS,
    createSVG,
    randomConfig,
  };
});
