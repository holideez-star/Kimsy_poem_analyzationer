import {
  BarChart,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Grid,
  H1,
  H3,
  LineChart,
  PieChart,
  Row,
  Stack,
  Stat,
  Table,
  Text,
  UsageBar,
  useHostTheme,
} from "cursor/canvas";

const META = {
  poet: "김수영",
  source: "Part1–4.pdf + Kim_Sooyoung_51_Poems_FullText.pdf",
  poemCount: 49,
  rawParsed: 79,
  deduped: 30,
  yearRange: [1945, 1968] as const,
  totalTokens: 2865,
  uniqueWords: 2096,
};

const WORD_FREQ = [
  { word: "나를", count: 11 },
  { word: "너는", count: 10 },
  { word: "바람이", count: 10 },
  { word: "없이", count: 10 },
  { word: "사진", count: 10 },
  { word: "한다", count: 9 },
  { word: "않고", count: 9 },
  { word: "서서", count: 8 },
  { word: "살아", count: 8 },
  { word: "때문에", count: 8 },
  { word: "푸른", count: 7 },
  { word: "나에게", count: 7 },
  { word: "눈", count: 7 },
  { word: "속에서", count: 7 },
  { word: "않는", count: 7 },
  { word: "팽이", count: 7 },
  { word: "생활", count: 7 },
  { word: "떨어진다", count: 6 },
  { word: "기침", count: 6 },
  { word: "눕는다", count: 6 },
  { word: "불", count: 5 },
  { word: "소리", count: 5 },
  { word: "어둠", count: 5 },
  { word: "곧은", count: 5 },
  { word: "떨어지는", count: 5 },
  { word: "내리는", count: 5 },
  { word: "온다", count: 5 },
  { word: "작은", count: 5 },
  { word: "못한다", count: 5 },
  { word: "사랑", count: 4 },
  { word: "바람", count: 4 },
  { word: "혁명", count: 4 },
  { word: "자유", count: 4 },
  { word: "반역", count: 4 },
  { word: "고독", count: 3 },
  { word: "폭포", count: 3 },
  { word: "꽃잎", count: 3 },
  { word: "전통", count: 3 },
  { word: "희망", count: 3 },
  { word: "마음", count: 3 },
];

const THEMES = [
  {
    theme: "자연·공간",
    total: 44,
    words: ["푸른", "붉은", "여름", "버드나무", "물소리", "바람", "하늘", "비", "봄밤", "폭포", "꽃잎", "모란", "절벽", "달", "눈", "풀"],
    desc: "자연 풍경, 계절, 동식물·기상 이미지",
  },
  {
    theme: "존재·철학",
    total: 32,
    words: ["살아", "살기", "시간", "혁명", "자유", "반역", "반항", "전통", "법", "현실", "만용", "용기", "민주주의", "생활", "투쟁"],
    desc: "삶·죽음, 역사·정치, 존재론적 성찰",
  },
  {
    theme: "감정·정서",
    total: 24,
    words: ["아름다운", "긍지", "오욕", "구슬픈", "사랑", "고독", "희망", "분노", "분개", "쓸쓸", "외로움", "우울", "아픔"],
    desc: "슬픔·긍지·사랑·고독 등 정서 표현",
  },
  {
    theme: "일상·사물",
    total: 19,
    words: ["테이블", "팽이", "사진", "병풍", "벽지", "버스", "거미", "스펀지", "의자", "피아노", "밑씻개"],
    desc: "일상 사물, 도시·가정 물건",
  },
  {
    theme: "신체·감각",
    total: 13,
    words: ["소리", "머리", "가슴", "얼굴", "육체", "입", "기침", "향기", "발톱", "눈동자"],
    desc: "신체 부위, 감각·지각 경험",
  },
  {
    theme: "가족·인간관계",
    total: 11,
    words: ["미스터", "아버지", "아내", "숙부", "동서", "가족", "순자", "백부", "시인", "사람"],
    desc: "가족, 인간 관계, 사회적 타자",
  },
];

