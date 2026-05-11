# 괴담 KU스토랑 포춘쿠키 추첨 웹사이트

ABS 오픈스튜디오용 학번 입력 + Firebase 저장 + 관리자 추첨 웹사이트입니다.

## 1. 들어있는 기능

- 학우가 사이트에 접속해 9자리 학번 입력
- 입력된 학번은 Firebase Realtime Database에 저장
- 이미 입력된 학번은 다시 입력 불가
- 학번 입력 화면에서 관리자모드 버튼 제공
- 관리자모드는 비밀번호 입력 후 접속
- 관리자 화면에서 종 버튼 클릭 시
  - 땡 효과음
  - 두구두구 효과음
  - 그릇 열림 애니메이션
  - 포춘쿠키 열림 애니메이션
  - 랜덤 학번 공개
  - 폭죽 효과

## 2. 실행 전 준비물

컴퓨터에 아래 프로그램이 필요합니다.

- Node.js LTS 버전
- GitHub 계정
- Vercel 계정
- Firebase 프로젝트

## 3. Firebase 설정

Firebase 콘솔에서 Realtime Database를 만든 뒤, 아래 규칙을 넣어주세요.

```json
{
  "rules": {
    "participants": {
      ".read": true,
      "$studentId": {
        ".write": "!data.exists()",
        ".validate": "$studentId.matches(/^[0-9]{9}$/) && newData.hasChildren(['studentId', 'createdAt']) && newData.child('studentId').val() === $studentId && newData.child('createdAt').isNumber()"
      }
    }
  }
}
```

이 규칙은 같은 학번이 한 번만 저장되도록 막습니다.

주의: 이 프로젝트는 학교 행사 추첨용으로 만든 간단한 프론트엔드 방식입니다. 관리자 비밀번호와 데이터 읽기 권한을 완전히 보안 처리하려면 Firebase Auth 또는 서버 기능을 추가해야 합니다.

## 4. 로컬에서 실행하기

프로젝트 폴더에서 터미널을 열고 실행합니다.

```bash
npm install
npm run dev
```

브라우저에 뜨는 주소로 접속하면 됩니다. 보통 `http://localhost:5173` 입니다.

## 5. Firebase 환경변수 입력

이번 파일에는 Firebase 설정값을 이미 반영해두었습니다. 그래도 로컬에서 확실하게 실행하고 싶다면 `.env.local` 파일도 함께 들어있으니 그대로 사용하면 됩니다.

기존 방식대로 하려면 `.env.example` 파일을 복사해서 `.env.local`로 이름을 바꿉니다.

```bash
cp .env.example .env.local
```

`.env.local` 안에는 아래 값이 이미 반영되어 있습니다.

```env
VITE_FIREBASE_API_KEY=AIzaSyCygZwAaeDqXHdKo5lteN4R7dx9E1k63So
VITE_FIREBASE_AUTH_DOMAIN=absopenstudio.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://absopenstudio-default-rtdb.asia-southeast1.firebasedatabase.app
VITE_FIREBASE_PROJECT_ID=absopenstudio
VITE_FIREBASE_STORAGE_BUCKET=absopenstudio.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=815314344173
VITE_FIREBASE_APP_ID=1:815314344173:web:302823171d1d92e32914e4
```

Firebase 콘솔에서 찾는 위치:

1. Firebase 콘솔 접속
2. 프로젝트 선택
3. 왼쪽 위 톱니바퀴 > 프로젝트 설정
4. 일반 탭
5. 내 앱 > 웹 앱 SDK 설정 및 구성
6. `firebaseConfig` 값 복사

## 6. 관리자모드 접속

사이트 주소 뒤에 `/admin`을 붙이거나, 학번 입력 화면의 `관리자모드` 버튼을 누릅니다.

관리자 비밀번호는 `casslight2026*`로 설정되어 있습니다.

## 7. GitHub에 올리기

```bash
git init
git add .
git commit -m "Create ghost KU restaurant draw site"
git branch -M main
git remote add origin 본인_GitHub_레포지토리_주소
git push -u origin main
```

## 8. Vercel 배포하기

1. Vercel 접속
2. Add New > Project
3. GitHub 레포지토리 선택
4. Framework Preset이 Vite인지 확인
5. 바로 Deploy 클릭

참고: 이번 버전은 `src/firebase.js`에 Firebase 기본값을 반영해두었기 때문에 Vercel 환경변수를 따로 넣지 않아도 됩니다. 다만 나중에 설정값을 숨기거나 다른 Firebase 프로젝트로 바꾸고 싶다면 Environment Variables에 `.env.local`과 같은 값을 추가하면 됩니다.

Vercel 환경변수 이름은 아래 7개를 그대로 사용해야 합니다.

```txt
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_DATABASE_URL
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

## 9. 이미지 교체 위치

이미지는 `public/images` 폴더에 있습니다.

- `sticker-bg.png`: 첫 번째 포스터/스티커 배경
- `ghost.png`: 유령 이미지
- `fortune-reference.jpg`: 포춘쿠키 참고 이미지

같은 이름으로 파일을 교체하면 코드 수정 없이 이미지가 바뀝니다.


## 이번 수정 사항

- 관리자 화면에 표시되는 유령 이미지를 `public/images/ghost.png` 파일 기준으로 새 이미지로 교체했습니다.
- Firebase 설정값과 기존 기능은 그대로 유지했습니다.
