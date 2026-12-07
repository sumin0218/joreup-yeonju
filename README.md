# 졸업연주 : The Concert — 김종호

김종호 졸업연주 콘서트 홈페이지입니다.

- 2027. 01. 30 (토) 18:00 · 펄스 라이브홀 (서울특별시 서초구 주흥길 12, B1)
- 티켓: https://dudoong.com/events/2000

## 구성
- 메인: Figma A3 포스터를 레이어별로 분리해 입장 애니메이션과 흔들림 애니메이션 적용 (`assets/js/poster.js`, `assets/img/poster/`)
- 공연 정보 · 앨범 소개(졸업연주, MODERN CLASSIC) · 출연진 · 예매하기
- 배경음악: 죗값 (INST) — 상단 SOUND 버튼으로 재생

## 내용 수정
공연 정보, 링크(티켓·구글폼), 앨범, 출연진은 `data/site.json`에서 수정합니다.

## 로컬 실행
```bash
python -m http.server 8000
```
