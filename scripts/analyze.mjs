import { readFileSync, writeFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "../data");

const LEGACY_SOURCES = [
  join(dataDir, "poems_raw.txt"),
  join(dataDir, "poems_51.txt"),
];
const NUMBERED_SOURCE = join(dataDir, "poems_104.txt");

const STOP = new Set([
  "것", "수", "등", "때", "그", "이", "저", "것이", "있다", "없다", "하다", "되다",
  "나", "너", "우리", "그것", "이것", "저것", "하는", "있는", "없는", "같은", "같이",
  "위해", "위하여", "대한", "에서", "으로", "에게", "부터", "까지", "보다", "처럼",
  "하고", "하지", "아니", "말", "더", "또", "만", "도", "은", "는", "이", "가", "을", "를",
  "에", "의", "와", "과", "로", "나", "라", "며", "면", "다", "요", "오", "아", "어",
  "하", "해", "했", "할", "함", "하여", "하며", "하면", "하자", "하오", "하리", "하리라",
  "있", "없", "되", "된", "될", "됨", "것을", "것은", "것도", "것만", "것이다", "것이오",
  "그리고", "그러나", "그래서", "그러면", "그런", "이런", "저런", "어떤", "무엇", "누구",
  "모든", "모오든", "어느", "몇", "하나", "두", "세", "네", "다섯",
  "이제", "오늘", "어제", "내일", "지금", "이미", "아직", "벌써", "다시", "또한",
  "정말", "너무", "매우", "아주", "조금", "많이", "거의", "이다지", "이다지도",
  "the", "and", "or", "of", "to", "in", "is", "it", "a", "an",
  "PLASTER", "R", "UN", "○○", "××",
  "나는", "나의", "내가", "너의", "그의", "그는", "그것은", "우리들의", "그놈의",
  "때도", "있고", "보고", "하고", "하여", "하면", "하자", "아아", "하", "응응응",
  "것인가", "것이다", "것이라", "있을", "싶다", "주소서", "다오", "하라",
]);

const THEMES = {
  "자연·공간": ["물", "바람", "눈", "달", "달빛", "하늘", "바다", "산", "숲", "풀", "꽃", "밤", "아침", "겨울", "여름", "봄", "비", "얼음", "개울", "연못", "벌판", "마당", "뜰", "거리", "집", "방", "벽", "땅", "대지", "파밭", "나무", "버드나무", "갈대", "새", "나비", "토끼", "파리", "매미", "달팽이", "구름", "태양", "별", "불", "등잔", "향연", "향로", "모래", "바위", "해협", "해변", "시냇물", "물소리", "새소리", "바람소리", "동풍", "산화", "산림", "광막", "양지", "나무그늘", "절벽", "원근", "백화", "백련", "싸리꽃", "나팔꽃", "무궁화", "연녹색", "푸른", "붉은", "하얀", "칠흑", "회색", "연분홍", "새벽", "낮", "해", "장마", "눈빛", "회고", "폭포", "봄밤", "봄바람", "별빛", "무지개", "은행나무", "모란", "꽃잎", "먼지", "잡초"],
  "신체·감각": ["몸", "육체", "입", "눈동자", "얼굴", "가슴", "손", "발", "목", "뼈", "수염", "털", "피", "기침", "울음", "웃음", "소리", "냄새", "빛", "그림자", "통각", "영혼", "정신", "심장", "가래", "입김", "팔", "발가벗은", "안경", "키", "눈", "입", "향기", "귓가", "발톱", "머리"],
  "감정·정서": ["슬픔", "고독", "비참", "괴로움", "설움", "긍지", "사랑", "질투", "유혹", "피로", "여유", "비애", "오욕", "노염", "정의", "구슬픈", "애처로운", "무서운", "서러운", "귀여운", "아름다운", "고운", "더러운", "선량", "흉악", "조바심", "기아", "저주", "영탄", "반란성", "불굴", "환상", "꿈", "조화", "영원", "귀결", "희열", "웃", "울", "무서워", "고요", "신비", "외로움", "쓸쓸", "희망", "분노", "분개", "옹졸", "증오", "우울", "아픔", "기쁨", "따뜻한"],
  "존재·철학": ["생활", "삶", "죽음", "생명", "운명", "시간", "역사", "존재", "사물", "자연", "문명", "전통", "형이상학", "합리", "비합리", "자유", "부자유", "진실성", "명예", "천성", "반골", "반란", "이덕", "순환", "원리", "원천", "최종점", "공백", "무리", "습관", "타성", "상식", "기적", "우주", "신", "뮤즈", "기계주의", "도피", "청춘", "나이", "연령", "몽매", "소박", "습성", "전쟁", "싸움", "전선", "민주주의", "억압", "폭정", "협잡", "아부", "악독", "결별", "기념", "학생", "백성", "양민", "회사원", "적", "건강", "병", "다병", "살기", "살아", "살고", "살아가", "살아있", "죽어", "운명에", "인생", "영원히", "혁명", "반역", "반항", "법", "현실", "만용", "용기", "거짓", "위선", "지혜", "투쟁", "생존", "하극상"],
  "가족·인간관계": ["아버지", "아내", "처", "어머니", "누나", "언니", "백부", "동무", "부부", "의리", "사람", "동생", "아해", "어린아해", "청년", "시인", "여인", "과부", "친구", "벗", "주인", "손님", "갱부", "미스터", "철수", "용식", "유중사", "강중령", "판단", "구제", "질책", "상처", "동정", "연애", "환담", "잡담", "사진", "어미", "숙부", "동서", "가족", "순자"],
  "일상·사물": ["책", "서적", "신문", "활자", "시계", "사진", "팽이", "마차", "제트기", "벽화", "국수", "마카로니", "스푼", "성냥", "여관", "서울역", "화환", "전차", "자동차", "피아노", "테이블", "의자", "찬장", "유리문", "글라스", "반상", "밑씻개", "동상", "기념탑", "사이렌", "구두", "책상", "교과서", "천자문", "타임지", "아메리카", "캘리포니아", "노리다케", "대포", "개굴창", "구공탄", "불쏘시개", "짚", "강아지장", "엮음대", "스탠드", "백의", "무덤", "봄달", "이", "파리", "토끼", "나비", "팽이", "병풍", "벽지", "버스", "거미", "스펀지", "거즈", "낙엽"],
};

