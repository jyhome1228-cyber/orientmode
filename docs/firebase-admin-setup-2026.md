# ORIENTIVE Firebase 관리자·문의·방문 통계 설정
2026년 12월 16일 기준. 사이트: https://orientive.co.kr/ (GitHub Pages)

## 적용 구조
- 관리자: https://orientive.co.kr/admin/
- 로그인: Firebase Authentication (이메일/비밀번호), 이메일 인증 + Firestore `admins/{uid}` 활성 권한 확인
- 문의: https://orientive.co.kr/contact/ → Firebase App Check 보호 Callable Function `submitInquiry` → Firestore `inquiries` → 관리자 실시간 목록
- 방문: 공통 navigation.js → 익명 탭 세션 → App Check 보호 Callable Function `recordVisit` → Firestore `visit_stats`(한국시간 일/주/월)
- 통계: 일별 최근 14일, 주별 최근 12주, 월별 최근 12개월, 최근 30일 유입·인기 페이지
- 기존 네이비·화이트·회색 관리자 UI 유지. DB가 비어 있거나 아직 연결되지 않으면 `—` 표시. 사용자 수치 임의 생성 금지.
- Firebase 설정 전에는 기존 문의 이메일 작성 방식이 계속 동작하고 새 기능은 비활성 상태입니다.

## 1. Firebase 콘솔 생성
1. https://console.firebase.google.com/ → 프로젝트 추가 (새 프로젝트 또는 기존 프로젝트 선택).
2. 프로젝트 설정 → **웹 앱 추가**(</>) → 앱 별칭 예: `orientive-web`.
3. 웹 앱에 표시된 `firebaseConfig`를 복사한 다음 `assets/js/firebase-config-2026.js`의 웹용 공개 필드 `apiKey, authDomain, projectId, appId, messagingSenderId, measurementId`만 입력합니다.
4. Authentication → Sign-in method → **이메일/비밀번호** 활성화. Authorized domains에 `orientive.co.kr` 추가.
5. Firestore Database 생성(프로덕션 모드). 보안 규칙은 `firestore.rules`를 배포한 뒤 운영합니다.
6. Authentication → Users에서 관리자 이메일 사용자를 생성하고 **이메일 확인 완료** 상태를 확인합니다.
7. 생성된 사용자의 UID를 확인하여 Firestore 콘솔에서 `admins/{UID}` 문서를 **직접** 생성합니다. 문서 필드: `active` (boolean) = `true`. 비밀번호를 Firestore에 저장하지 않습니다.

## 2. App Check (스팸·자동 요청 방지)
1. Google Cloud 콘솔에서 reCAPTCHA Enterprise **Web score-based** 키 생성. 도메인 `orientive.co.kr` 등록.
2. Firebase 콘솔 → Security → App Check → 웹 앱 등록 → Enterprise 키 연결.
3. 앱 체크 공개 사이트 키를 `assets/js/firebase-config-2026.js`의 `appCheckSiteKey`에 입력합니다.
4. Callable Functions에는 서버 측 `enforceAppCheck:true` 설정을 적용해 두었습니다.
5. 정식 도메인에서 실제 문의와 방문이 접수되는지 검수하고, 필요한 App Check 적용 여부와 오류 비율을 확인합니다.

## 3. Cloud Functions 배포
Cloud Functions는 Firebase **Blaze 종량제 요금제**가 필요할 수 있으므로 청구 계정 및 예산 알림을 확인합니다.
CLI가 연결된 컴퓨터나 CI에서 Node.js 22를 사용합니다.

```bash
npm install -g firebase-tools
firebase login
firebase use --add
cd functions
npm install
cd ..
firebase functions:secrets:set ORIENTIVE_VISITOR_SECRET
firebase deploy --only firestore:rules,functions
```

