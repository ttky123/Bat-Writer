# Word Clone - Professional DOCX Editor

[![Nightly Build](https://github.com/ttky123/word-clone/actions/workflows/build-portable.yml/badge.svg)](https://github.com/ttky123/word-clone/actions/workflows/build-portable.yml)
[![Latest Release](https://img.shields.io/github/v/release/ttky123/word-clone?include_prereleases&label=nightly)](https://github.com/ttky123/word-clone/releases/tag/nightly)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

MS Word 및 Google Docs와 완벽히 호환되는 데스크톱 DOCX 편집 프로그램입니다.

## 📥 다운로드

### 🌙 Nightly Builds (최신 버전)
**자동 빌드 - main 브랜치에 push할 때마다 업데이트됩니다.**

| Platform | Download | 특징 |
|----------|----------|------|
| 🪟 **Windows** | [WordClone-Portable.exe](https://github.com/ttky123/word-clone/releases/download/nightly/WordClone-Windows-Portable.exe) | 설치 없이 바로 실행 |
| 🍎 **macOS** | [WordClone-Portable.zip](https://github.com/ttky123/word-clone/releases/download/nightly/WordClone-macOS-Portable.zip) | Intel + Apple Silicon |

> 💡 **Nightly 빌드란?** 개발 중인 최신 기능이 포함된 자동 빌드입니다. 
> 상세 정보: [NIGHTLY_BUILDS.md](NIGHTLY_BUILDS.md)

### 📦 Stable Releases
안정화된 버전은 [Releases 페이지](https://github.com/ttky123/word-clone/releases)에서 다운로드하세요.

---

## 🎯 주요 기능

### 📄 문서 관리
- ✅ **완벽한 DOCX 호환성**: Apache POI를 사용한 MS Word/Google Docs 완벽 호환
- ✅ **네트워크 완전 독립**: stdin/stdout IPC 통신으로 네트워크 스택 불필요
- ✅ **순수 오프라인 동작**: MS Word처럼 네트워크 어댑터 없이 동작
- ✅ **자동 저장 지원**: Ctrl+S로 빠른 저장

### ✏️ 텍스트 편집
- ✅ **기본 포맷팅**: 볼드, 이탤릭, 밑줄, 취소선
- ✅ **폰트 스타일**: 다양한 폰트 패밀리 (Arial, Times New Roman, Calibri 등)
- ✅ **폰트 크기**: 8pt ~ 72pt 자유 조절
- ✅ **색상**: 텍스트 색상 및 배경색 (하이라이트)
- ✅ **단락 포맷팅**: 좌/중/우/양쪽 정렬, 들여쓰기, 줄 간격
- ✅ **목록**: 순서 있는 목록/순서 없는 목록, 중첩 지원
- ✅ **하이퍼링크**: URL 링크 삽입 및 편집

### 📊 표 (Table) 편집
- ✅ **표 삽입**: 행/열 개수 지정하여 표 생성
- ✅ **행/열 추가/삭제**: 우클릭 컨텍스트 메뉴
- ✅ **셀 선택**: Excel 스타일 (클릭, Ctrl+클릭, Shift+클릭)
- ✅ **셀 병합**: 직사각형 영역 병합, colspan/rowspan 지원
- ✅ **셀 분할**: 병합된 셀 완전 복원
- ✅ **셀 편집**: 직접 타이핑, 포맷팅 적용
- ✅ **셀 하이라이팅**: 선택된 셀 파란색 테두리 및 배경

### 🖼️ 이미지
- ✅ **이미지 삽입**: 파일 업로드 또는 URL 입력
- ✅ **크기 조정**: 너비/높이 입력, 비율 유지 옵션
- ✅ **이미지 프리뷰**: 삽입 전 미리보기
- ✅ **지원 포맷**: PNG, JPEG, GIF, BMP
- ✅ **표 내 이미지**: 표 셀 안에 이미지 삽입 지원

### 📃 페이지 레이아웃
- ✅ **페이지 크기**: A4, Letter, Legal, A5, B5, Executive, 커스텀
- ✅ **페이지 방향**: 세로/가로
- ✅ **여백 설정**: 상/하/좌/우 여백 조절
- ✅ **실시간 프리뷰**: 페이지 및 여백 시각화

### 📑 머리글/바닥글
- ✅ **머리글/바닥글 편집**: 텍스트 입력 및 정렬
- ✅ **페이지 번호**: {PAGE}, {NUMPAGES} 필드 지원
- ✅ **정렬 옵션**: 좌/중/우 정렬

### 🔍 찾기 및 바꾸기
- ✅ **텍스트 찾기**: 실시간 하이라이트
- ✅ **텍스트 바꾸기**: 현재 항목 또는 모두 바꾸기
- ✅ **정규식 지원**: 복잡한 패턴 검색
- ✅ **대소문자 구분**: 옵션 토글

### ↩️ 실행 취소/다시 실행
- ✅ **Undo/Redo**: Ctrl+Z / Ctrl+Y
- ✅ **히스토리 스택**: 최대 100단계 저장
- ✅ **UI 버튼**: 툴바에 실행 취소/다시 실행 버튼

### 📊 상태바 정보
- ✅ **단어/글자 수**: 실시간 카운트
- ✅ **선택 정보**: 선택된 텍스트 글자 수
- ✅ **커서 위치**: 현재 행/열 번호 표시

### ⌨️ 생산성
- ✅ **키보드 단축키**: 파일 작업, 포맷팅, 다이얼로그 단축키
- ✅ **크로스 플랫폼**: Windows, macOS, Linux 모두 지원
- ✅ **모던한 UI**: React + TailwindCSS로 구현된 세련된 인터페이스

## 🏗️ 아키텍처

### 통신 방식: stdin/stdout IPC (네트워크 독립)

```
Electron (React UI)
    ↕ stdin/stdout (JSON)
Java Process (Apache POI)
```

**네트워크를 사용하지 않는 이유:**
- MS Word와 동일한 동작 방식
- 방화벽, 포트 충돌 문제 없음
- 네트워크 드라이버 불필요
- 완전한 오프라인 동작

### Backend (Java)
- **Apache POI**: DOCX 파일 처리 (MS Word 완벽 호환)
- **Jackson**: JSON 직렬화
- **Maven**: 빌드 도구
- **stdin/stdout**: IPC 통신 (네트워크 불사용)

### Frontend (Electron + React)
- **Electron**: 크로스 플랫폼 데스크톱 애플리케이션
- **React**: UI 프레임워크
- **Quill**: 리치 텍스트 에디터
- **TailwindCSS**: 스타일링
- **child_process**: Java와 IPC 통신

## 📋 사전 요구사항

- **Java 17 이상**
- **Node.js 18 이상**
- **Maven 3.8 이상**

## 🚀 설치 및 실행

### 1. 저장소 클론

```bash
git clone <repository-url>
cd word-clone
```

### 2. Java 백엔드 빌드

```bash
# Maven을 사용하여 JAR 파일 생성
mvn clean package
```

생성된 JAR 파일: `target/word-clone-1.0.0.jar`

### 3. Frontend 설치

```bash
cd frontend

# 의존성 설치
npm install
```

### 4. Electron 앱 실행

```bash
# Frontend 디렉토리에서
npm run electron:dev
```

애플리케이션이 실행되면서 자동으로 Java 백엔드를 시작합니다.

**참고**: 개발 모드에서는 Vite 개발 서버가 `http://localhost:5173`에서 실행되지만, Java 백엔드와는 stdin/stdout으로 통신하므로 네트워크 설정이 필요 없습니다.

## 📦 프로덕션 빌드

### 전체 빌드

```bash
# 1. Java 백엔드 빌드
mvn clean package

# 2. Electron 앱 패키징
cd frontend
npm run build
npm run electron:build
```

플랫폼별 설치 파일이 `frontend/dist` 디렉토리에 생성됩니다:
- **Windows**: `.exe` 설치 파일
- **macOS**: `.dmg` 파일
- **Linux**: `.AppImage` 파일

## 🎨 사용 방법

### 기본 편집
1. **새 문서**: `Ctrl+N` 또는 "New" 버튼 클릭
2. **파일 열기**: `Ctrl+O` 또는 "Open" 버튼으로 DOCX 파일 선택
3. **텍스트 편집**: 
   - 볼드, 이탤릭, 밑줄: `Ctrl+B/I/U`
   - 폰트 및 크기: 툴바 드롭다운 메뉴
   - 정렬: 툴바 정렬 버튼
   - 목록: 툴바 목록 버튼
4. **저장**: `Ctrl+S` 또는 "Save" 버튼으로 DOCX 저장

### 표 작업
1. **표 삽입**: `Ctrl+Shift+T` 또는 툴바의 표 아이콘 클릭
2. **행/열 개수 선택**: 다이얼로그에서 원하는 크기 입력
3. **셀 선택**: 
   - 단일 셀: 클릭
   - 여러 셀: `Ctrl+클릭` 또는 `Shift+클릭`
4. **우클릭 메뉴**:
   - 행/열 추가/삭제
   - 셀 병합/분할
5. **셀 편집**: 셀을 클릭하고 직접 타이핑

### 이미지 삽입
1. **이미지 다이얼로그 열기**: `Ctrl+Shift+I` 또는 툴바 이미지 아이콘
2. **파일 선택**: "Choose File" 버튼으로 이미지 선택 또는 URL 입력
3. **크기 조정**: 너비/높이 입력, "Maintain Aspect Ratio" 체크
4. **프리뷰 확인**: 미리보기에서 이미지 확인
5. **삽입**: "Insert" 버튼 클릭

### 찾기 및 바꾸기
1. **찾기 열기**: `Ctrl+F`
2. **검색어 입력**: 찾을 텍스트 입력
3. **옵션**: 대소문자 구분, 정규식 사용 선택
4. **바꾸기**: "Replace" 탭에서 바꿀 텍스트 입력
5. **실행**: "Replace" 또는 "Replace All" 클릭

### 페이지 설정
1. **페이지 설정 열기**: `Ctrl+Shift+P` 또는 툴바 설정 아이콘
2. **페이지 크기**: 프리셋 선택 (A4, Letter 등) 또는 커스텀
3. **방향**: 세로/가로 선택
4. **여백**: 상/하/좌/우 여백 조절
5. **적용**: "Apply" 버튼 클릭

### 머리글/바닥글
1. **다이얼로그 열기**: `Ctrl+Shift+H` 또는 툴바 머리글 아이콘
2. **텍스트 입력**: 머리글/바닥글 텍스트 작성
3. **페이지 번호**: `{PAGE}` (현재 페이지), `{NUMPAGES}` (전체 페이지)
4. **정렬**: 좌/중/우 정렬 선택
5. **적용**: "Apply" 버튼 클릭

## 🎹 키보드 단축키

모든 단축키는 Windows/Linux의 `Ctrl`과 macOS의 `Cmd` 모두 지원합니다.

### 파일 작업
- `Ctrl/Cmd + N`: 새 문서
- `Ctrl/Cmd + O`: 파일 열기
- `Ctrl/Cmd + S`: 파일 저장

### 텍스트 포맷팅 (Quill 기본 지원)
- `Ctrl/Cmd + B`: 볼드
- `Ctrl/Cmd + I`: 이탤릭
- `Ctrl/Cmd + U`: 밑줄
- `Ctrl/Cmd + Z`: 실행 취소
- `Ctrl/Cmd + Y`: 다시 실행

### 찾기 및 바꾸기
- `Ctrl/Cmd + F`: 찾기 다이얼로그 열기
- `Ctrl/Cmd + H`: 찾기 및 바꾸기 다이얼로그 열기

### 삽입
- `Ctrl/Cmd + Shift + T`: 표 삽입 다이얼로그
- `Ctrl/Cmd + Shift + I`: 이미지 삽입 다이얼로그
- `Ctrl/Cmd + Shift + P`: 페이지 설정 다이얼로그
- `Ctrl/Cmd + Shift + H`: 머리글/바닥글 다이얼로그

### 다이얼로그
- `Esc`: 열린 다이얼로그 닫기

### 표 편집 (표 내에서)
- **클릭**: 단일 셀 선택
- **Ctrl/Cmd + 클릭**: 다중 셀 선택 (토글)
- **Shift + 클릭**: 범위 선택
- **우클릭**: 컨텍스트 메뉴
  - 행 추가 (위/아래)
  - 열 추가 (좌/우)
  - 행/열 삭제
  - 셀 병합
  - 셀 분할
  - 표 삭제

## 📂 프로젝트 구조

```
word-clone/
├── src/                          # Java 백엔드
│   └── main/
│       └── java/
│           └── com/wordclone/
│               ├── WordCloneApp.java        # Main (stdin/stdout)
│               ├── service/
│               │   └── DocxService.java     # Apache POI 처리
│               └── model/
│                   ├── DocumentContent.java # 문서 모델
│                   └── IpcMessage.java      # IPC 메시지
├── frontend/                     # Electron + React 프론트엔드
│   ├── electron/
│   │   └── main.js              # Electron 메인 프로세스
│   ├── src/
│   │   ├── App.jsx              # 메인 React 컴포넌트
│   │   ├── services/
│   │   │   └── docxService.js   # Java IPC 통신
│   │   └── components/
│   │       └── StatusBar.jsx
│   └── package.json
└── pom.xml                       # Maven 설정
```

## 🔧 통신 프로토콜

### IPC 메시지 형식

**Request (Electron → Java)**
```json
{
  "id": 1,
  "command": "read|write|new|health",
  "data": "..."
}
```

**Response (Java → Electron)**
```json
{
  "success": true,
  "command": "read",
  "data": { ... },
  "error": null
}
```

### 지원 명령어

- `read`: DOCX 파일 읽기 (base64 입력)
- `write`: DOCX 파일 쓰기 (DocumentContent 입력)
- `new`: 새 빈 문서 생성
- `health`: 헬스 체크

## 🐛 문제 해결

### Java 백엔드가 시작되지 않는 경우
- Java 17 이상이 설치되어 있는지 확인: `java -version`
- JAR 파일이 빌드되었는지 확인: `target/word-clone-1.0.0.jar`
- `mvn clean package`를 다시 실행

### Electron 앱이 시작되지 않는 경우
- `frontend/node_modules` 삭제 후 `npm install` 재실행
- JAR 파일 경로 확인
- 콘솔에서 에러 메시지 확인

### DOCX 파일이 제대로 로드되지 않는 경우
- 파일이 실제 DOCX 형식인지 확인 (MS Word 또는 LibreOffice에서 생성)
- 파일 크기 확인
- Java 콘솔 로그 확인

### "Backend not ready" 에러
- Java 프로세스가 정상적으로 시작되었는지 확인
- JAR 파일 존재 여부 확인
- Java 권한 확인

## 🌟 기술적 특징

### 1. 네트워크 완전 독립
- HTTP, WebSocket 등 네트워크 프로토콜 불사용
- stdin/stdout IPC만 사용
- 포트 충돌, 방화벽 문제 없음

### 2. Apache POI 완벽 호환성
- MS Word의 모든 포맷팅 지원
- Google Docs 내보내기 DOCX 완벽 지원
- 복잡한 테이블, 이미지, 스타일 보존

### 3. 단일 프로세스 아키텍처처럼 동작
- Electron이 Java 프로세스를 직접 관리
- 메모리 효율적
- MS Word와 유사한 동작 방식

## 📝 라이선스

MIT License

## 🤝 기여

기여는 언제나 환영합니다! Pull Request를 보내주세요.

## 📞 문의

문제가 발생하거나 제안 사항이 있으면 Issue를 생성해주세요.

---

## 📈 개발 진행도

- **Phase 1 (Core Architecture)**: ✅ 100% (11/11)
- **Phase 2 (Basic Features)**: ✅ 100% (5/5)
- **Phase 3 (Text Formatting)**: ✅ 100% (32/32)
- **Phase 4 (Advanced Features)**: ✅ 100% (8/8)
- **Phase 5 (Testing & Polish)**: ⏳ 33% (2/6)

**총 진행도**: 93% (58/62)

## 🆕 최신 개선 사항

**v3.0 (2025-12-01) - Phase 5 UI/UX Polish**
- ✅ **키보드 단축키 시스템**: 파일, 다이얼로그, 포맷팅 단축키 전체 지원
- ✅ **향상된 상태바**: 선택 정보, 커서 위치 (행/열) 실시간 표시
- ✅ **표 편집 완성**: 셀 선택, 병합, 분할, 행/열 추가/삭제
- ✅ **수직 셀 병합**: DOCX rowspan 완전 지원
- ✅ **Excel 스타일 셀 선택**: 파란색 하이라이팅, 다중 선택

**v2.5 (2025-11-23) - Phase 4 Advanced Features**
- ✅ **표 삽입 UI**: 행/열 선택 다이얼로그, 컨텍스트 메뉴
- ✅ **이미지 삽입 UI**: 파일 업로드, URL, 크기 조정
- ✅ **페이지 설정 UI**: 크기, 여백, 방향, 실시간 프리뷰
- ✅ **머리글/바닥글 UI**: 텍스트 편집, 페이지 번호
- ✅ **Find & Replace**: 정규식, 대소문자 구분 옵션
- ✅ **Undo/Redo**: Quill history 모듈 통합

**v2.0 - Architecture Redesign**
- ✅ HTTP 서버 제거 → stdin/stdout IPC 통신
- ✅ Spring Boot 제거 → 순수 Java 애플리케이션
- ✅ 네트워크 스택 완전 독립
- ✅ MS Word와 동일한 오프라인 동작 방식
