/**
 * Claude API를 사용한 웹소설 캐릭터 설정 데이터 생성 스크립트 (1회성)
 *
 * 사용법:
 *   npm run generate            # 전체 카테고리 생성 (판타지 데이터)
 *   npm run generate -- gender  # 특정 카테고리만 생성
 *   npm run generate:tags       # 기존 항목에 genre 태그 추가
 *   npm run generate:fill       # 현대물/학원물/회귀물 전용 항목 생성
 *
 * .env 파일에 ANTHROPIC_API_KEY 필요
 * 결과: src/data/json/{category}.json 에 직접 저장 → 앱에 바로 반영
 */

import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs/promises';
import path from 'node:path';

const KEY = process.env.ANTHROPIC_API_KEY;
if (!KEY) {
  console.error('❌ ANTHROPIC_API_KEY 환경변수를 설정해주세요. (.env 파일 확인)');
  process.exit(1);
}

const client = new Anthropic({ apiKey: KEY });

type Genre = 'fantasy' | 'modern' | 'school' | 'regression';

interface AttributeItem {
  id: string;
  value: string;
  description?: string;
  genre?: Genre[];
}

// ─────────────────────────────────────────
// 1) 기존 판타지 데이터 생성 (npm run generate)
// ─────────────────────────────────────────
const CATEGORIES: Record<string, { prompt: string; count: number }> = {
  gender: {
    count: 25,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "성별/정체성" 속성 25개를 생성해주세요.

조건:
- 단순 남/여가 아니라 정체성과 역할이 담긴 표현 (예: "남장한 여전사", "쌍둥이인 척 살아가는 왕자")
- 웹소설 클리셰, 판타지 설정 적극 활용
- value는 20자 이내의 함축적 표현, description은 선택적 부연설명

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"gender_001","value":"...","description":"..."},{"id":"gender_002","value":"..."},...]`,
  },

  appearance: {
    count: 60,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "외모" 속성 60개를 생성해주세요.

조건:
- 머리카락 색/스타일, 눈동자 색, 피부, 특징적 외형, 상처/문신/낙인 등 다양하게
- "흑발 흑안", "은발에 붉은 눈", "눈가의 흉터" 같은 구체적이고 시각적인 표현
- 웹소설/판타지 특유의 신비롭거나 인상적인 외모 위주
- value는 20자 이내, description은 특히 인상적인 항목에만 선택적으로

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"appearance_001","value":"...","description":"..."},{"id":"appearance_002","value":"..."},...]`,
  },

  personality: {
    count: 80,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "성격" 속성 80개를 생성해주세요.

조건:
- 단어 하나가 아닌 성격의 복잡성이 담긴 표현 (예: "냉정하지만 약자에게만 따뜻한", "광기와 천재 사이")
- 웹소설 남주/여주/빌런 등 다양한 캐릭터 아키타입 커버
- 모순되거나 이중적인 성격 표현 환영
- value는 25자 이내, description은 특히 드라마틱한 항목에만 선택적으로

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"personality_001","value":"...","description":"..."},{"id":"personality_002","value":"..."},...]`,
  },

  rank: {
    count: 60,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "직위/신분" 속성 60개를 생성해주세요.

조건:
- 단순 "왕자"가 아닌 상황이 담긴 표현 (예: "추방된 황태자", "몰락한 귀족가의 후계자")
- 제국/왕국/마법사/기사/암살자/신관/상인/용병 등 판타지 직군 다양하게
- 출신 배경, 현재 상황, 숨겨진 신분 등 조합 가능
- value는 25자 이내, description은 선택적으로

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"rank_001","value":"...","description":"..."},{"id":"rank_002","value":"..."},...]`,
  },

  secret: {
    count: 60,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "숨겨진 비밀" 속성 60개를 생성해주세요.

조건:
- 과거의 죄, 저주, 혈통, 운명, 봉인된 힘, 숨겨진 정체 등
- "전생의 기억을 가지고 있다", "악마와 계약을 맺었다" 같은 구체적 상황 표현
- 웹소설 특유의 드라마틱하고 반전 있는 설정
- value는 30자 이내, description은 특히 드라마틱한 항목에 선택적으로

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"secret_001","value":"...","description":"..."},{"id":"secret_002","value":"..."},...]`,
  },

  ability: {
    count: 60,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "능력/특기" 속성 60개를 생성해주세요.

조건:
- 단순 "강하다"가 아닌 능력의 특징이 담긴 표현 (예: "검을 잡으면 기억을 잃는다", "죽은 자의 목소리가 들린다")
- 마법, 검술, 신체 능력, 정신력, 특수 감각, 저주받은 능력, 각성한 힘 등 다양하게
- 부작용이 있거나, 봉인된 상태이거나, 감정과 연동되는 등 웹소설 특유의 설정
- value는 25자 이내, description은 독특한 항목에만 선택적으로

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"ability_001","value":"...","description":"..."},{"id":"ability_002","value":"..."},...]`,
  },

  goal: {
    count: 50,
    prompt: `웹소설/웹툰 한국 로맨스 판타지 장르의 캐릭터 "목표/욕망" 속성 50개를 생성해주세요.

조건:
- 단순 "복수"가 아닌 상황이 담긴 표현 (예: "자신을 버린 황제를 무릎 꿇리는 것", "죽기 전에 단 한 번만 웃고 싶다")
- 복수, 생존, 사랑, 자유, 속죄, 권력, 진실 규명, 보호 등 다양한 동기
- 웹소설 특유의 드라마틱하고 감정적인 표현, 절박함이 느껴지는 것
- value는 30자 이내, description은 특히 감동적인 항목에만 선택적으로

JSON 배열만 출력 (다른 텍스트 없이):
[{"id":"goal_001","value":"...","description":"..."},{"id":"goal_002","value":"..."},...]`,
  },
};

