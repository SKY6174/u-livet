# PWA 설치 지원

2026-11-29 · pwa-installation

기존 로고를 홈 화면·앱 창의 아이콘으로 사용할 수 있도록 manifest, PNG 192/512, maskable 및 Apple touch icon을 추가했다. 설치 가능한 브라우저에서는 사용자 클릭으로 설치하며, 지원되지 않는 브라우저에는 작동하지 않는 버튼을 표시하지 않는다.

오프라인에는 연결 안내와 로고만 제공한다. 로그인·업무 데이터·API·개인별 HTML은 저장하지 않고 기존 온라인 인증·권한 경로를 유지한다. 서비스 워커와 manifest는 기존 사이트 origin에서 제공한다.

## 검증

- 린트·타입·프로덕션 빌드.
- manifest 필드와 PNG 크기, 동일 origin 정적 캐시 5건, POST·API·개인 HTML·외부 요청의 캐시 금지.
- 실제 Chrome의 manifest 파싱, 서비스 워커 제어, 오프라인 안내, 단일 사용 설치 이벤트와 script 헤더.
- 설치 승인은 브라우저에서 사용자가 수행한다. 오프라인 업무 저장이나 푸시 알림을 추가하지 않았다.
- PR 필수 검사와 병합, 실제 운영 자산 응답은 GitHub/Vercel 릴리스 기록과 함께 확인한다.

[계획](../../01-plan/features/pwa-installation.plan.md) · [설계](../../02-design/features/pwa-installation.design.md) · [대조](../../03-analysis/pwa-installation.analysis.md)


## 2026-11-29 설치 버튼과 아이폰 홈 화면 안내

- 기존 조건부 설치 버튼을 각 사이트 로고·사이트명과 함께 표시하는 설치 진입점으로 보완했다.
- 직접 설치가 가능한 Chrome/Edge는 설치를 요청하며, iPhone/iPad는 홈 화면 추가 안내를 연다. 다른 브라우저에서도 설치 방법을 다시 확인할 수 있다.
- Safari 공유 → 홈 화면에 추가 → 추가, 선택적 웹 앱으로 열기, 앱 내 브라우저에서 Safari로 이동할 주소 복사를 제공한다.
- 설치 이벤트가 없을 때의 안내, 취소 후 재진입, standalone 숨김, native dialog 접근성과 WebKit/iPad 감지 검증을 통과했다.
- 타입·린트·빌드 통과. 분석 근거는 [후속 분석](../../03-analysis/pwa-installation.analysis.md)에 기록했다.
- 이번 소스는 사이트별 PR과 필수 품질 검사 후 main의 기존 Vercel Git 자동 배포로 반영한다. 배포 SHA·READY 상태와 운영 UI 확인은 릴리스 결과에서 보고한다.
