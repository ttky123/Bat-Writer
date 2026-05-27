# 📦 빌드 가이드 - Windows & macOS 설치 파일 만들기

Word Clone 앱의 설치 파일을 만드는 방법을 설명합니다.

## 📋 목차
- [사전 준비](#사전-준비)
- [빌드 스크립트](#빌드-스크립트)
- [Windows 설치 파일](#windows-설치-파일)
- [macOS DMG 파일](#macos-dmg-파일)
- [아이콘 준비](#아이콘-준비)
- [문제 해결](#문제-해결)

---

## 🔧 사전 준비

### 1. Node.js 및 의존성 설치

```bash
cd frontend

# 의존성 설치 (새로 추가된 UI 라이브러리 포함)
npm install
```

### 2. Java 백엔드 빌드

```bash
# 프로젝트 루트에서
mvn clean package
```

빌드된 JAR 파일이 `target/` 디렉토리에 생성됩니다.

### 3. 백엔드 파일을 Electron 앱에 복사

```bash
# frontend/electron 디렉토리에 backend 폴더가 있는지 확인
mkdir -p frontend/electron/backend

# JAR 파일 복사
cp target/word-clone-backend-1.0-SNAPSHOT.jar frontend/electron/backend/
```

---

## 🚀 빌드 스크립트

### 모든 플랫폼 (Windows + macOS + Linux)

```bash
cd frontend
npm run build:all
```

### Windows만 (현재 OS 상관없이)

```bash
cd frontend
npm run build:win
```

**결과물:**
- `frontend/release/Word Clone Setup 1.0.0.exe` - 설치 파일 (NSIS)
- `frontend/release/Word Clone 1.0.0.exe` - Portable 버전

### macOS만

```bash
cd frontend
npm run build:mac
```

**결과물:**
- `frontend/release/Word Clone-1.0.0.dmg` - DMG 설치 파일
- `frontend/release/Word Clone-1.0.0-mac.zip` - ZIP 압축 파일
- Intel (x64) 및 Apple Silicon (arm64) 둘 다 지원

### Linux만

```bash
cd frontend
npm run build:linux
```

**결과물:**
- `frontend/release/Word Clone-1.0.0.AppImage`
- `frontend/release/word-clone_1.0.0_amd64.deb`
- `frontend/release/word-clone-1.0.0.x86_64.rpm`

---

## 🪟 Windows 설치 파일 (.exe)

### NSIS 설치 파일 특징

- ✅ **설치 위치 선택 가능** (Program Files)
- ✅ **바탕화면 바로가기 생성**
- ✅ **시작 메뉴 등록**
- ✅ **제어판에서 제거 가능**
- ✅ **자동 업데이트 지원**

### Portable 버전

- 설치 없이 바로 실행
- USB에 담아서 다른 컴퓨터에서도 사용 가능
- 설정이 exe 파일과 같은 폴더에 저장됨

### Windows 빌드 요구사항

**크로스 플랫폼 빌드 (macOS/Linux에서 Windows 빌드):**
```bash
# Wine 설치 (macOS)
brew install --cask wine-stable

# Wine 설치 (Ubuntu/Debian)
sudo apt install wine64
```

**Windows에서 빌드:**
- 추가 설정 불필요

---

## 🍎 macOS DMG 파일

### DMG 파일 특징

- ✅ **드래그 앤 드롭으로 설치**
- ✅ **Apple Silicon (M1/M2/M3) 지원**
- ✅ **Intel Mac 지원**
- ✅ **Universal Binary** (둘 다 포함 가능)
- ✅ **커스텀 배경 이미지**

### macOS 빌드 요구사항

**macOS에서만 빌드 가능**

macOS가 아닌 환경에서는 DMG를 빌드할 수 없습니다. 대안:
1. **GitHub Actions** 사용 (무료)
2. **클라우드 macOS VM** 사용
3. **macOS 실제 장비**에서 빌드

### 코드 서명 (선택사항)

```bash
# Apple Developer 계정 필요
export APPLE_ID="your-email@example.com"
export APPLE_ID_PASSWORD="app-specific-password"
export CSC_LINK="/path/to/certificate.p12"
export CSC_KEY_PASSWORD="certificate-password"

npm run build:mac
```

코드 서명 없이도 빌드는 가능하지만, 사용자가 설치 시 보안 경고를 받게 됩니다.

---

## 🎨 아이콘 준비

### 필요한 아이콘 파일

```
frontend/build/
├── icon.icns          # macOS 아이콘
├── icon.ico           # Windows 아이콘
├── icons/             # Linux 아이콘 (여러 크기)
│   ├── 16x16.png
│   ├── 32x32.png
│   ├── 48x48.png
│   ├── 64x64.png
│   ├── 128x128.png
│   ├── 256x256.png
│   └── 512x512.png
├── background.png     # DMG 배경 (540x380)
├── installerHeader.bmp    # Windows 설치 헤더 (150x57)
└── installerSidebar.bmp   # Windows 설치 사이드바 (164x314)
```

### 아이콘 생성 방법

#### 1. 원본 이미지 준비 (1024x1024 PNG)

#### 2. macOS 아이콘 (.icns) 생성

```bash
# macOS에서
mkdir icon.iconset
sips -z 16 16     icon-1024.png --out icon.iconset/icon_16x16.png
sips -z 32 32     icon-1024.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32     icon-1024.png --out icon.iconset/icon_32x32.png
sips -z 64 64     icon-1024.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128   icon-1024.png --out icon.iconset/icon_128x128.png
sips -z 256 256   icon-1024.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256   icon-1024.png --out icon.iconset/icon_256x256.png
sips -z 512 512   icon-1024.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512   icon-1024.png --out icon.iconset/icon_512x512.png
sips -z 1024 1024 icon-1024.png --out icon.iconset/icon_512x512@2x.png

iconutil -c icns icon.iconset -o frontend/build/icon.icns
```

#### 3. Windows 아이콘 (.ico) 생성

온라인 도구 사용:
- https://convertio.co/png-ico/
- https://www.icoconverter.com/

또는 ImageMagick:
```bash
convert icon-1024.png -define icon:auto-resize=256,128,64,48,32,16 frontend/build/icon.ico
```

#### 4. Linux 아이콘 생성

```bash
mkdir -p frontend/build/icons
for size in 16 32 48 64 128 256 512; do
  sips -z $size $size icon-1024.png --out frontend/build/icons/${size}x${size}.png
done
```

---

## 🔨 상세 빌드 과정

### 1. 프론트엔드 빌드

```bash
cd frontend
npm run build
```

이렇게 하면 `frontend/dist/` 디렉토리에 최적화된 정적 파일들이 생성됩니다.

### 2. Electron Builder 실행

```bash
# Windows 설치 파일
npm run build:win

# macOS DMG
npm run build:mac
```

### 3. 빌드 결과 확인

```bash
ls -lh frontend/release/
```

출력 예시:
```
Word Clone Setup 1.0.0.exe        # Windows 설치 파일 (NSIS)
Word Clone 1.0.0.exe              # Windows Portable
Word Clone-1.0.0.dmg              # macOS DMG
Word Clone-1.0.0-mac.zip          # macOS ZIP
Word Clone-1.0.0.AppImage         # Linux AppImage
```

---

## ⚙️ 고급 설정

### 자동 업데이트 설정

`package.json`에 추가:

```json
"build": {
  "publish": {
    "provider": "github",
    "owner": "ttky123",
    "repo": "word-clone"
  }
}
```

### 코드 서명 설정 (macOS)

`frontend/build/entitlements.mac.plist` 생성:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
</dict>
</plist>
```

### Windows 라이선스 파일

`frontend/LICENSE.txt` 생성:

```
MIT License

Copyright (c) 2024 Word Clone Team

Permission is hereby granted, free of charge...
```

---

## 🐛 문제 해결

### 문제: "Cannot find module 'electron'"

**해결:**
```bash
cd frontend
npm install
```

### 문제: Windows 빌드 시 "wine not found"

**해결 (macOS):**
```bash
brew install --cask wine-stable
```

**해결 (Linux):**
```bash
sudo apt install wine64
```

### 문제: macOS DMG 빌드 시 "Only macOS can build DMG"

**해결:**
- macOS 장비에서 빌드하거나
- GitHub Actions 사용

### 문제: "Application not signed" 경고

**임시 해결 (사용자):**
- macOS: "시스템 환경설정 > 보안 및 개인 정보 보호"에서 "확인 없이 열기"
- Windows: "자세한 정보 > 실행" 클릭

**영구 해결:**
- Apple Developer 계정으로 코드 서명
- Windows: Code Signing Certificate 구매

---

## 🚢 배포 체크리스트

- [ ] 버전 번호 업데이트 (`package.json`)
- [ ] CHANGELOG 작성
- [ ] 백엔드 JAR 파일 최신 버전으로 업데이트
- [ ] 프론트엔드 빌드 (`npm run build`)
- [ ] Windows 설치 파일 빌드 및 테스트
- [ ] macOS DMG 빌드 및 테스트
- [ ] 아이콘 및 스플래시 이미지 확인
- [ ] 라이선스 파일 포함 확인
- [ ] GitHub Release 생성
- [ ] 설치 파일 업로드

---

## 📚 추가 자료

- [Electron Builder 공식 문서](https://www.electron.build/)
- [코드 서명 가이드](https://www.electron.build/code-signing)
- [macOS 공증 가이드](https://kilianvalkhof.com/2019/electron/notarizing-your-electron-application/)
- [Windows 코드 서명](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool)

---

**Happy Building! 🎉**
