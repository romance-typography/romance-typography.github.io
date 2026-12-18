# ASSET_PROVENANCE — AGA DOLLS / VIRTUAL BOOK LAB

- 작성일: 2026-12-16
- 이 배포본에 들어 있는 모든 비코드 자산의 출처입니다.

| 자산 | 위치 | 출처 · 제작 방법 | 사람의 기여 | 비고 |
|---|---|---|---|---|
| 책 페이지 이미지 (t/m/p/h/z) | `books/v1`, `books/v2` | 김태형의 A5 책 PDF를 페이지별로 래스터화 | 책 디자인 전체 (김태형) | 원본 PDF 동봉 (`book.pdf`) |
| 원본 PDF | `books/v*/book.pdf` | 김태형 제출 파일 | 김태형 | 포함 글꼴은 FONT_LICENSES.md |
| 종이 노멀맵 | `tex/paper_n.jpg` | `tools/gen_paper_normal.py` (numpy 잡음, 시드 20261216) | 매개변수 선택 | 2026-12-16 재생성. 출처 불명 이전본을 대체 |
| UI 아이콘 | `index.html` 인라인 SVG | 코드로 직접 작성 (Claude, Anthropic) | 사용자 요구·검토 | 외부 아이콘 세트를 복사하지 않음 |
| favicon | `favicon.svg` | 이번 작업에서 작성 | — | 펼친 책 형태 |
| OG 이미지 | `og.png` | 이 사이트 화면 캡처 | — | 표지 이미지 포함 (김태형 작업물) |
| 3D 형상 · 금속 부품 · 실 | 코드 (`index.html`) | three.js 기본 도형으로 절차 생성 | — | 외부 모델 파일 없음 |
| 조명 환경 | 코드 | 코드로 만든 가상 장면에서 PMREM 생성 | — | HDRI 파일 없음 |
| 소리 | 코드 | WebAudio 합성 | — | 음원 파일 없음 |
| 제거한 파일 | `tex/desk.jpg`, `desk_n.jpg`, `desk_r.jpg` | 출처 기록 없음 · 미사용 | — | 새 배포본에서 뺌 |

## AI 생성 결과물
- 이 사이트의 코드, 아이콘, 일부 문구는 Claude(Anthropic)와 대화하면서 작성했습니다.
- AI가 생성했다는 이유만으로 독점 저작권이 확보되거나 침해가 없다고 단정할 수 없습니다.
- Anthropic 이용약관의 출력물 권리 조항(현재 버전)과 한국저작권위원회의 AI-저작권 안내서를 출시 전에 확인해야 합니다.
- 인간의 기획·선택·수정 기여는 다음에 보존되어 있습니다.
  - 사용자가 작성한 디자인 지시서(01~03 문서)
  - GitHub 커밋 이력 (`romance-typography/romance-typography.github.io`)
  - 디자인 기준 백업 브랜치 `backup/vbl-948e256`
