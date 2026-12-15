# ORIENTIVE 문의 접수 백엔드 준비

**현재 운영:** orientive.co.kr은 GitHub Pages 정적 사이트로, 이 코드만 커밋해도 자동 접수되지 않습니다. 기존 이메일 앱 직접 발송 방식이 유지됩니다.

## 서비스 설정이 승인되면
1. 개인정보 처리방침, 보관 기간, 삭제 절차, 외부 서비스 사용 조건을 확정합니다.
2. 별도 Supabase 프로젝트에 `supabase/schema.sql` 적용. Row Level Security 및 권한 확인.
3. Vercel Functions로 `api/inquiries.js` 배포 후 서버 전용 환경변수 설정:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (서버 전용 JWT, 브라우저 노출 금지)
   - `TURNSTILE_SECRET_KEY` (서버 전용)
   - `RESEND_API_KEY` (서버 전용, 알림 설정 시)
   - `ORIENTIVE_NOTIFICATION_FROM` (인증된 발신 주소)
4. Cloudflare Turnstile에 orientive.co.kr 등록 후 공개 사이트 키 발급.
5. 실제 API 도메인, Turnstile 사이트 키를 프런트 설정에 넣고 검증 성공 후에만 자동 접수 버튼 활성화.
6. 서버에 저장 성공 시에만 접수 완료를 알립니다. 메일 알림에 실패하더라도 DB 저장이 성공했으면 알림만 pending으로 기록합니다.
7. 운영 전 한 건의 테스트 접수·관리자 조회·오류·스팸 차단·삭제를 검증합니다.

## API
POST /api/inquiries, Content-Type application/json, Origin https://orientive.co.kr.
무료 진단/일반 상담/견적 요청, 담당자 이름/연락처/이메일, 숙소명, 문의 내용 등과 Turnstile 토큰 전달.
저장 성공: HTTP 201, JSON `{"ok":true,"id":"...","notification":"sent|pending"}`.
유효하지 않은 요청과 서버 미설정: 400/403/413/415/503. 어떤 비밀키도 GitHub에 커밋 금지.
GitHub Pages는 서버 코드를 실행하지 않습니다. 서버 연결 전 자동 접수로 안내하면 안 됩니다.
관리자 대시보드와 자동 보관기간 삭제, 재전송 중복제거, 지속적인 속도 제한은 아직 미구현입니다.

## 2026-12-15 신청 정보 확장
- 운영 주체/사업자명 및 사업자등록번호는 선택사항입니다. 개인 운영자는 입력하지 않아도 됩니다.
- 여섯 가지 사업 중 관심 분야를 선택해 문의할 수 있습니다. 사이트 기본 문의는 여전히 이메일 앱에서 직접 발송하는 방식입니다.
- 실제 자동 접수 서버로 전환하려면 갱신된 `supabase/schema.sql`의 추가 필드를 먼저 적용하고 개인정보 처리 고지를 검토해야 합니다.
- 회원·제휴 예약관리 기능은 다른 시설에 자동 제공되는 서비스로 표기하지 않습니다. 사업 조건과 운영 가능 범위를 개별 확인해야 합니다.
