# THIRD_PARTY_NOTICES — AGA DOLLS / VIRTUAL BOOK LAB

이 웹사이트에 포함되어 배포되는 제3자 구성요소와 그 고지입니다. 라이선스 원문은 표의 경로에 함께 배포됩니다.
작성일 2026-12-16 · 기준: 이 폴더에 실제로 들어 있는 파일

| 구성요소 | 버전 | 권리자 | 라이선스 | 동봉된 원문 |
|---|---|---|---|---|
| three.js (`lib/three.module.min.js`) | r170 | three.js authors | MIT | `lib/LICENSE-three.txt` |
| OrbitControls (`lib/OrbitControls.js`, three.js examples) | r170 | three.js authors | MIT | `lib/LICENSE-three.txt` |
| PDF.js (`lib/pdfjs/pdf.min.mjs`, `pdf.worker.min.mjs`) | 4.10.38 | Mozilla Foundation 외 | Apache-2.0 | `lib/pdfjs/LICENSE` |
| PDF.js CMaps (`lib/pdfjs/cmaps/`) | PDF.js 4.10.38 동봉 | Adobe Systems Incorporated | BSD-3-Clause 계열 (Adobe) | `lib/pdfjs/cmaps/LICENSE` |
| PDF.js 표준 글꼴 Foxit (`lib/pdfjs/standard_fonts/Foxit*.pfb`) | PDF.js 4.10.38 동봉 | PDFium Authors | BSD-3-Clause 계열 | `lib/pdfjs/standard_fonts/LICENSE_FOXIT` |
| Liberation Sans (`lib/pdfjs/standard_fonts/Liberation*.ttf`) | PDF.js 4.10.38 동봉 | Google, Red Hat | SIL OFL 1.1 | `lib/pdfjs/standard_fonts/LICENSE_LIBERATION` |
| pdf-lib (`lib/pdf-lib.min.js`) — 사양서 PDF 생성, 원본 PDF 판형·도련 읽기 | 1.17.1 | Andrew Dillon | MIT | `lib/LICENSE-pdf-lib.md` |
| @pdf-lib/fontkit (`lib/fontkit.umd.min.js`) — PDF 글꼴 임베딩 | 1.1.1 | Devon Govett, Andrew Dillon | MIT (번들 의존성 포함) | `lib/LICENSE-fontkit.txt` |
| fflate (`lib/fflate.umd.js`) — ZIP 패키지 | 0.8.2 | Arjun Barrett | MIT | `lib/LICENSE-fflate.txt` |
| VBL Text Regular·Bold (`lib/fonts/pdf/`) — 사양서 PDF 본문 글꼴, Pretendard 1.3.9 변형본 | 2026-12-17 변환 | Kil Hyung-jin (원 저작) | SIL OFL 1.1 | `lib/fonts/pdf/LICENSE.txt`, `README.txt` |
| Pretendard Variable (`lib/fonts/pretendard/`) | 1.3.9 (npm `pretendard`) | Kil Hyung-jin (Reserved Font Name: Pretendard) | SIL OFL 1.1 | `lib/fonts/pretendard/LICENSE.txt` |

Apache-2.0 구성요소(PDF.js)는 수정하지 않고 원본 배포 파일 그대로 사용합니다.
이 프로젝트 자체에는 오픈소스 라이선스를 부여하지 않았습니다. 위 구성요소를 뺀 코드·디자인·이미지의 권리는 권리자에게 있습니다.

## fluid.js (background water simulation)
Original code written for this project. The technique is the public "Stable Fluids" method (Jos Stam, 1999) in the GPU pass structure also used by Pavel Dobryakov's WebGL-Fluid-Simulation (MIT licence, https://github.com/PavelDoGreat/WebGL-Fluid-Simulation). No code or shader text was copied from it; the caustic and refraction shading are our own. No external files are loaded.