const PERIODS = [
  { label: "1944–45", poems: 3, dominant: "자연·공간", scores: { "자연·공간": 3, "감정·정서": 1, "일상·사물": 1, "존재·철학": 0, "가족·인간관계": 0, "신체·감각": 0 }, keywords: ["사물", "울더라", "꽃", "바람"] },
  { label: "1946–47", poems: 3, dominant: "자연·공간", scores: { "자연·공간": 1, "신체·감각": 1, "감정·정서": 0, "존재·철학": 0, "가족·인간관계": 0, "일상·사물": 0 }, keywords: ["가까이", "멀리", "서적", "아버지"] },
  { label: "1948–49", poems: 4, dominant: "존재·철학", scores: { "자연·공간": 6, "감정·정서": 6, "존재·철학": 10, "가족·인간관계": 3, "일상·사물": 3, "신체·감각": 3 }, keywords: ["서서", "토끼", "아버지", "시간"] },
  { label: "1952–53", poems: 1, dominant: "일상·사물", scores: { "자연·공간": 0, "감정·정서": 0, "일상·사물": 4, "존재·철학": 0, "가족·인간관계": 1, "신체·감각": 0 }, keywords: ["팽이", "돈다", "달나라"] },
  { label: "1954–55", poems: 5, dominant: "감정·정서", scores: { "자연·공간": 7, "감정·정서": 13, "존재·철학": 8, "일상·사물": 1, "가족·인간관계": 0, "신체·감각": 2 }, keywords: ["불", "생활", "나비", "거미", "긍지"] },
  { label: "1956–57", poems: 4, dominant: "존재·철학", scores: { "자연·공간": 4, "존재·철학": 5, "감정·정서": 1, "일상·사물": 1, "가족·인간관계": 0, "신체·감각": 0 }, keywords: ["기침", "눈", "살아", "폭포", "병풍"] },
  { label: "1958–59", poems: 8, dominant: "자연·공간", scores: { "자연·공간": 19, "신체·감각": 4, "가족·인간관계": 4, "존재·철학": 1, "감정·정서": 0, "일상·사물": 1 }, keywords: ["비", "봄밤", "푸른", "미스터", "사랑"] },
  { label: "1960–61", poems: 12, dominant: "존재·철학", scores: { "자연·공간": 3, "존재·철학": 7, "신체·감각": 3, "감정·정서": 2, "일상·사물": 1, "가족·인간관계": 1 }, keywords: ["사진", "혁명", "자유", "전통", "기도"] },
  { label: "1962–63", poems: 1, dominant: "존재·철학", scores: { "자연·공간": 0, "존재·철학": 0, "감정·정서": 0, "일상·사물": 0, "가족·인간관계": 0, "신체·감각": 0 }, keywords: ["만용", "용기", "지배하라"] },
  { label: "1964–65", poems: 2, dominant: "가족·인간관계", scores: { "자연·공간": 0, "가족·인간관계": 2, "일상·사물": 2, "존재·철학": 0, "감정·정서": 0, "신체·감각": 0 }, keywords: ["반역", "옹졸", "분개", "숙부"] },
  { label: "1966–67", poems: 4, dominant: "자연·공간", scores: { "자연·공간": 1, "감정·정서": 1, "존재·철학": 1, "가족·인간관계": 0, "일상·사물": 0, "신체·감각": 0 }, keywords: ["꽃잎", "사랑", "바람", "순자"] },
  { label: "1968–69", poems: 2, dominant: "일상·사물", scores: { "일상·사물": 5, "자연·공간": 0, "감정·정서": 0, "존재·철학": 0, "가족·인간관계": 0, "신체·감각": 0 }, keywords: ["눕는다", "풀", "의자", "바람"] },
];

const THEME_KEYS = ["자연·공간", "존재·철학", "감정·정서", "일상·사물", "가족·인간관계", "신체·감각"] as const;