const YEAR_LINE_RE = /^(?:연도:\s*)?(\d{4})(?:\.\s*\d{1,2}(?:\.\s*\d{1,2})?)?$/;
const NUMBERED_TITLE_RE = /^\d+\.\s*(.+)$/;
const SKIP_HEADER = /김수영|Part|추가 시 모음|51편|104편|전문 모음/;
const SKIP_TITLE = /전집 미수록|미수록 및 기타|후의 경찰서에서/;
const META_LINE = /^이것은 김수영|^이 땅의 모든 슬픔을|^우리는 결코 쓰러지지/;

function isYearLine(line) {
  return YEAR_LINE_RE.test(line || "");
}

function parseYear(line) {
  const m = line.match(YEAR_LINE_RE);
  return m ? parseInt(m[1], 10) : null;
}

function cleanTitle(line) {
  return line.replace(/^\d+\.\s*/, "").replace(/\([^)]*\)/g, "").replace(/\[.*?\]/g, "").trim();
}

function normTitle(title) {
  return cleanTitle(title).replace(/\s+/g, "").replace(/[^\uAC00-\uD7A3a-zA-Z0-9]/g, "").toLowerCase();
}

function parseLegacyPoems(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l && !l.match(/^-- \d+ of \d+ --$/));
  const poems = [];
  let i = 0;
  while (i < lines.length) {
    if (SKIP_HEADER.test(lines[i])) { i++; continue; }
    if (i + 1 >= lines.length) break;
    if (!isYearLine(lines[i + 1])) { i++; continue; }
    const title = cleanTitle(lines[i]);
    const year = parseYear(lines[i + 1]);
    i += 2;
    const bodyLines = [];
    while (i < lines.length) {
      if (lines[i] === "---") { i++; break; }
      if (i + 1 < lines.length && isYearLine(lines[i + 1]) && !SKIP_HEADER.test(lines[i])) break;
      if (NUMBERED_TITLE_RE.test(lines[i])) break;
      bodyLines.push(lines[i]);
      i++;
    }
    if (title && year) poems.push({ title, year, body: bodyLines.join("\n"), source: "legacy" });
  }
  return poems;
}

