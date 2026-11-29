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
