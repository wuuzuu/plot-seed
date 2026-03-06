# PlotSeed — Claude Code 프로젝트 컨텍스트

이 파일은 Claude Code가 이 프로젝트를 열 때 자동으로 읽는 컨텍스트 파일입니다.
일관된 코드 스타일과 설계 원칙을 유지하기 위해 작성되었습니다.

---

## 프로젝트 개요

**PlotSeed**는 웹소설/웹툰 작가를 위한 캐릭터 랜덤 설정 생성기입니다.
5개 카테고리(성별, 외모, 성격, 직위, 비밀)의 속성을 랜덤으로 조합해 캐릭터 설정을 제안합니다.
가챠 게임 스타일의 카드 UI를 사용합니다. (별점/레어도 시스템 없음 — UI만 게임 스타일)

---

## 기술 스택

- React 19 + TypeScript 5
- Vite 6 (빌드 도구)
- Tailwind CSS 4 (`@tailwindcss/vite` 플러그인, `@import "tailwindcss"` 사용)
- Framer Motion 12 (카드 애니메이션)
- Lucide React (아이콘)

Node.js 실행 시: `source ~/.nvm/nvm.sh && nvm use 22`

---

## 핵심 타입 (`src/types/index.ts`)

```typescript
type CategoryKey = 'gender' | 'appearance' | 'personality' | 'rank' | 'secret';

interface AttributeItem {
  id: string;
  value: string;
  description?: string;  // 카드 하단 부연 설명 (선택)
}

interface Category {
  key: CategoryKey;
  label: string;    // 한국어 표시명
  emoji: string;    // 카테고리 아이콘
  color: string;    // colorUtils 키 (예: 'cyan', 'purple')
  items: AttributeItem[];
}

interface GeneratedCard {
  categoryKey: CategoryKey;
  categoryLabel: string;
  categoryEmoji: string;
  categoryColor: string;
  item: AttributeItem;
  isLocked: boolean;
}
```

---

## 컴포넌트 역할

| 파일 | 역할 |
|---|---|
| `App.tsx` | 루트 레이아웃, `useCharacterGenerator` 훅 사용 |
| `BackgroundEffect.tsx` | 파티클 + 글로우 배경 (데코레이션, pointer-events-none) |
| `CardGrid.tsx` | 5장 카드 그리드, 초기 상태(미생성) 플레이스홀더 카드 렌더링 |
| `CharacterCard.tsx` | 개별 카드 컴포넌트, Framer Motion 플립 애니메이션 |
| `GachaButton.tsx` | 생성/재생성 버튼, 시머 애니메이션 |
| `LockButton.tsx` | 잠금 아이콘 토글 버튼 (Lucide Lock/LockOpen) |

---

## 상태 관리 (`src/hooks/useCharacterGenerator.ts`)

외부 상태 라이브러리 없음. `useState` 기반 커스텀 훅.

- `cards: GeneratedCard[]` — 현재 5장의 카드 상태
- `isGenerating: boolean` — 애니메이션 중 버튼 비활성화용
- `hasGenerated: boolean` — 최초 생성 여부 (버튼 텍스트 분기)
- `generate()` — 잠기지 않은 카드만 새 속성으로 교체, 600ms 딜레이
- `toggleLock(categoryKey)` — 해당 카드의 isLocked 토글

---

## 애니메이션 원칙

**Framer Motion `key` 기반 리마운트 패턴**:
- `CharacterCard`의 `motion.div`에 `key={item.id}` 설정
- 카드 재생성 시 `item.id`가 변경되면 컴포넌트 리마운트 → `initial → animate` 자동 재실행
- 잠긴 카드는 같은 `item.id`를 유지하므로 애니메이션 없이 그대로 유지
- 카드 등장 딜레이: `index * 0.08s` (좌→우 순차 등장)

---

## 색상 시스템 (`src/utils/colorUtils.ts`)

카테고리별 컬러 테마 (레어도 없음):
- `cyan` → 성별
- `amber` → 외모
- `purple` → 성격
- `yellow` → 직위
- `rose` → 비밀

Tailwind 동적 클래스 안전성: `colorUtils.ts`에 완전한 클래스명 문자열로 정의 (JIT 스캔 대상).
새 색상 추가 시 `COLOR_BORDER`, `COLOR_GLOW`, `COLOR_BG`, `COLOR_EMOJI_BG`, `COLOR_LABEL` 모두 추가 필요.

커스텀 글로우 CSS (Tailwind 유틸리티로 불가한 box-shadow): `src/index.css`의 `.card-glow-*` 클래스.

---

## 새 카테고리 추가 체크리스트

1. `src/types/index.ts` — `CategoryKey` 유니온에 새 키 추가
2. `src/data/characterData.ts` — `categories` 배열에 새 항목 추가 (10개 이상 속성 권장)
3. `src/utils/colorUtils.ts` — 5개 색상 맵 모두에 새 컬러 항목 추가
4. `src/index.css` — 새 컬러의 `.card-glow-*` 클래스 추가
5. 컴포넌트 수정 불필요

---

## 설계 결정 기록

- **레어도 시스템 없음**: 창작 도구로서 모든 속성은 동등한 가치. UI만 가챠 스타일.
- **외부 상태 라이브러리 없음**: 상태 구조가 단순해 `useState` 충분. 추후 API 연동 시 재검토.
- **Tailwind v4**: `@tailwindcss/vite` 플러그인 사용, `tailwind.config.js` 없음.
- **데이터 내부 JSON**: 추후 API 전환 시 `useCharacterGenerator.ts`의 데이터 소스만 변경.
