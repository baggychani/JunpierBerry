# 쥬니퍼베리 소재비 계산기

쥬니퍼베리 씨앗 → 소형 재물 획득의 비약 제작 수익성을 현재 경매장 시세로 즉시 계산하는 계산기.

## 실행 (배포 전 확인용 진입점)

가장 쉬운 방법: 프로젝트 폴더의 **`실행.bat`** 더블클릭. 처음 한 번만 의존성 설치 때문에 시간이 좀 걸리고, 그다음부터는 서버가 뜨면서 브라우저가 자동으로 열린다.

직접 명령어로 실행하려면:

```bash
npm install
npm run dev
```

`npm run dev` 실행 후 터미널에 뜨는 `http://localhost:5173` 주소를 브라우저로 열면 된다.

## 배포 (Vercel)

Vercel에 GitHub 저장소가 연결되어 있어서 `main` 브랜치에 push하면 자동으로 빌드·배포된다 (https://juniperberry.vercel.app/).

로컬에서 배포 결과물을 미리 보고 싶으면 `npm run build` 후 `npm run preview`.

## 기타 명령어

```bash
npm test        # 계산 로직 단위 테스트 (vitest)
npm run build   # 타입체크 + 프로덕션 빌드 (dist/ 생성)
npm run preview # 빌드 결과물 로컬 프리뷰
```

## 구조

```
src/
  constants/crafting.ts   # 제작 레시피 고정 상수 (성공률, 수수료, 현자의 돌 가격 등)
  utils/calculations.ts   # 순수 계산 함수 (개당/6개/보유 씨앗 기준 손익, UI와 분리)
  utils/luck.ts           # 오일 개수 이항분포, 운별(상·하위 1%/10%, 중간) 결과, 이득 볼 확률
  utils/mesosFormatter.ts # 천단위 쉼표 / 억·만 단위 / 확률 표시 포맷터
  components/
    PricePanel.tsx        # 시세 입력 3개 + 억까 시뮬레이션 스위치
    ResultPanel.tsx       # 결과 영역 조립 (VerdictBanner / KeyStats / BreakdownCard)
    BreakdownCard.tsx     # 손익 상세 탭 (개당 / 6개 / 내 씨앗)
    SeedPlanView.tsx      # 보유 씨앗 → 오일 → 소재비 계산 결과
    LuckPanel.tsx         # "내 씨앗" 탭의 오일 운빨 분포 (넓은 화면은 오른쪽 여백, 그 외는 결과 아래)
    OilDistributionChart.tsx # 분포 막대그래프 (손익분기선, 정배, 가운데 80% 구간)
  App.tsx                 # 상태 + localStorage 저장 + 레이아웃
```

계산 공식과 제작 과정 스펙은 이 프로젝트를 만들 때 참고한 명세서 기준이며, 레시피(성공률/수수료 등)가 패치로 바뀌면 `src/constants/crafting.ts`만 수정하면 된다.
