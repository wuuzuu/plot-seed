/**
 * 국립국어원 한국어기초사전 Open API 수집 스크립트
 *
 * 사용법:
 *   npm run collect -- gender
 *   npm run collect -- appearance
 *   npm run collect -- personality
 *   npm run collect -- rank
 *   npm run collect -- secret
 *
 * 결과: scripts/output/{category}-raw.json 생성
 * 이후: 파일을 열어 불필요한 항목 제거 후 src/data/json/{category}.json 으로 복사
 *
 * API 키 발급: https://krdict.korean.go.kr/openApi/openApiInfo
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const API_BASE = 'https://krdict.korean.go.kr/api/search';
const KEY = process.env.KRDICT_KEY;

if (!KEY) {
  console.error('❌ KRDICT_KEY 환경변수를 설정해주세요. (.env 파일 확인)');
  process.exit(1);
}

interface AttributeItem {
  id: string;
  value: string;
  description?: string;
}

// 카테고리별 검색어 + 품사 필터 (API pos 파라미터는 작동 안 함 → XML 내 <pos>로 필터링)
const QUERIES: Record<string, { terms: string[]; posFilter: string[] }> = {
  gender:      {
    terms: ['성별', '여성', '남성', '소녀', '소년', '청년', '노인'],
    posFilter: ['명사', '대명사'],
  },
  appearance:  {
    terms: ['얼굴', '눈', '머리', '피부', '키', '몸', '외모', '미남', '미인', '미소'],
    posFilter: ['명사', '형용사'],
  },
  personality: {
    terms: ['차갑다', '따뜻하다', '착하다', '나쁘다', '강하다', '약하다', '오만하다',
            '겸손하다', '냉정하다', '친절하다', '잔인하다', '용감하다', '소심하다',
            '활발하다', '조용하다', '진지하다', '장난스럽다', '성격', '기질'],
    posFilter: ['형용사'],
  },
  rank:        {
    terms: ['왕', '귀족', '기사', '황제', '공주', '왕자', '장군', '마법사', '용병',
            '암살자', '상인', '성직자', '사제', '영주', '황후', '기사단'],
    posFilter: ['명사'],
  },
  secret:      {
    terms: ['비밀', '저주', '운명', '과거', '봉인', '배신', '복수', '죄', '상처',
            '기억', '죽음', '저주', '혈통', '예언', '계약', '맹세'],
    posFilter: ['명사'],
  },
};

// XML에서 <item> 블록 하나씩 파싱
function parseItems(xml: string): { word: string; pos: string; definition: string }[] {
  const results: { word: string; pos: string; definition: string }[] = [];
  const itemBlocks = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
  for (const match of itemBlocks) {
    const block = match[1];
    const word = block.match(/<word>([^<]+)<\/word>/)?.[1]?.trim() ?? '';
    const pos  = block.match(/<pos>([^<]+)<\/pos>/)?.[1]?.trim() ?? '';
    const def  = block.match(/<definition>([^<]+)<\/definition>/)?.[1]?.trim() ?? '';
    if (word) results.push({ word, pos, definition: def });
  }
  return results;
}

// total 값 추출
function parseTotal(xml: string): number {
  return parseInt(xml.match(/<total>(\d+)<\/total>/)?.[1] ?? '0', 10);
}

async function fetchPage(q: string, start: number): Promise<string> {
  const url = new URL(API_BASE);
  url.searchParams.set('key', KEY!);
  url.searchParams.set('q', q);
  url.searchParams.set('num', '100');
  url.searchParams.set('start', String(start));
  url.searchParams.set('type1', 'word');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`HTTP ${res.status} for query "${q}"`);
  return res.text();
}

async function collectCategory(category: string): Promise<void> {
  const config = QUERIES[category];
  if (!config) {
    console.error(`❌ 알 수 없는 카테고리: ${category}`);
    console.error(`   사용 가능: ${Object.keys(QUERIES).join(', ')}`);
    process.exit(1);
  }

  console.log(`\n📚 [${category}] 수집 시작 (품사 필터: ${config.posFilter.join(', ')})`);

  const seen = new Set<string>();
  const items: AttributeItem[] = [];
  let idx = 1;

  for (const term of config.terms) {
    process.stdout.write(`  🔍 "${term}" 검색 중...`);

    // 1페이지만 가져오기 (기초사전은 검색어당 결과가 많지 않음)
    const xml = await fetchPage(term, 1);
    const total = parseTotal(xml);
    const parsed = parseItems(xml);

    // 품사 필터링
    const filtered = parsed.filter(p => config.posFilter.includes(p.pos));

    let added = 0;
    for (const entry of filtered) {
      if (seen.has(entry.word)) continue;
      seen.add(entry.word);

      const item: AttributeItem = {
        id: `${category}_${String(idx).padStart(3, '0')}`,
        value: entry.word,
        ...(entry.definition ? { description: entry.definition.slice(0, 80) } : {}),
      };
      items.push(item);
      idx++;
      added++;
    }

    console.log(` total=${total}, 품사일치=${filtered.length}, 추가=${added}`);

    // total이 100 초과면 2페이지도 수집
    if (total > 100) {
      for (let start = 101; start <= Math.min(total, 301); start += 100) {
        const xml2 = await fetchPage(term, start);
        const parsed2 = parseItems(xml2);
        const filtered2 = parsed2.filter(p => config.posFilter.includes(p.pos));
        for (const entry of filtered2) {
          if (seen.has(entry.word)) continue;
          seen.add(entry.word);
          items.push({
            id: `${category}_${String(idx).padStart(3, '0')}`,
            value: entry.word,
            ...(entry.definition ? { description: entry.definition.slice(0, 80) } : {}),
          });
          idx++;
        }
      }
    }
  }

  const outDir = path.join(process.cwd(), 'scripts', 'output');
  await fs.mkdir(outDir, { recursive: true });

  const outFile = path.join(outDir, `${category}-raw.json`);
  await fs.writeFile(outFile, JSON.stringify(items, null, 2), 'utf-8');

  console.log(`\n✅ 총 ${items.length}개 수집 → ${outFile}`);
  console.log(`   👉 파일 열어서 필요없는 항목 제거 후`);
  console.log(`   👉 src/data/json/${category}.json 으로 복사하세요.\n`);
}

const category = process.argv[2];
if (!category) {
  console.error(`카테고리를 지정해주세요.`);
  console.error(`사용법: npm run collect -- [카테고리]`);
  console.error(`사용 가능: ${Object.keys(QUERIES).join(', ')}`);
  process.exit(1);
}

collectCategory(category).catch(err => {
  console.error('오류 발생:', err);
  process.exit(1);
});