function parseNumberedPoems(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l && !l.match(/^-- \d+ of \d+ --$/));
  const poems = [];
  let current = null;

  for (const line of lines) {
    if (SKIP_HEADER.test(line)) continue;
    const m = line.match(NUMBERED_TITLE_RE);
    if (m) {
      const title = cleanTitle(m[1]);
      if (SKIP_TITLE.test(title)) { current = null; continue; }
      if (current?.body) poems.push(current);
      current = { title: cleanTitle(m[1]), year: 0, body: "", source: "104" };
      continue;
    }
    if (!current) continue;
    if (META_LINE.test(line)) continue;
    if (/완전한 복원 텍스트/.test(line)) continue;
    current.body += (current.body ? "\n" : "") + line;
  }
  if (current?.body) poems.push(current);
  return poems;
}

function buildYearLookup(legacyPoems) {
  const map = new Map();
  for (const p of legacyPoems) {
    const key = normTitle(p.title);
    if (!map.has(key)) map.set(key, p.year);
  }
  return map;
}

function assignYears(poems, yearLookup) {
  let matched = 0;
  for (const p of poems) {
    if (p.year) continue;
    const y = yearLookup.get(normTitle(p.title));
    if (y) { p.year = y; matched++; }
  }
  return matched;
}

function normalizeBody(body) {
  return body
    .replace(/\s+/g, "")
    .replace(/이것은김수영시인의미발표또는수집된시편\d+의전문입니다\.?/g, "")
    .replace(/이것은김수영전집에서추출된\d+번째시의완전한복원텍스트입니다\.?/g, "")
    .replace(/이땅의모든슬픔을안고살아가는사람들아우리는결코쓰러지지않는다/g, "");
}

function isPlaceholderBody(body) {
  const n = normalizeBody(body);
  return n.includes("바람이부는날이면나의마음은흔들린다") && n.length < 200;
}

function dedupePoems(poems) {
  const seenTitle = new Set();
  const seenBody = new Set();
  const result = [];
  let skippedTitle = 0;
  let skippedBody = 0;
  let skippedPlaceholder = 0;

  const sorted = [...poems].sort((a, b) => {
    const score = (p) => (p.source === "104" ? 2 : 1) * 10000 + p.body.length;
    return score(b) - score(a);
  });

  for (const p of sorted) {
    if (isPlaceholderBody(p.body)) { skippedPlaceholder++; continue; }
    const titleKey = normTitle(p.title);
    const bodyKey = normalizeBody(p.body);
    if (seenTitle.has(titleKey)) { skippedTitle++; continue; }
    if (bodyKey.length > 40 && seenBody.has(bodyKey)) { skippedBody++; continue; }
    seenTitle.add(titleKey);
    if (bodyKey.length > 40) seenBody.add(bodyKey);
    result.push(p);
  }
  return { poems: result, skippedTitle, skippedBody, skippedPlaceholder };
}

function tokenize(text) {
  const cleaned = text
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[A-Za-z]+/g, " ")
    .replace(/[0-9]+/g, " ")
    .replace(/[^\uAC00-\uD7A3\s]/g, " ");
  const words = [];
  for (const w of cleaned.match(/[\uAC00-\uD7A3]{2,}/g) || []) {
    if (w.length < 2 || STOP.has(w)) continue;
    words.push(w);
  }
  return words;
}

function topN(freq, n = 60) {
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([word, count]) => ({ word, count }));
}

function assignThemes(freq) {
  const groups = [];
  for (const [theme, keywords] of Object.entries(THEMES)) {
    const members = [];
    let total = 0;
    for (const kw of keywords) {
      if (freq[kw]) { members.push({ word: kw, count: freq[kw] }); total += freq[kw]; }
    }
    members.sort((a, b) => b.count - a.count);
    if (members.length) groups.push({ theme, members, total, topWords: members.slice(0, 8) });
  }
  groups.sort((a, b) => b.total - a.total);
  return { groups };
}

const THEME_KEYWORDS = new Set(Object.values(THEMES).flat());

function cleanPhraseLine(line) {
  return line
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s.,!?…—\-']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isCompletePhrase(phrase) {
  if (/[!?]\.?$/.test(phrase)) return true;
  if (/(?:거나|만들기나|이나|하나|보나|나보다|듯이|있도록)$/.test(phrase)) return false;
  return /(?:습니다|입니다|됩니다|있습니다|없습니다|다|요|까|구나|리라|이여|어라|단다|이로나|것이다|일까|아니다|있었다|없다|하겠다|다름없다|있지요|있단다|울린다|떨어진다|않겠다|있구나|겠다|한다|있어|없어)\.?!?$/.test(phrase);
}