function WordCloud() {
  const theme = useHostTheme();
  const max = Math.max(...WORD_FREQ.map((w) => w.count));
  const positions = [
    [0, 0], [-72, -28], [68, -32], [-58, 36], [78, 28], [-30, -58], [42, 52],
    [-88, 8], [95, -8], [-18, 68], [55, -62], [-48, -68], [22, -18], [-105, -48],
    [112, 42], [-12, 42], [38, 12], [-65, 58], [88, -48], [0, -42],
    [-38, 22], [72, 62], [-95, 38], [48, -42], [-22, -88], [105, 18],
    [-78, -72], [18, 88], [-55, -12], [62, -18], [-42, 78], [92, 72],
    [-112, -18], [32, -72], [-82, 52], [58, 38], [-28, -38], [78, -72],
    [-48, 88], [12, -62], [-68, -42], [98, 52],
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: 320, overflow: "hidden" }}>
      <svg width="100%" height="320" viewBox="-140 -100 280 200">
        {WORD_FREQ.map((item, i) => {
          const size = 11 + (item.count / max) * 28;
          const [x, y] = positions[i % positions.length];
          const opacity = 0.55 + (item.count / max) * 0.45;
          return (
            <text
              key={item.word}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{
                fontSize: size,
                fill: item.count >= 7 ? theme.accent.primary : theme.text.secondary,
                opacity,
                fontWeight: item.count >= 7 ? 600 : 400,
              }}
            >
              {item.word}
            </text>
          );
        })}
      </svg>
      <Text tone="secondary" size="small" style={{ textAlign: "center", display: "block" }}>
        글자 크기 = 출현 빈도 (클수록 자주 등장) · 조사·대명사 제외
      </Text>
    </div>
  );
}

