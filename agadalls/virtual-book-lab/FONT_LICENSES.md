# FONT_LICENSES — AGA DOLLS / VIRTUAL BOOK LAB

- 작성일: 2026-12-16
- 확인 방법:
  - CSS `font-family`와 `@font-face` 선언
  - 배포 폴더 안의 WOFF·WOFF2·TTF·OTF·PFB 파일
  - 샘플 PDF에 포함된 글꼴 (`pdffonts`로 확인)

## 1. UI 글꼴 (사이트가 배포하는 글꼴)
| 글꼴 | 파일 | 라이선스 | 데스크톱·상업 | 웹폰트 | 자체 호스팅 | SaaS | 고객 콘텐츠 생성 | 서버 렌더링 | PDF 임베딩 | 재배포 | 비용 | 상태 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Pretendard Variable 1.3.9 | `lib/fonts/pretendard/` | SIL OFL 1.1 | 허용 | 허용 | 허용 | 허용 | 허용 | 허용 | 허용 | 허용 (단독 판매 금지, 수정 시 이름 변경) | 0원 | **사용 가능** |
| VBL Text Regular·Bold (Pretendard 1.3.9 변형) | `lib/fonts/pdf/` | SIL OFL 1.1 | 허용 | — (PDF 생성 전용) | 허용 | 허용 | 허용 | — | 허용 (사양서 PDF에 전체 임베딩) | 허용 (이름 변경한 변형본) | 0원 | **사용 가능** |
| Liberation Sans · Foxit 표준 글꼴 | `lib/pdfjs/standard_fonts/` | OFL 1.1 · BSD 계열 | 허용 | PDF.js 내부 렌더링 전용 | 허용 | 허용 | — | — | — | 허용 | 0원 | **사용 가능** |
| 시스템 대체 글꼴 (Apple SD Gothic Neo, Noto Sans KR, system-ui) | 배포하지 않음 (이름만 지정) | 각 OS | — | — | — | — | — | — | — | — | 0원 | **사용 가능** (배포 안 함) |

**유료 UI 글꼴은 쓰지 않으므로 추가 비용은 0원입니다.**
- Adobe Fonts는 쓰지 않습니다. 참고로 Adobe Fonts 구독은 자체 호스팅이나 사용자 생성 도구 사용을 허락하지 않습니다.
- 제거한 글꼴: Instrument Serif, Noto Serif KR (Google Fonts, OFL). 명세 06에 따라 산세리프로 통일하면서 뺐습니다.

## 2. 샘플 PDF에 포함된 글꼴 (사이트가 PDF를 배포하면서 함께 전달됨)
`books/v1/book.pdf`, `books/v2/book.pdf`에 부분 임베딩된 글꼴입니다.

| 글꼴 (임베딩 이름) | 추정 권리자 · 입수 경로 | PDF 공개 배포 조건 | 상태 |
|---|---|---|---|
| EB Garamond Regular / Italic | Georg Duffner 외 · OFL 1.1 | 허용 | **사용 가능** |
| Futura PT Book / Medium Oblique | ParaType (Adobe Fonts 또는 구매) | 입수 경로의 EULA 확인 | **확인 필요** |
| Futura Medium / Medium Italic | macOS 번들 (Bitstream/Neufville 계열) | Apple 번들 글꼴 조건 확인 | **확인 필요** |
| Times New Roman (Regular/Bold/Italic) | Monotype · OS·Office 번들 | 번들 조건 확인 | **확인 필요** |
| Bodoni 72 (BodoniSvtyTwoITCTT-Bold) | ITC/Monotype · macOS 번들 | 번들 조건 확인 | **확인 필요** |
| Gill Sans Italic | Monotype · macOS 번들 | 번들 조건 확인 | **확인 필요** |
| Minion Pro Regular | Adobe | Adobe 글꼴 EULA (PDF 임베딩은 보통 허용) | **확인 필요** |

- 교과 과제와 포트폴리오로 공개하는 것은 일반적으로 문제가 적습니다. 다만 상업 서비스의 공개 샘플로 쓰려면 위 '확인 필요' 항목의 EULA를 확인하세요.
- 확인이 어려우면 공개 샘플을 OFL 글꼴로 조판한 판으로 바꾸는 것이 안전합니다.

## 3. 사용자가 올린 PDF의 글꼴
- 업로드한 PDF는 브라우저 안에서 PDF.js로 그리기만 합니다. 서버로 보내지 않습니다.
- 글꼴을 추출하거나 저장하지 않고, UI나 다른 사용자 콘텐츠에 재사용하지 않습니다.
- 그 PDF와 포함 글꼴의 사용 권리는 올린 사람에게 있습니다. 이용약관에 이 점을 적어야 합니다 (상업화 과제).
- 앞으로 PDF 내보내기·공유 기능을 추가하면 글꼴 재배포에 해당할 수 있어 별도 검토가 필요합니다.