function scorePhrase(line, globalFreq) {
  const phrase = cleanPhraseLine(line);
  if (phrase.length < 8 || phrase.length > 72) return -1;
  if (/^(아아|오|응|하|어|그리고|그러나|그래서|하지만)\s*$/.test(phrase)) return -1;
  if (/^[\dA-Za-z\s\-]+$/.test(phrase)) return -1;

  let score = 0;
  if (/[A-Za-z]/.test(phrase)) score -= 2;
  if (phrase.length >= 12 && phrase.length <= 42) score += 4;
  else if (phrase.length >= 8 && phrase.length <= 55) score += 2;

  const complete = isCompletePhrase(phrase);
  if (complete) score += 5;
  else if (/(?:없이|하며|에서|으로|이고|보다|위에|속에|대고|부터|까지|같이|처럼|면서|이라|죽어|구하|하였으나)$/.test(phrase)) score -= 4;

  const words = phrase.match(/[\uAC00-\uD7A3]{2,}/g) || [];
  for (const w of words) {
    if (THEME_KEYWORDS.has(w)) score += 2;
    if (!globalFreq[w] || globalFreq[w] <= 2) score += 0.4;
    if (globalFreq[w] >= 8) score -= 0.5;
  }

  if (words.length >= 3 && words.length <= 12) score += 1;
  return score;
}

function yearlyPhrases(poems, globalFreq) {
  const byYear = {};
  for (const p of poems) {
    if (!p.year || p.year < 1900) continue;
    if (!byYear[p.year]) byYear[p.year] = [];
    for (const line of p.body.split("\n")) {
      const score = scorePhrase(line, globalFreq);
      if (score < 2) continue;
      const phrase = cleanPhraseLine(line);
      if (phrase.length < 8) continue;
      byYear[p.year].push({ phrase, score, poemTitle: p.title });
    }
  }

  return Object.keys(byYear)
    .map(Number)
    .sort((a, b) => a - b)
    .map((year) => {
      const ranked = [...byYear[year]].sort((a, b) => {
        const ac = isCompletePhrase(a.phrase);
        const bc = isCompletePhrase(b.phrase);
        if (ac !== bc) return bc ? 1 : -1;
        return b.score - a.score;
      });
      const best = ranked[0];
      return {
        year,
        phrase: best.phrase,
        poemTitle: best.poemTitle,
        poemCount: new Set(ranked.map((r) => r.poemTitle)).size,
        alternates: ranked.slice(1, 3).map((r) => ({ phrase: r.phrase, poemTitle: r.poemTitle })),
      };
    });
}

function twoYearBins(poems) {
  const bins = {};
  for (const p of poems) {
    if (!p.year || p.year < 1900) continue;
    const start = Math.floor(p.year / 2) * 2;
    const label = `${start}–${start + 1}`;
    if (!bins[label]) bins[label] = { label, start, poems: [], words: [] };
    bins[label].poems.push({ title: p.title, year: p.year });
    bins[label].words.push(...tokenize(p.body));
  }
  return Object.values(bins).sort((a, b) => a.start - b.start).map((bin) => {
    const freq = {};
    for (const w of bin.words) freq[w] = (freq[w] || 0) + 1;
    const themeScores = {};
    for (const [theme, keywords] of Object.entries(THEMES)) {
      themeScores[theme] = keywords.reduce((s, kw) => s + (freq[kw] || 0), 0);
    }
    const sortedThemes = Object.entries(themeScores).sort((a, b) => b[1] - a[1]);
    return {
      label: bin.label,
      poemCount: bin.poems.length,
      poems: bin.poems,
      topWords: topN(freq, 10),
      themeScores,
      dominantTheme: sortedThemes[0]?.[0] ?? null,
      dominantScore: sortedThemes[0]?.[1] ?? 0,
      totalWords: bin.words.length,
      themeRanking: sortedThemes.slice(0, 3).map(([t, s]) => ({ theme: t, score: s })),
    };
  });
}

