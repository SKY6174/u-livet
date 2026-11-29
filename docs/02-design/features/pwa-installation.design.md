# PWA 설치 상세 설계

2026-11-29 · [계획](../../01-plan/features/pwa-installation.plan.md)

## 설치와 로고

public/manifest.webmanifest에 id=/, start_url=/, scope=/, display=standalone과 사이트별 이름·색상을 둔다. 기존 로고를 pwa/icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png로 렌더링하며 새 로고를 생성하지 않는다. maskable 로고는 중앙 안전 영역 안에 둔다. root layout에 manifest·Apple touch icon·applicationName·themeColor를 연결한다.

## 클라이언트

pwa-install 컴포넌트는 효과 안에서 서비스 워커를 등록한다. navigator.install을 감지하고, 미지원 시 브라우저가 보내는 beforeinstallprompt를 한 번만 소비한다. 클릭 핸들러에서 즉시 설치를 요청하고, 취소는 오류로 취급하지 않는다. standalone에서는 설치 버튼을 숨기고 지원되는 설치 수단이 없으면 작동하지 않는 버튼을 표시하지 않는다. 브라우저 기본 설치 메뉴는 계속 사용할 수 있다.

## 캐시와 보안

sw.js는 오프라인 정적 안내와 네 개 아이콘만 install 단계에서 저장한다. 같은 origin의 GET 탐색은 network-only이며 연결 실패 시에만 offline.html을 표시한다. POST·API·교차 origin·RSC·개인별 HTML을 저장하지 않는다. 활성화 시 현재 앱 접두사의 구버전 캐시만 정리한다. sw.js는 no-store/no-cache 및 / scope 헤더를 사용한다. 인증 middleware가 있는 앱은 PWA 정적 자산을 인증 갱신에서 제외한다.

## 검증과 배포

manifest 필드·PNG 크기·불투명 배경·maskable 여백·서비스 워커 캐시 허용 목록을 검사한다. 타입·린트·빌드 및 저장소 필수 CI를 실행하고, 브라우저에서 manifest 링크·워커 제어·연결 실패 안내·업무 캐시 부재를 확인한다. PR과 Git 배포를 사용하고 중복 수동 배포를 생성하지 않는다. 운영 자산의 MIME·캐시 헤더·아이콘·manifest 및 기존 온라인 응답을 확인한다.

## 근거

[Next.js PWA](https://nextjs.org/docs/app/guides/progressive-web-apps), [MDN 설치 조건](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), modern-web-guidance install-web-app.