// ─────────────────────────────────────────
// 2) 장르 태그 추가용 프롬프트 (npm run generate:tags)
// ─────────────────────────────────────────
function buildTagPrompt(category: string, items: AttributeItem[]): string {
  return `다음은 한국 웹소설/웹툰 캐릭터 "${category}" 속성 목록입니다.
각 항목에 어떤 장르에서 사용 가능한지 "genre" 배열 필드를 추가해주세요.

장르 목록:
- "fantasy"    : 이세계/중세 판타지 (마법, 검, 귀족, 황제)
- "modern"     : 현대 배경 (현실 한국/도시 배경)
- "school"     : 학원물 (고등학교/대학교 배경)
- "regression" : 회귀/빙의물 (전생, 시간역행, 기억 회귀)

기준:
- 판타지 전용 항목 (마법, 귀족, 황제 등): ["fantasy"] 또는 ["fantasy","regression"]
- 성격/외모처럼 배경 무관한 범용 항목: ["fantasy","modern","school","regression"]
- 회귀물은 판타지 세계관이 배경이므로 판타지 항목 대부분 포함 가능
- 현대 배경에서도 자연스러운 항목: modern/school 포함

입력 JSON:
${JSON.stringify(items, null, 2)}

genre 필드를 추가한 완전한 JSON 배열만 출력 (설명 없이):
[{"id":"...","value":"...","genre":[...]},...]`;
}

