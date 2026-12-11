# 삼국지 꼬마 영웅전 (tk-heroes)

6살 아이와 함께 즐기는 삼국지 땅따먹기 전략 게임. 태블릿 가로 화면용.

- **게임**: `index.html` (한 파일로 된 게임. 그대로 열면 돼요)
- 스프라이트 주문서: `tools/order_sheet.html` · 장수 움직임 확인: `tools/viewer.html` · 글씨체 고르기: `tools/fonts.html`

## 만드는 방법
- `src/` 게임 코드, `art/` 잘라 둔 그림, `tools/` 그림 자르기·주문서 도구
- `python3 build.py` → `dist/index.html`
- 작업 기록: `HANDOFF.md`, 설계: `DESIGN.md`