function ThemeCluster({ t }: { t: (typeof THEMES)[0] }) {
  const theme = useHostTheme();
  return (
    <div style={{ padding: "10px 0", borderBottom: `1px solid ${theme.stroke.tertiary}` }}>
      <Row style={{ justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <H3 style={{ margin: 0 }}>{t.theme}</H3>
        <Text tone="secondary" size="small">{t.total}회</Text>
      </Row>
      <Text tone="secondary" size="small" style={{ marginBottom: 8 }}>{t.desc}</Text>
      <Row style={{ flexWrap: "wrap", gap: 6 }}>
        {t.words.map((w) => (
          <span
            key={w}
            style={{
              padding: "3px 8px",
              borderRadius: 4,
              fontSize: 12,
              background: theme.fill.tertiary,
              color: theme.text.secondary,
              border: `1px solid ${theme.stroke.tertiary}`,
            }}
          >
            {w}
          </span>
        ))}
      </Row>
    </div>
  );
}

export default function KimSooyoungAnalysis() {
  const periodCategories = PERIODS.map((p) => p.label);
  const themeSeries = THEME_KEYS.map((key) => ({
    name: key,
    data: PERIODS.map((p) => p.scores[key] ?? 0),
  }));

  return (
    <Stack style={{ padding: 16, gap: 20, maxWidth: 960 }}>
      <div>
        <H1>김수영 시 텍스트 분석</H1>
        <Text tone="secondary" size="small">
          출처: {META.source} · {META.poemCount}편 (원본 {META.rawParsed}편, 중복 제거 {META.deduped}편) · {META.yearRange[0]}–{META.yearRange[1]}년 · 고유 어휘 {META.uniqueWords.toLocaleString()}개
        </Text>
      </div>

      <Grid columns={4} style={{ gap: 12 }}>
        <Stat label="분석 시 수" value={String(META.poemCount)} />
        <Stat label="총 어휘 토큰" value={META.totalTokens.toLocaleString()} />
        <Stat label="고유 단어" value={META.uniqueWords.toLocaleString()} />
        <Stat label="분석 기간" value={`${META.yearRange[0]}–${META.yearRange[1]}`} />
      </Grid>

      <Card>
        <CardHeader>단어 빈도 워드클라우드</CardHeader>
        <CardBody>
          <WordCloud />
        </CardBody>
      </Card>

      <Grid columns={2} style={{ gap: 16 }}>
        <Card>
          <CardHeader>상위 빈출 단어 (Top 15)</CardHeader>
          <CardBody>
            <BarChart
              categories={WORD_FREQ.slice(0, 15).map((w) => w.word)}
              series={[{ name: "출현 횟수", data: WORD_FREQ.slice(0, 15).map((w) => w.count) }]}
              horizontal
              height={360}
            />
            <Text tone="secondary" size="small" style={{ marginTop: 8 }}>
              Y축: 단어 · X축: 출현 횟수(회) · 조사·대명사 제외 후 집계
            </Text>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>주제별 단어 군집 분포</CardHeader>
          <CardBody>
            <PieChart
              size={200}
              donut
              data={THEMES.map((t) => ({ label: t.theme, value: t.total }))}
            />
            <UsageBar
              total={THEMES.reduce((s, t) => s + t.total, 0)}
              topLeftLabel="주제별 어휘 출현 합계"
              segments={THEMES.map((t, i) => ({
                id: t.theme,
                value: t.total,
                color: (["blue", "purple", "green", "orange", "pink", "yellow"] as const)[i],
              }))}
              style={{ marginTop: 16 }}
            />
            <Text tone="secondary" size="small" style={{ marginTop: 8 }}>
              의미·성격이 유사한 단어를 6개 주제 군집으로 분류
            </Text>
          </CardBody>
        </Card>
      </Grid>

      <Card>
        <CardHeader>유사 성격 단어 군집 (의미 주제별)</CardHeader>
        <CardBody>
          {THEMES.map((t) => (
            <ThemeCluster key={t.theme} t={t} />
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>2년 주기 시대별 경향 분석</CardHeader>
        <CardBody>
          <LineChart
            categories={periodCategories}
            series={themeSeries}
            height={280}
            fill
          />
          <Text tone="secondary" size="small" style={{ marginTop: 8, marginBottom: 16 }}>
            X축: 2년 단위 기간 · Y축: 주제별 어휘 출현 합계(회) · 각 시의 창작 연도 기준
          </Text>

          <Table
            headers={["기간", "시 수", "주요 경향", "핵심 어휘", "경향 해석"]}
            columnAlign={["left", "right", "left", "left", "left"]}
            rows={PERIODS.map((p) => [
              p.label,
              String(p.poems),
              p.dominant,
              p.keywords.join(", "),
              periodInsight(p.label),
            ])}
          />
        </CardBody>
      </Card>

      <Callout tone="info" title="분석 요약">
        <Stack style={{ gap: 6 }}>
          <Text size="small">
            데이터: 기존 28편 + 추가 51편 → 중복 제거 후 49편 분석 (동일 본문 무제 시 29편, 「눈」1956 중복 1편 제외).
          </Text>
          <Text size="small">
            초기(1944–49): 전통·자연과 아버지·존재 성찰. 「토끼」「아버지의 사진」에서 생명·가족 서사가 두드러짐.
          </Text>
          <Text size="small">
            중기(1952–59): 팽이·나비·거미 등 사물·동물 시, 「비」「봄밤」으로 자연 서정 확대. 「폭포」(1957)에서 반복·낙하 리듬.
          </Text>
          <Text size="small">
            후기(1960–67): 1960년 집중(12편)—혁명·자유·전통·기도. 1964–65 「고궁」「거대한 뿌리」에서 옹졸한 반역·자기비판. 1967 「꽃잎」연작으로 서정 회귀.
          </Text>
          <Text size="small">
            1968: 「풀」「의자」— 극도로 절제된 언어. 상위 빈출어: 바람이, 사진, 살아, 푸른, 떨어진다.
          </Text>
        </Stack>
      </Callout>
    </Stack>
  );
}

function periodInsight(label: string): string {
  const map: Record<string, string> = {
    "1944–45": "전통·자연 상징, 사물 철학",
    "1946–47": "서적·거리·아버지, 지적 고독",
    "1948–49": "존재·가족·토끼 서사 정점",
    "1952–53": "일상 놀이·동심 회귀",
    "1954–55": "감정·생활·나비·거미",
    "1956–57": "눈·폭포·병풍, 반복 실험",
    "1958–59": "비·봄밤·자연 서정 절정",
    "1960–61": "혁명·자유·전통·정치 시 폭발",
    "1962–63": "만용·용기, 저항 의지",
    "1964–65": "옹졸한 반역·자기비판",
    "1966–67": "꽃잎 연작·사랑의 변주",
    "1968–69": "풀·의자, 극도의 절제",
  };
  return map[label] ?? "";
}