// ─────────────────────────────────────────
// 3) 장르별 신규 항목 생성 (npm run generate:fill)
// ─────────────────────────────────────────
const FILL_CATEGORIES: Record<string, { prompt: string; count: number; targetFile: string }> = {
  rank_modern: {
    count: 20,
    targetFile: 'rank',
    prompt: `한국 웹소설/웹툰 현대물 장르의 캐릭터 "직업/신분" 속성 20개를 생성해주세요.

조건:
- 현대 한국 배경 (재벌, 연예계, 직장, 의료계, 법조계, 스포츠 등)
- 단순 직업명이 아닌 상황이 담긴 표현 (예: "재벌가의 숨겨진 서자", "데뷔 직전 아이돌 연습생")
- 현대물 특유의 계층/신분 갈등 설정
- value는 25자 이내, id는 rank_m001부터

JSON 배열만 출력:
[{"id":"rank_m001","value":"...","genre":["modern"]},...]`,
  },

  rank_school: {
    count: 20,
    targetFile: 'rank',
    prompt: `한국 웹소설/웹툰 학원물 장르의 캐릭터 "학교 내 신분/역할" 속성 20개를 생성해주세요.

조건:
- 고등학교/대학교 배경 (학생회, 동아리, 운동부, 학교 서열 등)
- 단순 "반장"이 아닌 상황이 담긴 표현 (예: "전학 온 첫날부터 소문난 전설", "학교 제일의 문제아 전학생")
- 학원물 클리셰 적극 활용 (전국 1등, 운동 천재, 따돌림 당하는 아이 등)
- value는 25자 이내, id는 rank_s001부터

JSON 배열만 출력:
[{"id":"rank_s001","value":"...","genre":["school"]},...]`,
  },

  rank_regression: {
    count: 15,
    targetFile: 'rank',
    prompt: `한국 웹소설/웹툰 회귀물 장르의 캐릭터 "직위/신분" 속성 15개를 생성해주세요.

조건:
- 회귀/전생 후의 특수한 신분 상황 (예: "전생에서 황제를 죽인 반역자", "2회차 인생을 사는 평민 출신 영웅")
- 전생의 기억을 가진 채 새로운 신분으로 살아가는 상황
- 기존 판타지 신분이지만 회귀물 특유의 아이러니가 담긴 설정
- value는 25자 이내, id는 rank_r001부터

JSON 배열만 출력:
[{"id":"rank_r001","value":"...","genre":["regression","fantasy"]},...]`,
  },

  secret_modern: {
    count: 20,
    targetFile: 'secret',
    prompt: `한국 웹소설/웹툰 현대물 장르의 캐릭터 "숨겨진 비밀" 속성 20개를 생성해주세요.

조건:
- 현대 배경의 비밀 (숨겨진 출생, 재벌가 관계, 과거 사건, 숨겨진 정체 등)
- "재벌 오너의 혼외자다", "연쇄살인마의 자녀다" 같은 현대적 드라마 설정
- 현대물 특유의 반전과 갈등 요소
- value는 30자 이내, id는 secret_m001부터

JSON 배열만 출력:
[{"id":"secret_m001","value":"...","genre":["modern"]},...]`,
  },

  secret_school: {
    count: 20,
    targetFile: 'secret',
    prompt: `한국 웹소설/웹툰 학원물 장르의 캐릭터 "숨겨진 비밀" 속성 20개를 생성해주세요.

조건:
- 학교 배경의 비밀 (아이돌 연습생, 재벌집 자녀, 과거 따돌림, 숨겨진 능력 등)
- "평범한 척하지만 전국구 유명 BJ다", "부잣집 자녀지만 장학금 받는 것처럼 위장한다"
- 학원물 특유의 학교생활 관련 비밀
- value는 30자 이내, id는 secret_s001부터

JSON 배열만 출력:
[{"id":"secret_s001","value":"...","genre":["school"]},...]`,
  },

  secret_regression: {
    count: 15,
    targetFile: 'secret',
    prompt: `한국 웹소설/웹툰 회귀물 장르의 캐릭터 "숨겨진 비밀" 속성 15개를 생성해주세요.

조건:
- 회귀/전생 관련 비밀 (예: "죽음을 수십 번 반복하고 있다는 것을 알고 있다", "미래의 파멸을 막기 위해 회귀했다")
- 과거 생의 기억, 미래 예지, 시간 루프 등 회귀물 특유의 설정
- 혼자만 알고 있는 무거운 비밀
- value는 30자 이내, id는 secret_r001부터

JSON 배열만 출력:
[{"id":"secret_r001","value":"...","genre":["regression","fantasy"]},...]`,
  },

  ability_modern: {
    count: 20,
    targetFile: 'ability',
    prompt: `한국 웹소설/웹툰 현대물 장르의 캐릭터 "능력/특기" 속성 20개를 생성해주세요.

조건:
- 현대 배경에 어울리는 능력 (뛰어난 기술, 신체능력, 특수한 직업 능력 등)
- 단순 "똑똑하다"가 아닌 특징적 표현 (예: "한 번 본 얼굴은 절대 잊지 않는다", "거짓말을 100% 감지한다")
- 현대물에서 강점이 되는 현실적이거나 초자연적인 능력 혼합
- value는 25자 이내, id는 ability_m001부터

JSON 배열만 출력:
[{"id":"ability_m001","value":"...","genre":["modern"]},...]`,
  },

  ability_school: {
    count: 20,
    targetFile: 'ability',
    prompt: `한국 웹소설/웹툰 학원물 장르의 캐릭터 "능력/특기" 속성 20개를 생성해주세요.

조건:
- 학교 배경에 어울리는 능력/특기 (공부, 운동, 예술, 대인관계 등)
- 단순 "공부 잘한다"가 아닌 특징적 표현 (예: "단 한 번도 1등을 놓친 적 없다", "어떤 운동이든 3일이면 마스터한다")
- 학원물에서 캐릭터성이 드러나는 특기
- value는 25자 이내, id는 ability_s001부터

JSON 배열만 출력:
[{"id":"ability_s001","value":"...","genre":["school"]},...]`,
  },

  ability_regression: {
    count: 15,
    targetFile: 'ability',
    prompt: `한국 웹소설/웹툰 회귀물 장르의 캐릭터 "능력/특기" 속성 15개를 생성해주세요.

조건:
- 회귀 후 얻거나 강화된 능력 (예: "전생의 경험으로 모든 위기를 예측한다", "이미 죽어봤기에 공포를 느끼지 못한다")
- 시간 역행, 전생 기억 활용, 미래 예지 등 회귀물 특유의 능력
- 회귀 횟수에 따라 쌓인 경험/능력
- value는 25자 이내, id는 ability_r001부터

JSON 배열만 출력:
[{"id":"ability_r001","value":"...","genre":["regression","fantasy"]},...]`,
  },
};