- 위 비밀값은 32자 이상 난수로 생성합니다. 명령을 실행하면 CLI가 입력을 요청합니다.
- `functions/index.js`는 `asia-northeast3`(서울) 리전으로 배포되며 홈페이지는 GitHub Pages에 그대로 유지합니다.
- Firebase 서비스 계정 JSON, 관리자 비밀번호, Cloud Functions 비밀값을 GitHub/채팅/웹 설정에 입력하지 않습니다.
- 추가 보안 정책(요청 제한, 모니터링, 예산 알림)을 Cloud Console에서 설정합니다.

## 4. Firestore 보안
`firestore.rules`:
- `admins/{UID}`: 본인 계정만 조회. 관리자 등록/변경은 콘솔에서만.
- `inquiries`: 활성 관리자만 읽기 및 처리 상태·메모 수정. 일반 웹 사용자는 직접 읽거나 쓸 수 없음.
- `visit_stats`: 관리자만 읽기. 클라이언트 쓰기 불가.
- `visit_markers`: 웹 클라이언트 접근 불가.
- 문의 접수와 방문 이벤트는 Cloud Functions가 검증 후 기록합니다.

**주의:** Firestore 콘솔에서 임시로 `allow read, write: if true;` 같은 전체 공개 규칙을 적용하지 마세요.

## 5. 실제 연결 점검
- 홈페이지 일반 페이지에 접속한 뒤 `visit_stats/day_YYYY-MM-DD` 문서에서 방문 세션과 페이지 조회 확인.
- 같은 브라우저 탭에서 여러 페이지 방문: 조회 수는 증가하지만 같은 기간의 방문 세션은 중복 증가하지 않는지 확인.
- 관리자 로그인 후 오늘/주간/월간 수치와 최근 14일·12주·12개월 그래프 확인.
- 문의 폼 테스트 접수 1건 → `inquiries` 컬렉션과 /admin 문의 목록 자동 반영.
- 문의 상태를 신규 → 상담 중 → 완료로 바꾼 후 새로고침해 유지되는지 확인.
- 비승인 UID 및 로그아웃 상태에서 문의 조회 거부 확인.
- 모바일 360·390·768px 화면과 CSV 내보내기 테스트.
- 실패 시 기존 이메일 발송 대체 경로 유지 여부 확인.

## 6. 개인정보 및 운영
- 문의: 담당자 성함·연락처·이메일·숙소명·문의 내용을 수집합니다. 실제 Firebase 저장을 켜기 전 반드시 `privacy/index.html`의 처리 방법, 보유기간, 위탁·국외이전 정보를 실제 계약과 서비스 지역에 맞게 수정하십시오.
- 방문: IP 주소/전체 유입 URL/사용자 에이전트는 별도 저장하지 않습니다. 익명 탭별 세션 식별자는 서버에서 비밀키 기반 해시로 변환합니다. 실제 고유 인원과 방문 세션은 다릅니다.
- `visit_markers` 장기 보관 관리를 위해 Firestore 콘솔에서 `visit_markers` 컬렉션의 `expiresAt` 필드에 TTL 정책을 활성화하세요(400일 후 자동 삭제). 필요하면 방문 집계 요약의 보관기간도 별도로 정합니다.
- 서버 함수는 호출 및 Firestore 읽기/쓰기 비용이 발생할 수 있습니다.
- Firebase 사용량이 늘면 방문 통계 집계 데이터 구조와 보존 기간을 조정합니다.

## GitHub 파일
- `admin/index.html`, `assets/js/admin-console-2026.js` (관리자)
- `assets/js/firebase-config-2026.js` (공개 웹 설정)
- `assets/js/firebase-client-2026.js` (SDK)
- `assets/js/firebase-contact-2026.js`, `assets/js/firebase-visitor-2026.js`
- `functions/index.js`, `functions/package.json`, `firestore.rules`, `firebase.json`

## 현재 제한
Firebase 프로젝트의 실제 설정·관리자 UID·보안 규칙 배포·함수 배포는 아직 이루어지지 않았습니다. GitHub 커밋과 실제 Firebase 접수 개시는 다릅니다. Firebase 설정 입력 및 위 테스트를 마친 이후에만 관리자 운영을 시작할 수 있습니다.
