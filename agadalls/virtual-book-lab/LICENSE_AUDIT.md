# LICENSE_AUDIT — AGADALLS / VIRTUAL BOOK LAB

- 작성일: 2026-12-16
- 대상: `agadalls/virtual-book-lab/` 배포본
- 상태 구분: **사용 가능** / **조건부** / **확인 필요** / **교체·제거**
- 이 문서는 개발자가 확인한 결과이며 법률 자문이 아닙니다. 상업 출시 전에 전문가 검토를 받아야 합니다.

## 1. 외부 요청
이번 배포본에서 Google Fonts와 jsDelivr CDN 요청을 없앴습니다. 글꼴과 라이브러리는 모두 자체 호스팅이라 외부 서버로 가는 요청이 없습니다. 확인 방법은 `index.html`에서 `https://` 리소스를 검색하는 것입니다.

## 2. 구성요소별 상태
| 항목 / 버전 | 원출처 · 권리자 | 라이선스 원문 | 상업·SaaS | 수정 / 재배포 | 고지 · 공개 의무 | 비용 · 증빙 | 상태 / 조치 |
|---|---|---|---|---|---|---|---|
| three.js r170 | github.com/mrdoob/three.js | MIT (파일 머리 SPDX + `lib/LICENSE-three.txt`) | 허용 | 허용 | 저작권 표시와 허락 문구 포함 | 무료 · 파일 헤더 | **사용 가능** |
| PDF.js 4.10.38 | github.com/mozilla/pdf.js | Apache-2.0 (`lib/pdfjs/LICENSE`) | 허용 | 허용 (수정 시 변경 표시) | LICENSE 동봉, NOTICE 유지 | 무료 | **사용 가능** · 수정하지 않음 |
| PDF.js cmaps · standard_fonts | Adobe / PDFium / Red Hat·Google | BSD 계열 · OFL 1.1 (동봉) | 허용 | 허용 (OFL 글꼴 단독 판매 금지) | 원문 동봉 | 무료 | **사용 가능** |
| Pretendard 1.3.9 | github.com/orioncactus/pretendard | SIL OFL 1.1 | 웹폰트·상업 사용 허용 | 수정본은 예약 이름 사용 금지, 단독 판매 금지 | 라이선스 동봉 | 무료 · npm 패키지 | **사용 가능** · 자체 호스팅 |
| Instrument Serif · Noto Serif KR (Google Fonts) | Google Fonts | OFL 1.1 | 허용 | — | — | — | **교체·제거** (명세 06에 따라 UI를 산세리프로 통일) |
| UI 아이콘 (index.html 인라인 SVG) | 이 프로젝트에서 코드로 작성 (Claude 작성, 사용자 지시·검토) | 해당 없음 | — | — | — | — | **조건부**: Lucide나 상용 아이콘 세트를 복사하지 않음. 다만 홈·화살표 같은 보편적 형태는 다른 세트와 비슷할 수 있어 출시 전 육안 대조 권장 |
| 종이 노멀맵 `tex/paper_n.jpg` | `tools/gen_paper_normal.py`로 시드 고정 절차 생성 | 해당 없음 | — | — | — | — | **사용 가능** · 출처가 기록되지 않은 이전 파일을 교체함 |
| `tex/desk*.jpg` 3종 | 출처 기록 없음 · 코드에서 쓰지 않음 | — | — | — | — | — | **교체·제거** (새 배포본에서 뺌) |
| 3D 모델 · 환경광 | 코드로 생성한 형상, 절차 생성 환경 장면 (HDRI 파일 없음) | 해당 없음 | — | — | — | — | **사용 가능** |
| 종이 넘김 소리 | WebAudio로 실시간 합성 (음원 파일 없음) | 해당 없음 | — | — | — | — | **사용 가능** |
| 샘플 책 이미지·PDF (`books/v1`, `books/v2`) | 김태형 작업물 | 권리자 본인 | 권리자 판단 | — | — | — | **확인 필요**: 포함된 상용 글꼴의 PDF 배포 조건 (FONT_LICENSES.md) |
| AI 작성 코드 | Claude (Anthropic) | Anthropic 이용약관 | 약관 확인 필요 | — | — | — | **확인 필요** (ASSET_PROVENANCE.md 참고) |
| 직접·간접 의존성 | 위 표가 전부 (빌드 도구 · npm 런타임 의존성 없음, lockfile 없음) | — | — | — | — | — | **사용 가능** |

GPL / AGPL / LGPL 구성요소는 없습니다.

## 3. 배포 환경
GitHub Pages는 온라인 사업이나 상업 SaaS를 돌리는 무료 호스팅으로 쓰는 것을 허용하지 않습니다. 근거는 GitHub Docs의 "GitHub Pages limits"입니다. 따라서 현재 주소는 **포트폴리오·시연용**으로만 유지하고, 유료 운영은 상업 이용이 허용되는 호스팅으로 옮겨야 합니다.

## 4. 상업화 전 남은 과제 (전문가 검토 포함)
1. 샘플 PDF에 포함된 상용 글꼴의 공개 배포 조건 확인. 필요하면 공개 샘플을 OFL 글꼴판으로 교체.
2. 상표: KIPRIS 및 WIPO Global Brand Database에서 "AGADALLS", "VIRTUAL BOOK LAB"과 로고의 동일·유사 선행권리 조사. 출원 가능성은 변리사 판단 사항.
3. GUI 디자인권, 3D 후가공 렌더링 방식의 특허 가능성 → 변리사 상담.
4. 이용약관, 개인정보 처리방침, 업로드 저작권 안내, 침해 신고·삭제 절차. 결제 도입 시 환불·구독 해지·사업자 표시 → 법률 검토.
5. AI 생성 코드의 권리 관계와 인간 창작 기여 기록 (Git 이력, 대화 기록, 디자인 지시서 보존).