// ─────────────────────────────────────────
// 공통 API 호출 함수
// ─────────────────────────────────────────
async function callClaude(prompt: string): Promise<string> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8000,
    messages: [{ role: 'user', content: prompt }],
  });
  return message.content[0].type === 'text' ? message.content[0].text : '';
}

function extractJson(raw: string): AttributeItem[] {
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error(`JSON 파싱 실패. 응답:\n${raw.slice(0, 300)}`);
  return JSON.parse(jsonMatch[0]) as AttributeItem[];
}

// ─────────────────────────────────────────
// Command: generate (기존 판타지 데이터 생성)
// ─────────────────────────────────────────
async function generateCategory(category: string): Promise<AttributeItem[]> {
  const config = CATEGORIES[category];
  process.stdout.write(`  📡 Claude API 호출 중...`);
  const raw = await callClaude(config.prompt);
  const items = extractJson(raw);
  console.log(` ${items.length}개 생성됨`);
  return items;
}

async function runGenerate(targets: string[]) {
  const outDir = path.join(process.cwd(), 'src', 'data', 'json');
  await fs.mkdir(outDir, { recursive: true });

  for (const category of targets) {
    if (!CATEGORIES[category]) {
      console.error(`❌ 알 수 없는 카테고리: ${category} (사용 가능: ${Object.keys(CATEGORIES).join(', ')})`);
      continue;
    }
    process.stdout.write(`\n📚 [${category}] 생성 시작 (목표: ${CATEGORIES[category].count}개)`);
    try {
      const items = await generateCategory(category);
      const outFile = path.join(outDir, `${category}.json`);
      await fs.writeFile(outFile, JSON.stringify(items, null, 2), 'utf-8');
      console.log(`  ✅ → src/data/json/${category}.json 저장 완료`);
    } catch (err) {
      console.error(`\n  ❌ 오류:`, err);
    }
  }
  console.log('\n🎉 완료! npm run dev 로 확인하세요.\n');
}

