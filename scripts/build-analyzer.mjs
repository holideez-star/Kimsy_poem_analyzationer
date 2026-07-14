import { readFileSync, writeFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const corpusPath = join(root, "data/poems_corpus.json");

if (!existsSync(corpusPath)) {
  console.error("missing data/poems_corpus.json — run: node scripts/analyze.mjs");
  process.exit(1);
}

const corpus = JSON.parse(readFileSync(corpusPath, "utf8"));

/** 김수영 주요 시어의 확정 해석 (코퍼스·문학사 기반) */
const CURATED = {
  풀: {
    meanings: ["민중의 생명력", "유연한 저항", "약한 자의 승리"],
    summary:
      "김수영에게 「풀」은 권력·폭력의 「바람」에 눌려도 결국 먼저 일어서는 민중·생명력의 상징이다. 눕고, 울고, 웃으면서도 바람보다 먼저 일어난다.",
    note: "대표작 〈풀〉(1968)에서 바람과의 대립 구조로 완성된다.",
  },
  바람: {
    meanings: ["외부의 억압·시련", "권력·폭력의 힘", "변화와 동요"],
    summary:
      "김수영의 시에서 「바람」은 개인과 민중을 쓰러뜨리는 외부 세력·고난이면서, 동시에 「풀」과 함께 생동의 조건이 된다. 〈풀〉에서는 풀을 눕히는 힘으로, 다른 시에서는 흔들림·열림·변화의 기운으로 쓰인다.",
    note: "〈풀〉에서 바람보다 늦게 누워도 먼저 일어나는 구조가 핵심이다.",
  },
  눈: {
    meanings: ["깨어 있는 생명", "시인의 각성", "순수와 생존"],
    summary:
      "「눈」은 죽은 듯 보여도 「살아 있다」는 선언과 함께, 시인이 기침하며 마주해야 할 깨어 있는 세계를 가리킨다. 순수하면서도 냉정한 현실 인식의 계기다.",
    note: "〈눈〉(1956)의 반복구 「눈은 살아 있다」가 대표적이다.",
  },
  폭포: {
    meanings: ["곧은 정신", "주저 없는 추락·운동", "고매함"],
    summary:
      "「폭포」는 「곧은 절벽」을 「무서운 기색도 없이」 떨어지는 존재로, 주저와 안정보다 끊임없는·곧은 정신의 운동을 상징한다.",
    note: "〈폭포〉(1957)의 「곧은 소리」 반복이 리듬이자 주제다.",
  },
  꽃잎: {
    meanings: ["사랑과 생명", "순간의 소멸", "서정의 절정"],
    summary:
      "「꽃잎」은 사랑과 생명·죽음의 경계에 선 섬세한 서정의 기호다. 바람이 부는 순간의 떨어짐과 함께, 「꽃이여」로의 호명 속에 존재한다.",
    note: "1967년 「꽃잎」 연작과 〈사랑의 변주곡〉에서 집중된다.",
  },
  사랑: {
    meanings: ["열정과 광기", "삶의 힘", "인간적 관계"],
    summary:
      "김수영의 「사랑」은 감상만이 아니라 「미쳐 날뛸」 수 있는 생명력·존재의 동력이다. 동시에 가족·사회 관계 속 구체적 정서이기도 하다.",
    note: "〈사랑의 변주곡〉(1967) 등이 대표적이다.",
  },
  사진: {
    meanings: ["기억과 부재", "아버지의 흔적", "시간의 증거"],
    summary:
      "「사진」은 死去하거나 먼 존재의 흔적·기억 장치로 쓰이며, 특히 「아버지의 사진」 계열에서 혈연·부재·시간의 압박을 담는다. 1960년대에는 사회·정치 맥락의 기록 감각과도 겹친다.",
    note: "〈아버지의 사진〉(1949)이 초기 핵심이다.",
  },
  자유: {
    meanings: ["정치적 해방", "언어·정신의 자율", "미완의 요구"],
    summary:
      "「자유」는 김수영에게 추상적 구호가 아니라, 언론·파병·일상적 옹졸함에 부딪히는 「이행하지 못한」 요구다. 자유에 대한 갈망과 자기비판이 함께 있다.",
    note: "1960년대 정치시·〈어느 날 고궁을 나오면서〉와 연결된다.",
  },
  혁명: {
    meanings: ["사회 변혁의 의지", "역사의 전율", "미완의 사건"],
    summary:
      "「혁명」은 4·19 전후 시편에서 역사적 기대로 나타난다. 완성된 성취보다, 아직 끝나지 않은 정신·시대의 과제로서 호명된다.",
    note: "1960–61년 시기에 어휘가 집중된다.",
  },
  전통: {
    meanings: ["억압적 유습", "자기비판의 대상", "벗어나고자 하는 뿌리"],
    summary:
      "「전통」은 김수영에게 보호해야 할 유산보다 「옹졸한」 자기와 사회의 습속으로 자주 비판된다. 뿌리이면서 동시에 반항의 대상이다.",
    note: "〈전통〉, 〈어느 날 고궁을 나오면서〉 등.",
  },
  반항: {
    meanings: ["옹졸한 저항", "일상에서의 거스름", "자기인식"],
    summary:
      "「반항」은 거창한 혁명보다, 「스펀지 만들기」와 다르지 않은 소소한·옹졸한 일상적 저항으로 그려진다. 비겁함과 용기의 사이에 선다.",
    note: "〈어느 날 고궁을 나오면서〉(1965).",
  },
  반역: {
    meanings: ["권력에 대한 거스름", "무의미해질 수 있는 저항", "자기 성찰"],
    summary:
      "「반역」은 상제·권력에 맞선 행위이지만, 그 의미가 「무의미」해질 수 있음을 시인 자신이 안다. 저항과 회의가 동시에 작동한다.",
    note: "〈거대한 뿌리〉 계열.",
  },
  기침: {
    meanings: ["시인의 각성 행위", "몸으로 하는 저항", "생명 확인"],
    summary:
      "「기침」은 병리학적 증상이 아니라, 「젊은 시인이여」 눈 위에서 「마음 놓고」 행해야 할 각성과 존재 확인의 제스처다.",
    note: "〈눈〉(1956).",
  },
  토끼: {
    meanings: ["훈련받는 운명", "생명과 두려움", "존재의 서사"],
    summary:
      "「토끼」는 달빛 아래 선 작은 생명의 이미지이자, 「뛰는 훈련」을 받는 운명—사회·존재의 강제—를 담은 상징이다.",
    note: "〈토끼〉(1949).",
  },
  아버지: {
    meanings: ["부재의 혈연", "볼 수 없는 권위", "기억의 대상"],
    summary:
      "「아버지」는 직접 보지 못하거나 사진·기억으로만 남은 거리의 인물로 자주 나타난다. 권위이면서 동시에 결핍이다.",
    note: "〈아버지의 사진〉, 〈이〉 등.",
  },
  나비: {
    meanings: ["아름다움과 죽음", "존재의 무상", "서정적 대상"],
    summary:
      "「나비」는 무덤·등잔·생활과 겹치며 아름다움과 소멸, 존재의 가벼움과 고통을 동시에 품는다.",
    note: "〈나비의 무덤〉 등.",
  },
  거미: {
    meanings: ["고립된 생명", "그물·관계의 은유", "서글픈 존재"],
    summary:
      "「거미」는 작은·단독의 생명체로 호명되며, 그물과 고립, 정서적 거리감의 이미지를 만든다.",
    note: "〈거미〉(1954).",
  },
  팽이: {
    meanings: ["돌고 있는 일상", "동심과 반복", "삶의 회전"],
    summary:
      "「팽이」는 끊임없이 도는 운동으로, 아이와 어른이 함께 사는 일상의 회전·놀이를 통해 삶의 리듬을 보여 준다.",
    note: "〈달나라의 장난〉(1953).",
  },
  비: {
    meanings: ["정화와 세례", "지속되는 시련", "자연 서정"],
    summary:
      "「비」는 「나를 씻어 내리는」 정화이면서, 「하늘을 원망하지 않겠다」는 수용과 결단의 언어를 낳는다. 자연 서정의 정점 중 하나다.",
    note: "〈비〉(1958).",
  },
  하늘: {
    meanings: ["원망과 수용의 대상", "초월·자연", "빈 공간"],
    summary:
      "「하늘」은 원망의 대상이 될 수도, 비와 함께 씻기는 세계의 배경이 될 수도 있다. 인간 너머의 질서이자 빈 공간이다.",
    note: "〈비〉 등.",
  },
  죽음: {
    meanings: ["생명의 이면", "각성의 계기", "소멸과 각성"],
    summary:
      "「죽음」은 단순한 종결이 아니라 「살아 있음」을 부각하는 대립항이다. 눈을 위해, 생명을 위해 호명된다.",
    note: "〈눈〉 등의 맥락.",
  },
  생명: {
    meanings: ["살아 있음의 힘", "바람·자연과 얽힘", "존재의 본질"],
    summary:
      "「생명」은 바람이 쫓고, 꽃잎이 지니며, 시인이 확인하고 싶은 살아 있는 힘이다. 정치·서정을 관통하는 중심 모티브다.",
    note: "여러 시기에 걸쳐 재등장한다.",
  },
  의자: {
    meanings: ["일상 사물", "도시의 곤경", "현대적 소외"],
    summary:
      "「의자」는 후기 시에서 「많아서 걸린다」는 식의 도시·물질 환경의 곤경을 담는 사물이다. 풀의 절제된 자연 이미지와 대비된다.",
    note: "〈의자가 많아서 걸린다〉(1968).",
  },
  불: {
    meanings: ["생활의 열", "소멸의 위협", "정념"],
    summary:
      "「불」은 생활·감정·소멸과 연결되는 강한 감각 이미지로, 중기 시에서 정서적 긴장을 높인다.",
    note: "1954–55년 전후.",
  },
  만용: {
    meanings: ["용기와 무모함", "맞서는 힘", "자기명령"],
    summary:
      "「만용」은 두려움을 버리고 세상과 맞서 싸우게 해 달라는 호소—용기이자 무모함—의 이름으로, 시인 스스로에게 힘을 요구한다.",
    note: "〈만용〉(1962).",
  },
  용기: {
    meanings: ["맞서기", "두려워하지 않음", "내면의 힘"],
    summary:
      "「용기」는 「두려움을 버리고」 세상과 맞설 수 있게 하는 내면의 힘이다. 만용과 한 쌍을 이룬다.",
    note: "〈만용〉.",
  },
  민주주의: {
    meanings: ["시대의 과제", "정치적 이상", "미완의 현실"],
    summary:
      "「민주주의」는 1960년대 역사·정치 지평에서 김수영이 마주한 시대적 어휘다. 이상과 현실의 간극을 드러낸다.",
    note: "1960년대 시.",
  },
  뿌리: {
    meanings: ["거대한 원천", "전통과 역사", "벗어남과 귀속"],
    summary:
      "「뿌리」는 거대한·유구한 원천으로서, 반역해도 남는 역사·전통의 무게를 가리킨다.",
    note: "〈거대한 뿌리〉.",
  },
};

const SUGGESTIONS = [
  "풀", "바람", "눈", "폭포", "꽃잎", "사랑", "사진", "자유", "혁명", "전통",
  "반항", "기침", "토끼", "아버지", "나비", "비", "하늘", "만용", "의자", "생명",
];

const THEME_HINTS = {
  "자연·공간": "자연·공간의 이미지로 세계와 시대를 감각화한다",
  "존재·철학": "존재·역사·정치에 대한 성찰과 맞닿아 있다",
  "감정·정서": "감정·정서의 밀도를 높이는 언어로 작동한다",
  "일상·사물": "일상 사물을 통해 현실을 구체화한다",
  "가족·인간관계": "인간관계·혈연·타자와의 거리를 드러낸다",
  "신체·감각": "몸과 감각의 경험을 통해 존재를 확인한다",
};

function esc(s) {
  return String(s)
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$\{/g, "\\${");
}

const corpusJson = JSON.stringify(corpus);
const curatedJson = JSON.stringify(CURATED);
const suggestionsJson = JSON.stringify(SUGGESTIONS);
const themeHintsJson = JSON.stringify(THEME_HINTS);

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>김수영 자연어 분석기 — 시어 해석</title>
  <style>
    :root {
      --bg: #0f1117;
      --panel: #1a1d27;
      --border: #2a2f3d;
      --text: #e5e7eb;
      --muted: #9ca3af;
      --accent: #60a5fa;
      --accent-dim: #2563eb;
      --ink: #f0e6d2;
      --paper: #12151d;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
    }
    .wrap { max-width: 820px; margin: 0 auto; padding: 28px 20px 56px; }
    .brand {
      font-size: 0.75rem; letter-spacing: 0.12em; text-transform: uppercase;
      color: var(--accent); margin-bottom: 8px;
    }
    h1 { font-size: 1.65rem; margin: 0 0 8px; font-weight: 700; }
    .lead { color: var(--muted); font-size: 0.9rem; line-height: 1.55; margin: 0 0 24px; }
    .nav { margin-bottom: 20px; font-size: 0.82rem; }
    .nav a { color: var(--accent); text-decoration: none; }
    .nav a:hover { text-decoration: underline; }
    .search-box {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 20px;
    }
    .search-row { display: flex; gap: 10px; }
    input#word {
      flex: 1;
      background: var(--paper);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-size: 1.1rem;
      padding: 12px 14px;
      outline: none;
    }
    input#word:focus { border-color: var(--accent-dim); }
    button#go {
      background: var(--accent-dim);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 0 22px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    button#go:hover { filter: brightness(1.1); }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .chip {
      background: var(--paper);
      border: 1px solid var(--border);
      color: var(--muted);
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.78rem;
      cursor: pointer;
    }
    .chip:hover, .chip.active { border-color: var(--accent); color: var(--accent); }
    .result { display: none; }
    .result.show { display: block; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
    }
    .card h2 { font-size: 1rem; margin: 0 0 12px; }
    .meanings { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .meaning-tag {
      background: #172033;
      border: 1px solid #1e3a5f;
      color: var(--accent);
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.88rem;
      font-weight: 600;
    }
    .summary {
      font-size: 1.02rem;
      line-height: 1.75;
      color: var(--ink);
      margin: 0 0 10px;
    }
    .note { font-size: 0.8rem; color: var(--muted); margin: 0; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .stat {
      background: var(--paper);
      border-radius: 8px;
      padding: 12px;
      text-align: center;
    }
    .stat .v { font-size: 1.25rem; font-weight: 700; color: var(--accent); }
    .stat .l { font-size: 0.72rem; color: var(--muted); margin-top: 4px; }
    .line-item {
      border-bottom: 1px solid var(--border);
      padding: 12px 0;
    }
    .line-item:last-child { border-bottom: none; }
    .line-quote {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.65;
      color: var(--text);
    }
    .line-quote mark {
      background: transparent;
      color: var(--accent);
      font-weight: 700;
    }
    .line-meta { font-size: 0.75rem; color: var(--muted); margin-top: 6px; }
    .empty {
      text-align: center;
      color: var(--muted);
      padding: 32px 12px;
      font-size: 0.9rem;
    }
    .hint { font-size: 0.78rem; color: var(--muted); margin-top: 10px; }
    @media (max-width: 560px) {
      .search-row { flex-direction: column; }
      button#go { padding: 12px; }
      .stats { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="nav"><a href="analysis-dashboard.html">← 분석 대시보드</a></div>
    <div class="brand">Kim Sooyoung · Natural Language Analyzer</div>
    <h1>김수영 자연어 분석기</h1>
    <p class="lead">
      김수영이 쓴 시어를 입력하면, 시인의 시에서 그 말이 어떤 의미로 읽히는지 해석해 드립니다.
      예: <strong style="color:var(--accent)">풀</strong>, <strong style="color:var(--accent)">바람</strong>, <strong style="color:var(--accent)">눈</strong>
    </p>

    <div class="search-box">
      <div class="search-row">
        <input id="word" type="text" placeholder="시어를 입력하세요 (예: 풀)" autocomplete="off" />
        <button id="go" type="button">해석하기</button>
      </div>
      <div class="chips" id="suggestions"></div>
      <p class="hint">코퍼스 ${corpus.meta.poemCount}편 (${corpus.meta.yearRange[0]}–${corpus.meta.yearRange[1]}) · 오프라인·정적 분석 (외부 API 없음)</p>
    </div>

    <div id="result" class="result"></div>
  </div>

  <script>
    const CORPUS = ${corpusJson};
    const CURATED = ${curatedJson};
    const SUGGESTIONS = ${suggestionsJson};
    const THEME_HINTS = ${themeHintsJson};

    const STOP = new Set(${JSON.stringify([...[
      "것","수","등","때","그","이","저","있다","없다","하다","되다","나","너","우리",
      "그리고","그러나","그래서","하는","있는","없는","같은","같이","이제","오늘","지금",
      "이미","아직","다시","정말","너무","모든","어느","몇","하나","더","또","만","도",
    ]])});

    const THEMES = ${JSON.stringify({
      "자연·공간": ["물","바람","눈","달","하늘","풀","꽃","밤","비","나무","폭포","꽃잎","푸른","붉은","계절","마당","뜰"],
      "신체·감각": ["몸","육체","얼굴","가슴","손","발","목","기침","소리","영혼","정신","발톱","머리"],
      "감정·정서": ["슬픔","고독","긍지","사랑","유혹","구슬픈","무서운","아름다운","고독","희망","분노","분개","옹졸","증오"],
      "존재·철학": ["생활","삶","죽음","생명","운명","시간","역사","전통","자유","혁명","반역","반항","만용","용기","살아","죽어"],
      "가족·인간관계": ["아버지","아내","사람","시인","미스터","숙부","동서","가족","순자"],
      "일상·사물": ["책","사진","팽이","테이블","의자","병풍","스펀지","거즈","신문","시계"],
    })};

    function escHtml(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function highlight(line, stem) {
      const re = new RegExp("(" + stem.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&") + "[가-힣]*)", "g");
      return escHtml(line).replace(re, "<mark>$1</mark>");
    }

    function stemMatch(text, stem) {
      if (!stem) return false;
      return text.includes(stem);
    }

    function tokenize(text) {
      const cleaned = text.replace(/[^가-힣\\s]/g, " ");
      const out = [];
      for (const w of cleaned.match(/[가-힣]{2,}/g) || []) {
        if (STOP.has(w)) continue;
        out.push(w);
      }
      return out;
    }

    function themeScores(words) {
      const scores = {};
      for (const [theme, kws] of Object.entries(THEMES)) {
        scores[theme] = 0;
        for (const w of words) {
          for (const kw of kws) {
            if (w.includes(kw) || kw.includes(w)) scores[theme]++;
          }
        }
      }
      return Object.entries(scores).sort((a, b) => b[1] - a[1]);
    }

    function analyze(raw) {
      const stem = String(raw || "").trim().replace(/\\s+/g, "");
      if (!stem) return null;

      const hits = [];
      for (const poem of CORPUS.poems) {
        const lines = poem.body.split("\\n");
        for (const line of lines) {
          const t = line.trim();
          if (!t) continue;
          if (!stemMatch(t, stem)) continue;
          // 플레이스홀더 패턴 스킵
          if (t.includes("바람이 부는 날이면") && t.length < 40 && stem === "바람") {
            // keep 풀 관련만 — 플레이스홀더는 이미 corpus에서 제외됨
          }
          hits.push({ line: t, title: poem.title, year: poem.year });
        }
      }

      // 과도한 동일 라인 중복 제거
      const seen = new Set();
      const uniqueHits = [];
      for (const h of hits) {
        const key = h.line + "|" + h.title;
        if (seen.has(key)) continue;
        seen.add(key);
        uniqueHits.push(h);
      }

      const coFreq = {};
      for (const h of uniqueHits) {
        for (const w of tokenize(h.line)) {
          if (w.includes(stem) || stem.includes(w)) continue;
          coFreq[w] = (coFreq[w] || 0) + 1;
        }
      }
      const coWords = Object.entries(coFreq).sort((a, b) => b[1] - a[1]).slice(0, 10);

      const poems = [...new Map(uniqueHits.map((h) => [h.title, h])).values()];
      const years = [...new Set(uniqueHits.map((h) => h.year).filter(Boolean))].sort((a, b) => a - b);
      const themes = themeScores(uniqueHits.flatMap((h) => tokenize(h.line)));

      const curated = CURATED[stem] || null;
      let meanings, summary, note;

      if (curated) {
        meanings = curated.meanings;
        summary = curated.summary;
        note = curated.note;
      } else if (uniqueHits.length === 0) {
        meanings = [];
        summary = null;
        note = null;
      } else {
        const topTheme = themes[0]?.[0];
        const topCo = coWords.slice(0, 4).map(([w]) => w);
        const sample = uniqueHits[0]?.line || "";
        meanings = [];
        if (topTheme) meanings.push(topTheme + " 중심 시어");
        if (topCo[0]) meanings.push("「" + topCo.slice(0, 3).join(" · ") + "」와 공존");
        if (years.length) meanings.push((years[0] === years[years.length - 1] ? years[0] : years[0] + "–" + years[years.length - 1]) + "년 맥락");

        const hint = THEME_HINTS[topTheme] || "시의 구체적 장면 속에서 의미를 획득한다";
        summary =
          "김수영의 시에서 「" + stem + "」은 " + hint + ". " +
          (poems.length ? "〈" + poems.slice(0, 3).map((p) => p.title).join("〉, 〈") + "〉" : "여러 시") +
          " 등에서 나타나며, 예를 들어 「" + sample + "」와 같은 쓰임이 보인다." +
          (topCo.length ? " 함께 자주 붙는 시어는 " + topCo.join(", ") + "이다." : "");
        note = "이 해석은 수록 시 " + CORPUS.meta.poemCount + "편의 출현 맥락을 통계·주제 분석한 결과입니다. (확정 시어 사전 미등재)";
      }

      return {
        stem,
        count: uniqueHits.length,
        poemCount: poems.length,
        years,
        meanings,
        summary,
        note,
        curated: !!curated,
        coWords,
        hits: uniqueHits.slice(0, 12),
        themes: themes.filter(([, s]) => s > 0).slice(0, 3),
      };
    }

    function render(data) {
      const el = document.getElementById("result");
      if (!data) {
        el.className = "result";
        el.innerHTML = "";
        return;
      }
      el.className = "result show";

      if (data.count === 0) {
        el.innerHTML = \`
          <div class="card">
            <div class="empty">「\${escHtml(data.stem)}」가 수록 시 코퍼스에서 발견되지 않았습니다.<br>
            예: 풀, 바람, 눈, 폭포, 꽃잎 등을 시도해 보세요.</div>
          </div>\`;
        return;
      }

      const yearLabel = data.years.length
        ? (data.years[0] === data.years[data.years.length - 1]
          ? data.years[0]
          : data.years[0] + "–" + data.years[data.years.length - 1])
        : "—";

      const meaningTags = (data.meanings || [])
        .map((m) => \`<span class="meaning-tag">\${escHtml(m)}</span>\`)
        .join("");

      const coHtml = (data.coWords || [])
        .map(([w, c]) => \`<span class="chip" style="cursor:default">\${escHtml(w)} (\${c})</span>\`)
        .join("");

      const linesHtml = data.hits.map((h) => \`
        <div class="line-item">
          <p class="line-quote">「\${highlight(h.line, data.stem)}」</p>
          <div class="line-meta">〈\${escHtml(h.title)}〉\${h.year ? " · " + h.year : ""}</div>
        </div>\`).join("");

      el.innerHTML = \`
        <div class="card">
          <h2>김수영에게 「\${escHtml(data.stem)}」이란</h2>
          <div class="meanings">\${meaningTags || '<span class="meaning-tag">맥락 의존 시어</span>'}</div>
          <p class="summary">\${escHtml(data.summary || "")}</p>
          \${data.note ? \`<p class="note">\${escHtml(data.note)}\${data.curated ? " · 주요 시어 사전" : ""}</p>\` : ""}
        </div>
        <div class="card">
          <h2>출현 요약</h2>
          <div class="stats">
            <div class="stat"><div class="v">\${data.count}</div><div class="l">출현 행</div></div>
            <div class="stat"><div class="v">\${data.poemCount}</div><div class="l">관련 시</div></div>
            <div class="stat"><div class="v">\${yearLabel}</div><div class="l">연도</div></div>
          </div>
          \${coHtml ? \`<h2 style="margin-top:18px">함께 나타나는 시어</h2><div class="chips">\${coHtml}</div>\` : ""}
        </div>
        <div class="card">
          <h2>시에서의 쓰임 (최대 12행)</h2>
          \${linesHtml}
        </div>\`;
    }

    function run(word) {
      const input = document.getElementById("word");
      if (word != null) input.value = word;
      const data = analyze(input.value);
      render(data);
      document.querySelectorAll("#suggestions .chip").forEach((c) => {
        c.classList.toggle("active", c.textContent === input.value.trim());
      });
    }

    document.getElementById("go").addEventListener("click", () => run());
    document.getElementById("word").addEventListener("keydown", (e) => {
      if (e.key === "Enter") run();
    });

    const sug = document.getElementById("suggestions");
    SUGGESTIONS.forEach((w) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = w;
      b.addEventListener("click", () => run(w));
      sug.appendChild(b);
    });

    // URL ?q=풀
    const params = new URLSearchParams(location.search);
    if (params.get("q")) run(params.get("q"));
  </script>
</body>
</html>`;

writeFileSync(join(root, "word-analyzer.html"), html, "utf8");
console.log("Wrote word-analyzer.html");
