import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(__dirname, "../data/analysis_compact.json"), "utf8"));

const THEME_KEYS = ["자연·공간", "존재·철학", "감정·정서", "일상·사물", "가족·인간관계", "신체·감각"];
const COLORS = ["#3b82f6", "#8b5cf6", "#22c55e", "#f97316", "#ec4899", "#eab308"];

const insights = {
  "1944–1945": "전통·자연 상징, 사물 철학",
  "1946–1947": "서적·거리·아버지, 지적 고독",
  "1948–1949": "존재·가족·토끼 서사 정점",
  "1952–1953": "일상 놀이·동심 회귀",
  "1954–1955": "감정·생활·나비·거미",
  "1956–1957": "눈·폭포·병풍, 반복 실험",
  "1958–1959": "비·봄밤·자연 서정 절정",
  "1960–1961": "혁명·자유·전통·정치 시",
  "1962–1963": "만용·용기, 저항 의지",
  "1964–1965": "옹졸한 반역·자기비판",
  "1966–1967": "꽃잎 연작·사랑의 변주",
  "1968–1969": "풀·의자, 극도의 절제",
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderWordCloud(words, maxCount) {
  return words.slice(0, 40).map((w) => {
    const size = 12 + (w.count / maxCount) * 32;
    const hot = w.count >= 8;
    return `<span class="tag" style="font-size:${size.toFixed(1)}px;color:${hot ? "#60a5fa" : "#9ca3af"};font-weight:${hot ? 600 : 400}">${esc(w.word)}</span>`;
  }).join("\n      ");
}

function renderRankTable(words, maxCount) {
  return words.slice(0, 25).map((w, i) => {
    const pct = Math.round((w.count / maxCount) * 100);
    return `<tr>
        <td class="rank-num">${i + 1}</td>
        <td class="rank-word">${esc(w.word)}</td>
        <td class="rank-count">${w.count}회</td>
        <td class="rank-bar-cell"><div class="rank-bar" style="width:${pct}%"></div></td>
      </tr>`;
  }).join("\n      ");
}

function renderSvgBarChart(words, maxCount) {
  const items = words.slice(0, 15);
  const rowH = 28;
  const padL = 72;
  const padR = 36;
  const chartW = 480;
  const barMax = chartW - padL - padR;
  const h = items.length * rowH + 24;
  const bars = items.map((w, i) => {
    const y = 16 + i * rowH;
    const bw = (w.count / maxCount) * barMax;
    return `
      <text x="0" y="${y + 16}" class="svg-label">${esc(w.word)}</text>
      <rect x="${padL}" y="${y + 4}" width="${bw.toFixed(1)}" height="18" rx="3" fill="#3b82f6"/>
      <text x="${(padL + bw + 6).toFixed(1)}" y="${y + 17}" class="svg-value">${w.count}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${chartW} ${h}" class="svg-chart" role="img" aria-label="상위 빈출 단어 막대 차트">${bars}</svg>`;
}

function renderSvgPie(themes) {
  const total = themes.reduce((s, t) => s + t.total, 0);
  const cx = 120, cy = 120, r = 90, ir = 52;
  let angle = -Math.PI / 2;
  const slices = themes.map((t, i) => {
    const frac = t.total / total;
    const a2 = angle + frac * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const xi1 = cx + ir * Math.cos(a2), yi1 = cy + ir * Math.sin(a2);
    const xi2 = cx + ir * Math.cos(angle), yi2 = cy + ir * Math.sin(angle);
    const large = frac > 0.5 ? 1 : 0;
    const d = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi1} ${yi1} A ${ir} ${ir} 0 ${large} 0 ${xi2} ${yi2} Z`;
    angle = a2;
    return `<path d="${d}" fill="${COLORS[i]}"/>`;
  }).join("");
  const legend = themes.map((t, i) =>
    `<div class="pie-legend-item"><span class="dot" style="background:${COLORS[i]}"></span>${esc(t.theme)} <strong>${t.total}</strong></div>`
  ).join("");
  return `<div class="pie-wrap"><svg viewBox="0 0 240 240" class="svg-pie" role="img" aria-label="주제별 분포">${slices}</svg><div class="pie-legend">${legend}</div></div>`;
}

function renderSvgLineChart(periods) {
  const W = 900, H = 260, pad = { t: 20, r: 20, b: 48, l: 36 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const maxY = Math.max(1, ...periods.flatMap((p) => THEME_KEYS.map((k) => p.themeScores[k] || 0)));
  const n = periods.length;
  const xAt = (i) => pad.l + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yAt = (v) => pad.t + innerH - (v / maxY) * innerH;

  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const y = pad.t + innerH * (1 - f);
    const val = Math.round(maxY * f);
    return `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#2a2f3d"/><text x="4" y="${y + 4}" class="svg-axis">${val}</text>`;
  }).join("");

  const xlabels = periods.map((p, i) =>
    `<text x="${xAt(i)}" y="${H - 8}" class="svg-axis" text-anchor="middle">${esc(p.label.replace("–", "-"))}</text>`
  ).join("");

  const lines = THEME_KEYS.map((key, ti) => {
    const pts = periods.map((p, i) => `${xAt(i)},${yAt(p.themeScores[key] || 0)}`).join(" ");
    return `<polyline points="${pts}" fill="none" stroke="${COLORS[ti]}" stroke-width="2"/>`;
  }).join("");

  const legend = THEME_KEYS.map((k, i) =>
    `<span class="line-legend-item"><i style="background:${COLORS[i]}"></i>${esc(k)}</span>`
  ).join("");

  return `<div class="line-legend">${legend}</div><svg viewBox="0 0 ${W} ${H}" class="svg-line" role="img" aria-label="2년 주기 주제 경향">${grid}${lines}${xlabels}</svg>`;
}

function renderThemes(themes) {
  return themes.map((t) => `
    <div class="theme">
      <h3><span>${esc(t.theme)}</span><span class="muted">${t.total}회</span></h3>
      <div class="chips">${t.topWords.map((w) => `<span class="chip">${esc(w.word)} (${w.count})</span>`).join("")}</div>
    </div>`).join("");
}

function renderPeriodRows(periods) {
  return periods.map((p) => `
    <tr>
      <td>${esc(p.label)}</td>
      <td>${p.poemCount}</td>
      <td>${esc(p.dominantTheme)}</td>
      <td>${esc(p.topWords.map((w) => w.word).join(", "))}</td>
      <td>${esc(insights[p.label] || "")}</td>
    </tr>`).join("");
}

function renderYearlyPhrases(items) {
  if (!items?.length) return `<p class="caption">연도별 대표 문구 데이터가 없습니다.</p>`;
  return items.map((y) => `
    <div class="yr-item">
      <div class="yr-year">${y.year}</div>
      <div class="yr-body">
        <blockquote class="yr-phrase">「${esc(y.phrase)}」</blockquote>
        <div class="yr-from">〈${esc(y.poemTitle)}〉${y.poemCount > 1 ? ` · 해당 연도 ${y.poemCount}편 중 대표` : ""}</div>
      </div>
    </div>`).join("");
}

const maxCount = Math.max(...data.wordFrequency.map((w) => w.count));
const deduped = data.meta.dedupedTitleYear + data.meta.dedupedIdenticalBody;

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>김수영 시 텍스트 분석</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; margin: 0; background: #0f1117; color: #e5e7eb; }
    .wrap { max-width: 1100px; margin: 0 auto; padding: 24px 20px 48px; }
    h1 { font-size: 1.6rem; margin: 0 0 6px; }
    .sub { color: #9ca3af; font-size: 0.85rem; margin-bottom: 20px; line-height: 1.5; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .stat { background: #1a1d27; border: 1px solid #2a2f3d; border-radius: 8px; padding: 14px; }
    .stat .v { font-size: 1.4rem; font-weight: 700; color: #60a5fa; }
    .stat .l { font-size: 0.75rem; color: #9ca3af; margin-top: 4px; }
    .card { background: #1a1d27; border: 1px solid #2a2f3d; border-radius: 10px; padding: 18px; margin-bottom: 18px; }
    .card h2 { font-size: 1rem; margin: 0 0 14px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .cloud { display: flex; flex-wrap: wrap; gap: 10px 14px; justify-content: center; align-items: center; min-height: 200px; padding: 12px; background: #12151d; border-radius: 8px; }
    .tag { line-height: 1.2; white-space: nowrap; }
    .caption { text-align: center; color: #9ca3af; font-size: 0.75rem; margin: 8px 0 0; }
    .rank-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .rank-table th { background: #252a38; text-align: left; padding: 8px 10px; border: 1px solid #2a2f3d; color: #cbd5e1; }
    .rank-table td { padding: 7px 10px; border: 1px solid #2a2f3d; vertical-align: middle; }
    .rank-num { width: 40px; color: #60a5fa; font-weight: 600; text-align: center; }
    .rank-word { width: 120px; font-weight: 500; }
    .rank-count { width: 56px; color: #9ca3af; text-align: right; }
    .rank-bar-cell { min-width: 180px; }
    .rank-bar { height: 14px; background: linear-gradient(90deg, #2563eb, #60a5fa); border-radius: 3px; min-width: 4px; }
    .svg-chart, .svg-line, .svg-pie { width: 100%; height: auto; display: block; }
    .svg-label { fill: #e5e7eb; font-size: 13px; font-family: inherit; }
    .svg-value, .svg-axis { fill: #9ca3af; font-size: 11px; font-family: inherit; }
    .pie-wrap { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; justify-content: center; }
    .svg-pie { max-width: 220px; }
    .pie-legend { display: grid; gap: 6px; font-size: 0.82rem; }
    .pie-legend-item { display: flex; align-items: center; gap: 8px; }
    .dot { width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0; }
    .line-legend { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-bottom: 10px; font-size: 0.78rem; }
    .line-legend-item { display: inline-flex; align-items: center; gap: 6px; }
    .line-legend-item i { display: inline-block; width: 12px; height: 3px; border-radius: 2px; }
    .themes { display: grid; gap: 12px; }
    .theme { border-top: 1px solid #2a2f3d; padding-top: 12px; }
    .theme h3 { margin: 0 0 6px; font-size: 0.95rem; display: flex; justify-content: space-between; }
    .muted { color: #9ca3af; font-weight: 400; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .chip { background: #252a38; border: 1px solid #353b4d; padding: 3px 8px; border-radius: 4px; font-size: 0.78rem; color: #cbd5e1; }
    table.data { width: 100%; border-collapse: collapse; font-size: 0.82rem; margin-top: 16px; }
    table.data th, table.data td { border: 1px solid #2a2f3d; padding: 8px 10px; text-align: left; }
    table.data th { background: #252a38; }
    .summary { background: #172033; border: 1px solid #1e3a5f; border-radius: 8px; padding: 14px; font-size: 0.85rem; line-height: 1.6; color: #cbd5e1; }
    .year-phrases { margin-top: 4px; }
    .yr-item { display: grid; grid-template-columns: 56px 1fr; gap: 14px; padding: 14px 0; border-bottom: 1px solid #2a2f3d; align-items: start; }
    .yr-item:last-child { border-bottom: none; }
    .yr-year { font-size: 1.05rem; font-weight: 700; color: #60a5fa; padding-top: 2px; }
    .yr-phrase { margin: 0; font-size: 0.92rem; line-height: 1.7; color: #e5e7eb; font-weight: 400; }
    .yr-from { font-size: 0.76rem; color: #9ca3af; margin-top: 6px; }
    @media (max-width: 800px) { .stats { grid-template-columns: 1fr 1fr; } .grid2 { grid-template-columns: 1fr; } .yr-item { grid-template-columns: 48px 1fr; } }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>김수영 시 텍스트 분석</h1>
    <p class="sub">출처: ${esc(data.meta.source)}<br>
    ${data.meta.poemCount}편 분석 (연도 확인 ${data.meta.poemsWithYear ?? data.meta.poemCount}편 · 원본 통합 ${data.meta.rawParsed}편 · 중복·플레이스홀더 제거 ${(data.meta.dedupedTitle ?? 0) + (data.meta.dedupedIdenticalBody ?? 0) + (data.meta.dedupedPlaceholder ?? 0)}편) · ${data.meta.yearRange[0]}–${data.meta.yearRange[1]}년<br>
    <a href="word-analyzer.html" style="color:#60a5fa">김수영 자연어 분석기(시어 해석) →</a></p>

    <div class="stats">
      <div class="stat"><div class="v">${data.meta.poemCount}</div><div class="l">분석 시 수</div></div>
      <div class="stat"><div class="v">${data.meta.totalTokens.toLocaleString()}</div><div class="l">총 어휘 토큰</div></div>
      <div class="stat"><div class="v">${data.meta.uniqueWords.toLocaleString()}</div><div class="l">고유 단어</div></div>
      <div class="stat"><div class="v">${data.meta.yearRange[0]}–${data.meta.yearRange[1]}</div><div class="l">분석 기간</div></div>
    </div>

    <div class="card">
      <h2>단어 빈도 워드클라우드</h2>
      <div class="cloud">
      ${renderWordCloud(data.wordFrequency, maxCount)}
      </div>
      <p class="caption">글자 크기 = 출현 빈도 (클수록 자주 등장) · 조사·대명사 제외</p>
    </div>

    <div class="card">
      <h2>단어 빈도 순위 Top 25</h2>
      <table class="rank-table">
        <thead><tr><th>순위</th><th>단어</th><th>횟수</th><th>빈도 막대</th></tr></thead>
        <tbody>
      ${renderRankTable(data.wordFrequency, maxCount)}
        </tbody>
      </table>
    </div>

    <div class="grid2">
      <div class="card">
        <h2>상위 빈출 단어 Top 15 (막대 차트)</h2>
        ${renderSvgBarChart(data.wordFrequency, maxCount)}
      </div>
      <div class="card">
        <h2>주제별 단어 군집 분포</h2>
        ${renderSvgPie(data.themes)}
      </div>
    </div>

    <div class="card">
      <h2>유사 성격 단어 군집 (의미 주제별)</h2>
      <div class="themes">${renderThemes(data.themes)}</div>
    </div>

    <div class="card">
      <h2>연도별 대표 문구</h2>
      <p class="caption" style="margin-top:-6px;margin-bottom:12px">각 연도(1년 주기) 시에서 대표 구·절 1개 추출 · 주제어·시적 완결성·문장 길이 기준</p>
      <div class="year-phrases">${renderYearlyPhrases(data.yearlyPhrases)}</div>
    </div>

    <div class="card">
      <h2>2년 주기 시대별 경향 분석</h2>
      ${renderSvgLineChart(data.periods)}
      <table class="data">
        <thead><tr><th>기간</th><th>시 수</th><th>주요 경향</th><th>핵심 어휘</th><th>경향 해석</th></tr></thead>
        <tbody>${renderPeriodRows(data.periods)}</tbody>
      </table>
    </div>

    <div class="summary">
      <strong>분석 요약</strong><br>
      초기(1944–49): 전통·자연과 아버지·존재 성찰 · 중기(1954–59): 나비·폭포·비·봄밤 등 서정 확대 ·
      후기(1960–67): 혁명·자유·전통(1960), 옹졸한 반역(1964–65), 꽃잎 연작(1967) · 1968: 풀·의자의 절제된 언어
    </div>
  </div>
</body>
</html>`;

writeFileSync(join(__dirname, "../analysis-dashboard.html"), html, "utf8");
console.log("Wrote analysis-dashboard.html (static, no external deps)");
