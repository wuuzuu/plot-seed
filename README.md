# PlotSeed

웹소설 · 웹툰 작가를 위한 **캐릭터 랜덤 설정 생성기**

7개 카테고리에서 캐릭터 속성을 랜덤으로 뽑아 조합합니다.
가챠 게임 스타일의 카드 UI로 창작에 영감을 불어넣어 드립니다.

---

## 기능

### 핵심 기능
- **7개 카테고리 랜덤 조합**: 성별 / 외모 / 성격 / 직위 / 비밀 / 능력 / 목표
- **개별 카드 재뽑기**: 각 카드의 🔄 버튼으로 해당 속성만 다시 뽑기
- **카드 잠금**: 🔒 아이콘으로 속성을 잠그면 "다시 뽑기" 시에도 유지
- **3D 카드 플립 애니메이션**: 뽑을 때마다 순차적 등장 + 착지 글로우 버스트 효과

### 장르 필터
- **4개 장르 탭**: ⚔️ 판타지 / 🏙️ 현대물 / 🎓 학원물 / 🔄 회귀물
- 선택한 장르에 맞는 속성만 랜덤 추출
- 장르 변경 후 다음 뽑기부터 적용

### 공유 & 저장
- **텍스트 복사**: 현재 캐릭터 설정을 클립보드에 복사
- **링크 공유**: URL 파라미터로 캐릭터 인코딩, 링크 열면 동일 캐릭터 복원
- **로컬 저장**: ⭐ 버튼으로 마음에 드는 캐릭터 저장 (localStorage)
- **저장 목록**: 저장된 캐릭터 목록에서 불러오기 / 삭제

---

## 데이터

Claude API (빌드 타임)로 생성된 ~560개 속성 데이터:

| 카테고리 | 이모지 | 컬러 | 항목 수 |
|---------|-------|------|--------|
| 성별 (gender) | ⚧ | Cyan | 25 |
| 외모 (appearance) | ✨ | Amber | 60 |
| 성격 (personality) | 🎭 | Purple | 80 |
| 직위 (rank) | 👑 | Yellow | 115 (판타지 60 + 현대물/학원물/회귀물 55) |
| 비밀 (secret) | 🔮 | Rose | 115 (판타지 60 + 현대물/학원물/회귀물 55) |
| 능력 (ability) | ⚡ | Blue | 115 (판타지 60 + 현대물/학원물/회귀물 55) |
| 목표 (goal) | 🎯 | Emerald | 50 |

각 항목은 `genre` 태그로 장르 호환성을 관리합니다 (`fantasy`, `modern`, `school`, `regression`).

---

## 기술 스택

| 패키지 | 버전 | 용도 |
|---|---|---|
| React | 19 | UI 프레임워크 |
| TypeScript | 5 | 타입 안전성 |
| Vite | 7 | 빌드 도구 |
| Tailwind CSS | 4 | 스타일링 |
| Framer Motion | 12 | 카드 애니메이션 |
| Lucide React | latest | 아이콘 |
| Anthropic SDK | latest | 빌드 타임 데이터 생성 (devDependency) |

---

## 로컬 실행

```bash
# Node.js 22 필요
nvm use 22
npm install
npm run dev
# → http://localhost:5173
```

빌드:
```bash
npm run build
npm run preview
```

---

## 데이터 생성 스크립트

`.env` 파일에 `ANTHROPIC_API_KEY` 필요.

```bash
# 판타지 전체 데이터 새로 생성
npm run generate

# 특정 카테고리만 생성
npm run generate -- rank

# 기존 항목에 장르 태그 추가
npm run generate:tags

# 현대물/학원물/회귀물 전용 항목 생성 후 기존 JSON에 추가
npm run generate:fill
```

---

## 프로젝트 구조

```
src/
├── components/
│   ├── BackgroundEffect.tsx     # 파티클 + 글로우 배경
│   ├── CardGrid.tsx             # 카드 그리드 (7장)
│   ├── CharacterCard.tsx        # 개별 가챠 카드 (3D 플립)
│   ├── GachaButton.tsx          # 생성/재생성 버튼
│   ├── GenreFilter.tsx          # 장르 탭 선택 UI
│   ├── LockButton.tsx           # 잠금 토글 버튼
│   └── SavedList.tsx            # 저장된 캐릭터 목록
├── data/
│   ├── characterData.ts         # 카테고리 정의
│   └── json/                    # 카테고리별 속성 데이터 (JSON)
├── hooks/
│   ├── useCharacterGenerator.ts # 생성/잠금/재뽑기/공유 로직
│   └── useSavedCharacters.ts    # localStorage 저장/불러오기
├── types/
│   └── index.ts                 # TypeScript 타입 정의
├── utils/
│   └── colorUtils.ts            # 카테고리별 색상 맵핑
├── App.tsx                      # 루트 레이아웃
└── index.css                    # Tailwind + 커스텀 글로우 CSS

scripts/
└── generate-data.ts             # Claude API 데이터 생성 스크립트
```

---

## 타입 구조

```typescript
type CategoryKey = 'gender' | 'appearance' | 'personality' | 'rank' | 'secret' | 'ability' | 'goal';
type Genre = 'fantasy' | 'modern' | 'school' | 'regression';

interface AttributeItem {
  id: string;
  value: string;
  description?: string;
  genre?: Genre[];   // 없으면 모든 장르 공용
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

## 새 카테고리 추가 방법

1. `src/types/index.ts`의 `CategoryKey` 유니온에 새 키 추가
2. `src/data/characterData.ts`의 `categories` 배열에 새 항목 추가
3. `src/utils/colorUtils.ts`의 5개 색상 맵에 새 컬러 추가
4. `src/index.css`에 `.card-glow-{color}` 클래스 추가
5. `scripts/generate-data.ts`에 생성 프롬프트 추가 후 `npm run generate`

컴포넌트 수정 불필요 — 데이터 드리븐 구조.
