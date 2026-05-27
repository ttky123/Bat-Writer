# ⚡ 빠른 빌드 가이드

## 🚀 5분 안에 설치 파일 만들기

### Windows 설치 파일 (.exe)

```bash
# 1. 의존성 설치
cd frontend
npm install

# 2. 백엔드 JAR 복사 (이미 빌드되어 있다면)
mkdir -p electron/backend
cp ../target/*.jar electron/backend/

# 3. Windows 설치 파일 빌드
npm run build:win
```

**결과:** `frontend/release/Word Clone Setup 1.0.0.exe`

---

### macOS DMG 파일 (.dmg)

```bash
# 1. 의존성 설치
cd frontend
npm install

# 2. 백엔드 JAR 복사
mkdir -p electron/backend
cp ../target/*.jar electron/backend/

# 3. macOS DMG 빌드 (macOS에서만 가능)
npm run build:mac
```

**결과:** `frontend/release/Word Clone-1.0.0.dmg`

---

## 📦 전체 빌드 과정 (처음부터)

```bash
# 1. 백엔드 빌드
mvn clean package

# 2. JAR 복사
mkdir -p frontend/electron/backend
cp target/*.jar frontend/electron/backend/

# 3. 프론트엔드로 이동
cd frontend

# 4. 의존성 설치
npm install

# 5. 원하는 플랫폼 빌드
npm run build:win      # Windows
npm run build:mac      # macOS
npm run build:linux    # Linux
npm run build:all      # 모두
```

---

## 🤖 GitHub Actions로 자동 빌드

1. **Git 태그 생성:**
```bash
git tag v1.0.0
git push origin v1.0.0
```

2. **GitHub Actions 자동 실행:**
   - Windows, macOS, Linux 설치 파일이 자동으로 빌드됩니다
   - GitHub Release가 자동으로 생성됩니다
   - 설치 파일들이 Release에 첨부됩니다

3. **Release 확인:**
   - https://github.com/ttky123/word-clone/releases

---

## ⚠️ 중요 사항

### Windows 빌드
- ✅ Windows, macOS, Linux 어디서나 가능
- 크로스 플랫폼 빌드를 위해 Wine 필요 (macOS/Linux)

### macOS 빌드
- ⚠️ **macOS에서만 가능**
- Intel & Apple Silicon 지원
- 코드 서명 없이도 빌드 가능 (보안 경고 발생)

### Linux 빌드
- ✅ 모든 OS에서 가능
- AppImage, deb, rpm 생성

---

## 🎯 빌드 결과물

### Windows
- `Word Clone Setup 1.0.0.exe` - 설치 파일
- `Word Clone 1.0.0.exe` - Portable 버전

### macOS
- `Word Clone-1.0.0.dmg` - DMG 설치 파일
- `Word Clone-1.0.0-mac.zip` - ZIP 압축

### Linux
- `Word Clone-1.0.0.AppImage` - AppImage
- `word-clone_1.0.0_amd64.deb` - Debian 패키지
- `word-clone-1.0.0.x86_64.rpm` - RPM 패키지

---

## 🔍 문제 해결

**"Cannot find module"**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**"Backend JAR not found"**
```bash
mvn clean package
cp target/*.jar frontend/electron/backend/
```

**"Wine not found" (macOS/Linux에서 Windows 빌드 시)**
```bash
# macOS
brew install --cask wine-stable

# Ubuntu/Debian
sudo apt install wine64
```

---

더 자세한 내용은 **[BUILD_GUIDE.md](BUILD_GUIDE.md)** 참고
