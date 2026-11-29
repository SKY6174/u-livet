# PWA 구현 대조

2026-11-29 · pwa-installation

- 안정된 manifest id·scope·start_url·standalone: 반영.
- 기존 로고의 192/512·maskable·Apple 아이콘: PNG 크기·경로 검증.
- manifest·Apple·theme 메타데이터: 브라우저 파싱 오류 없음.
- 설치 API 감지·한 번만 쓰는 beforeinstallprompt·취소 처리: 브라우저 테스트 통과.
- 서비스 워커: 정적 안내·아이콘 5건만 저장.
- 업무 HTML·API·POST·외부 origin 캐시 금지: 모의 요청 검사 통과.
- 연결 실패 시 오프라인 안내, 온라인 HTTP 오류 응답 유지: 검사 통과.
- script MIME·no-store·root scope 헤더: 로컬 실제 응답 확인.

설계 대조 8/8. 린트·타입 검사·프로덕션 빌드와 로컬 Chrome의 워커 제어·오프라인 안내를 검증했다. 저장소 필수 CI와 Git 운영 배포는 PR/배포 기록으로 최종 확인한다.


## 2026-11-29 설치 진입점·아이폰 안내 후속 검증

- 설계 대조: 항상 찾을 수 있는 로고 진입점, 지원 시 직접 설치, 미지원 시 실제 안내, iOS/iPad 감지, standalone 숨김을 구현했다.
- native dialog로 초점 이동·Escape·초점 복귀를 확인했다. Safari의 closedby 미지원에서도 경계 밖 pointerdown/up으로 닫힘을 확인했다.
- Chromium에서 일회용 beforeinstallprompt 취소 후 안내 재진입, appinstalled 후 숨김과 native AbortError 재시도를 확인했다.
- WebKit의 iPhone 화면에서 아이폰 안내 우선 노출, Safari 3단계·로고·스크롤 영역과 주소 복사 경로를 검증했다. iPad의 데스크톱 userAgent+touch도 확인했다.
- 린트·타입·운영 빌드가 통과했다. UC 산학협력단의 기존 내부 탐색 경고 4건은 이번 변경 파일과 무관하며 오류는 없다.
- 서비스 워커·manifest·DB·인증·업무 응답 및 기존 배포 트리거는 변경하지 않았다. UI 검증에는 로컬 빌드와 합성 환경만 사용했다.
- 핵심 사용자 흐름의 설계 차이는 발견되지 않았다. 테스트는 브라우저 에뮬레이션이며 실제 iPhone 홈 화면 설치 자체는 자동 실행하지 않았다.
