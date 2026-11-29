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