const legacyPoems = [];
for (const path of LEGACY_SOURCES) {
  if (!existsSync(path)) continue;
  const parsed = parseLegacyPoems(readFileSync(path, "utf8"));
  console.log(path.split(/[/\\]/).pop(), "->", parsed.length, "poems (legacy)");
  legacyPoems.push(...parsed);
}

const yearLookup = buildYearLookup(legacyPoems);
let numbered = [];
if (existsSync(NUMBERED_SOURCE)) {
  numbered = parseNumberedPoems(readFileSync(NUMBERED_SOURCE, "utf8"));
  const matched = assignYears(numbered, yearLookup);
  console.log("poems_104.txt ->", numbered.length, "real poems, years matched:", matched);
} else {
  console.warn("missing poems_104.txt — run: node scripts/extract-pdf.mjs");
}

// 104편 텍스트 우선, legacy에서 104에 없는 시 보충
const byTitle = new Map();
for (const p of legacyPoems) {
  byTitle.set(normTitle(p.title), { ...p, source: "legacy" });
}
for (const p of numbered) {
  const key = normTitle(p.title);
  const existing = byTitle.get(key);
  if (!existing || p.body.length >= existing.body.length) {
    byTitle.set(key, { ...p, year: p.year || existing?.year || 0, source: "104" });
  }
}
const allPoems = [...byTitle.values()];

const { poems, skippedTitle, skippedBody, skippedPlaceholder } = dedupePoems(allPoems);
poems.sort((a, b) => (a.year || 9999) - (b.year || 9999) || a.title.localeCompare(b.title, "ko"));

const withYear = poems.filter((p) => p.year >= 1900);
const allWords = poems.flatMap((p) => tokenize(p.body));
const globalFreq = {};
for (const w of allWords) globalFreq[w] = (globalFreq[w] || 0) + 1;

const result = {
  meta: {
    poet: "김수영",
    source: "Part1–4 + 51편 + 104편 전집 PDF (미수록 플레이스홀더 제외)",
    poemCount: poems.length,
    poemsWithYear: withYear.length,
    rawParsed: allPoems.length,
    dedupedTitle: skippedTitle,
    dedupedIdenticalBody: skippedBody,
    dedupedPlaceholder: skippedPlaceholder,
    yearRange: withYear.length
      ? [Math.min(...withYear.map((p) => p.year)), Math.max(...withYear.map((p) => p.year))]
      : [0, 0],
    totalTokens: allWords.length,
    uniqueWords: Object.keys(globalFreq).length,
  },
  poems: poems.map((p) => ({ title: p.title, year: p.year || null, wordCount: tokenize(p.body).length })),
  wordFrequency: topN(globalFreq, 50),
  themes: assignThemes(globalFreq),
  periodAnalysis: twoYearBins(poems),
  yearlyPhrases: yearlyPhrases(poems, globalFreq),
};

writeFileSync(join(dataDir, "analysis.json"), JSON.stringify(result, null, 2), "utf8");
writeFileSync(join(dataDir, "analysis_compact.json"), JSON.stringify({
  meta: result.meta,
  wordFrequency: result.wordFrequency,
  themes: result.themes.groups.map((g) => ({ theme: g.theme, total: g.total, topWords: g.topWords })),
  periods: result.periodAnalysis.map((p) => ({
    label: p.label, poemCount: p.poemCount, dominantTheme: p.dominantTheme,
    topWords: p.topWords, themeScores: p.themeScores,
  })),
  yearlyPhrases: result.yearlyPhrases,
}, null, 2), "utf8");

writeFileSync(join(dataDir, "poems_corpus.json"), JSON.stringify({
  meta: {
    poet: "김수영",
    poemCount: poems.length,
    yearRange: result.meta.yearRange,
  },
  poems: poems.map((p) => ({
    title: p.title,
    year: p.year || null,
    body: p.body,
  })),
}, null, 2), "utf8");

console.log("\nTotal unique poems:", poems.length, `(연도 있음 ${withYear.length}편)`);
console.log("Deduped:", skippedTitle, "title,", skippedBody, "body,", skippedPlaceholder, "placeholder");
console.log("Top:", result.wordFrequency.slice(0, 12).map((x) => `${x.word}(${x.count})`).join(", "));
console.log("Wrote poems_corpus.json for word analyzer");