// ─────────────────────────────────────────
// Command: generate:tags (기존 항목에 genre 태그 추가)
// ─────────────────────────────────────────
async function runTagExisting() {
  const outDir = path.join(process.cwd(), 'src', 'data', 'json');
  const categories = Object.keys(CATEGORIES);

  for (const category of categories) {
    const filePath = path.join(outDir, `${category}.json`);
    process.stdout.write(`\n🏷️  [${category}] 태깅 시작...`);
    try {
      const raw = await fs.readFile(filePath, 'utf-8');
      const items = JSON.parse(raw) as AttributeItem[];
      process.stdout.write(` (${items.length}개) 📡 Claude API 호출 중...`);

      const prompt = buildTagPrompt(category, items);
      const response = await callClaude(prompt);
      const tagged = extractJson(response);

      // genre 없는 항목 fallback: 판타지 전용으로 처리
      const result = tagged.map(item => ({
        ...item,
        genre: item.genre ?? (['fantasy'] as Genre[]),
      }));

      await fs.writeFile(filePath, JSON.stringify(result, null, 2), 'utf-8');
      console.log(` ✅ 저장 완료`);
    } catch (err) {
      console.error(`\n  ❌ 오류:`, err);
    }
  }
  console.log('\n🎉 태깅 완료!\n');
}

// ─────────────────────────────────────────
// Command: generate:fill (장르별 신규 항목 append)
// ─────────────────────────────────────────
async function runFill(targets: string[]) {
  const outDir = path.join(process.cwd(), 'src', 'data', 'json');

  for (const fillKey of targets) {
    if (!FILL_CATEGORIES[fillKey]) {
      console.error(`❌ 알 수 없는 fill 키: ${fillKey}`);
      continue;
    }
    const config = FILL_CATEGORIES[fillKey];

    process.stdout.write(`\n📚 [${fillKey}] 생성 시작 (목표: ${config.count}개)`);
    try {
      process.stdout.write(`  📡 Claude API 호출 중...`);
      const raw = await callClaude(config.prompt);
      const newItems = extractJson(raw);
      console.log(` ${newItems.length}개 생성됨`);

      // 기존 파일에 append
      const filePath = path.join(outDir, `${config.targetFile}.json`);
      const existingRaw = await fs.readFile(filePath, 'utf-8');
      const existing = JSON.parse(existingRaw) as AttributeItem[];
      const merged = [...existing, ...newItems];
      await fs.writeFile(filePath, JSON.stringify(merged, null, 2), 'utf-8');
      console.log(`  ✅ → src/data/json/${config.targetFile}.json (총 ${merged.length}개)`);
    } catch (err) {
      console.error(`\n  ❌ 오류:`, err);
    }
  }
  console.log('\n🎉 완료!\n');
}

// ─────────────────────────────────────────
// Entry point
// ─────────────────────────────────────────
const [, , command, ...rest] = process.argv;

if (command === '--tags') {
  runTagExisting();
} else if (command === '--fill') {
  const targets = rest.length > 0 ? rest : Object.keys(FILL_CATEGORIES);
  runFill(targets);
} else {
  // 기본: 판타지 데이터 생성
  const targets = command ? [command, ...rest] : Object.keys(CATEGORIES);
  runGenerate(targets);
}
