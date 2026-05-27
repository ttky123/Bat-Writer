# 🌙 Nightly Builds - 자동 빌드 시스템

main 브랜치에 push할 때마다 자동으로 portable 버전이 빌드됩니다.

## 🚀 자동 빌드 시스템

### 작동 방식

1. **main 브랜치에 push** → GitHub Actions 자동 실행
2. **버전 자동 생성** → `년.월.빌드넘버` (예: 2024.5.123)
3. **빌드 실행** → Windows + macOS portable 버전
4. **자동 배포** → GitHub Releases의 "nightly" 태그로 업로드

---

## 📦 다운로드

### 최신 Nightly Build 다운로드:

**🔗 https://github.com/ttky123/word-clone/releases/tag/nightly**

항상 최신 버전이 이 링크에 있습니다.

### 포함된 파일:

**Windows:**
- `WordClone-2024.5.123-build123-Windows-Portable.exe`
  - 설치 없이 바로 실행
  - USB에 넣어서 이동 가능
  - 설정이 exe와 같은 폴더에 저장

**macOS:**
- `WordClone-2024.5.123-build123-macOS-Portable.zip`
  - Intel Mac + Apple Silicon 지원
  - 압축 해제 후 바로 실행
  - Applications 폴더로 옮기기 가능

---

## 🔢 버전 관리 시스템

### 자동 버저닝

**형식:** `년.월.빌드넘버`

**예시:**
- `2024.5.1` - 2024년 5월의 첫 번째 빌드
- `2024.5.123` - 2024년 5월의 123번째 빌드
- `2024.12.500` - 2024년 12월의 500번째 빌드

**빌드 넘버:**
- Git 커밋 카운트로 자동 생성
- 절대 중복되지 않음
- 항상 증가함

### 버전 확인 방법

```bash
# GitHub API로 확인
curl -s https://api.github.com/repos/ttky123/word-clone/releases/tags/nightly | jq -r '.name'

# 출력 예시: "🌙 Nightly Build - 2024.5.123"
```

---

## 🛠️ 개발자를 위한 가이드

### 로컬에서 빌드 트리거

```bash
# 1. 변경사항 커밋
git add .
git commit -m "feat: Add new feature"

# 2. main 브랜치에 push
git push origin main

# 3. GitHub Actions 자동 실행
# https://github.com/ttky123/word-clone/actions 에서 확인
```

### 수동으로 빌드 실행

1. GitHub 저장소 방문
2. **Actions** 탭 클릭
3. **Build Portable Apps (Auto-version)** 선택
4. **Run workflow** → **Run workflow** 클릭

---

## 📊 빌드 상태 확인

### GitHub Actions 페이지:
https://github.com/ttky123/word-clone/actions

### 빌드 성공 시:
- ✅ Windows portable 빌드 완료
- ✅ macOS portable 빌드 완료
- ✅ Nightly release 업데이트됨

### 빌드 실패 시:
- ❌ 로그 확인하여 문제 해결
- 대부분의 경우: 의존성 문제, 코드 오류

---

## 🎯 Stable vs Nightly

### Nightly Build (자동)
- 📍 **태그:** `nightly`
- 🔄 **업데이트:** 매 push마다
- ⚡ **특징:** 최신 기능, 테스트 중
- ⚠️ **안정성:** 불안정할 수 있음
- 📦 **타입:** Portable만

### Stable Release (수동)
- 📍 **태그:** `v1.0.0`, `v1.1.0` 등
- 🔄 **업데이트:** 수동으로 태그 생성 시
- ⚡ **특징:** 검증된 기능만
- ✅ **안정성:** 안정적
- 📦 **타입:** Installer + Portable

---

## 🔧 Workflow 설정

### Trigger 조건

```yaml
on:
  push:
    branches:
      - main          # main 브랜치 push 시
  workflow_dispatch:  # 수동 실행
```

### 빌드 단계

1. **버전 생성**
   - Git 히스토리에서 빌드 넘버 계산
   - 날짜 기반 버전 생성

2. **백엔드 빌드**
   - Maven으로 JAR 빌드
   - Artifact로 업로드

3. **Windows Portable**
   - package.json 버전 업데이트
   - Vite 빌드
   - Electron Builder로 portable exe 생성

4. **macOS Portable**
   - package.json 버전 업데이트
   - Vite 빌드
   - Electron Builder로 zip 생성

5. **Nightly Release**
   - 이전 nightly 삭제
   - 새 nightly release 생성
   - 모든 파일 업로드

---

## 💡 사용 팁

### 최신 버전 자동 확인

```bash
#!/bin/bash
# download-latest.sh

REPO="ttky123/word-clone"
PLATFORM="Windows"  # 또는 "macOS"

# 최신 portable 다운로드
curl -s "https://api.github.com/repos/$REPO/releases/tags/nightly" \
  | jq -r ".assets[] | select(.name | contains(\"$PLATFORM-Portable\")) | .browser_download_url" \
  | xargs curl -L -o "WordClone-Latest-$PLATFORM.$([ "$PLATFORM" = "Windows" ] && echo exe || echo zip)"

echo "✅ Downloaded latest $PLATFORM portable build"
```

### 특정 빌드 보관

```bash
# Nightly는 항상 덮어쓰이므로 중요한 버전은 따로 보관
cp WordClone-2024.5.123-Windows-Portable.exe backups/
```

---

## 📈 빌드 히스토리

### 확인 방법

```bash
# 최근 10개 빌드 확인
git log --oneline -10

# 특정 커밋의 빌드 넘버 확인
git rev-list --count HEAD
```

### 빌드 로그

- **GitHub Actions**: https://github.com/ttky123/word-clone/actions
- **각 빌드**: 클릭하여 상세 로그 확인
- **Artifacts**: 30일간 보관됨

---

## 🚨 문제 해결

### "Nightly release not found"

**원인:** 첫 push 후 아직 빌드가 완료되지 않음

**해결:**
- GitHub Actions 페이지에서 빌드 완료 대기
- 약 5-10분 소요

### "Build failed"

**일반적인 원인:**
1. **백엔드 빌드 실패** → Maven 로그 확인
2. **프론트엔드 빌드 실패** → Vite 로그 확인
3. **의존성 문제** → package.json 확인

**해결:**
- Actions 탭에서 실패한 step의 로그 확인
- 로컬에서 빌드 테스트: `npm run build`

### "Version conflict"

**원인:** 수동으로 버전을 변경한 경우

**해결:**
- workflow가 자동으로 버전 관리하므로 package.json의 version을 수동 변경하지 마세요
- 자동 버저닝 시스템이 덮어씁니다

---

## 📝 Changelog 자동 생성

빌드마다 자동으로 최신 커밋 메시지가 release notes에 포함됩니다.

### 좋은 커밋 메시지 작성:

```bash
# 기능 추가
git commit -m "feat: Add dark mode support"

# 버그 수정
git commit -m "fix: Resolve table cell merge issue"

# UI 개선
git commit -m "ui: Improve dialog animations"

# 문서
git commit -m "docs: Update build guide"
```

---

## 🎉 결론

**main에 push만 하면:**
1. ✅ 자동 버전 생성
2. ✅ Windows portable 빌드
3. ✅ macOS portable 빌드
4. ✅ Nightly release 업데이트
5. ✅ 다운로드 링크 항상 최신

**아무것도 신경 쓸 필요 없이 자동으로 진행됩니다!** 🚀
