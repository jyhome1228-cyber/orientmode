# ORIENTIVE 관리자 및 방문 분석 연동 가이드 (2026-12-16)

## 현재 상태
관리자 대시보드, 문의 목록·상태 변경·메모·CSV, 일간/주간/월간 방문 차트, 데이터 API와 SQL을 작성했습니다. **실제 문의 저장과 방문자 집계는 아직 서버에 연결되지 않았습니다.** 빈 상태의 관리자 화면은 공개 검토용이며 가짜 수치를 표시하지 않습니다.

현재 orientive.co.kr은 GitHub Pages 정적 호스팅이므로 /api/*.js는 실행되지 않습니다. Vercel Node Functions와 Supabase 프로젝트를 별도로 연결해야 합니다.

## 운영 설정
1. Supabase 프로젝트를 만든 뒤 SQL Editor에서 supabase/schema.sql을 실행합니다. 기존 orientive_inquiries 테이블은 삭제하지 않고 확장됩니다.
2. Supabase Auth에서 이메일 확인이 완료된 관리자 사용자를 초대합니다. 관리자 비밀번호는 코드에 입력하지 않습니다.
3. Vercel에 GitHub 저장소 기반 API 프로젝트를 생성하고 다음 환경변수를 **서버에만** 등록합니다.
   - SUPABASE_URL (https://프로젝트.supabase.co)
   - SUPABASE_ANON_KEY (공개용 anon 키)
   - SUPABASE_SERVICE_ROLE_KEY (서버 전용 비밀키)
   - ORIENTIVE_ADMIN_EMAILS (관리자 이메일, 쉼표 구분)
   - ORIENTIVE_VISITOR_SALT (32자 이상 무작위 비밀값)
   - TURNSTILE_SECRET_KEY (서버용 Turnstile 키)
   - 선택: RESEND_API_KEY, ORIENTIVE_NOTIFICATION_FROM (문의 알림용)
4. **공개용 설정만** assets/js/admin-config.js에 입력합니다.
   - ORIENTIVE_ADMIN_API_BASE = 'https://API_도메인' (맨 뒤 /api 없이)
   - ORIENTIVE_SUPABASE_URL, ORIENTIVE_SUPABASE_ANON_KEY
5. 자사 사이트에서 실제 방문을 기록하려면 assets/js/site-visitor-config.js의 ORIENTIVE_VISIT_API_URL을 'https://API_도메인/api/visits'로 설정합니다.
6. 문의 자동 접수는 assets/js/contact-api-config.js의 ORIENTIVE_CONTACT_API_URL 및 ORIENTIVE_TURNSTILE_SITE_KEY를 서버 배포 이후에 설정합니다.
7. 개인정보 처리방침, 수집 목적, 위탁 처리 및 보관 기간을 확인하고 방문 이벤트의 외부 속도 제한(WAF)을 적용합니다. 월 1회 orientive_prune_visits() 실행 예약으로 13개월 전 익명 기록을 정리합니다.

비밀키(SUPABASE_SERVICE_ROLE_KEY, TURNSTILE_SECRET_KEY, VISITOR_SALT)는 GitHub·브라우저·채팅에 적으면 안 됩니다.

## 관리자 사용 흐름
- /admin/에서 승인된 Supabase Auth 관리자 계정으로 로그인
- 대시보드: 오늘, 이번 주(월요일~), 이번 달(1일~) 방문 세션 + 신규 문의
- 방문 분석: 일간 최근 14일 / 주간 12주 / 월간 12개월
- 인기 페이지·검색/직접/소셜/추천 유입(최근 30일)
- 문의 관리: 최신 500건, 검색, 상태 변경, 내부 메모, CSV 내보내기

방문 세션은 브라우저 탭별 익명 세션입니다. 고유한 사람 수를 의미하지 않으며, 원본 IP/URL 쿼리/전체 referrer URL은 저장하지 않습니다. GPC/DNT 신호가 있으면 추적하지 않습니다. 데이터는 설치 이후부터 축적되며 과거의 방문 기록은 복구되지 않습니다.

## 최종 점검
- 일반 홈페이지 방문 시 문의/방문 로그 수집이 되는지 확인
- 로그인 실패, 비승인 계정 403, 비밀키 노출 방지, 관리자만 문의 열람 가능 여부 확인
- 실제 문의 1건 접수 → DB 저장 → 관리자에서 조회·메모·상태 변경·새로고침 유지 확인
- 일/주/월 집계가 한국 시간 기준인지, 페이지·유입 통계의 빈 구간이 0으로 나타나는지 확인
- 모바일, 태블릿, CSV 내보내기, 로그아웃 및 API 오류 처리 확인
- 브라우저의 이메일 작성 화면만 열리는 것과 서버 자동 접수는 다릅니다. 자동 접수 연결 전 기존 이메일 발송 안내는 유지합니다.

## 파일
관리자 HTML: admin/index.html
스타일: assets/css/admin-console-2026.css
관리자 JS: assets/js/admin-console-2026.js
공개 설정: assets/js/admin-config.js, assets/js/site-visitor-config.js
방문 추적: assets/js/site-visitor-tracker.js, assets/js/navigation.js
API: api/admin.js, api/visits.js, api/inquiries.js
데이터베이스: supabase/schema.sql

운영용 연결과 검증 전에는 관리자 화면을 실제 실시간 데이터 시스템으로 안내하지 마세요.
