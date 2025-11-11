# Word Clone - DOCX Editor

MS Word 및 Google Docs와 완벽히 호환되는 데스크톱 DOCX 편집 프로그램입니다.

## 🎯 주요 기능

- ✅ **DOCX 파일 읽기/쓰기**: Apache POI를 사용한 완벽한 DOCX 호환성
- ✅ **리치 텍스트 편집**: Quill 기반의 강력한 텍스트 편집기
- ✅ **모던한 UI**: React + TailwindCSS로 구현된 세련된 인터페이스
- ✅ **크로스 플랫폼**: Windows, macOS, Linux 모두 지원
- ✅ **오프라인 동작**: 인터넷 연결 없이 사용 가능

## 🏗️ 기술 스택

### Backend (Java)
- **Spring Boot**: REST API 서버
- **Apache POI**: DOCX 파일 처리
- **Maven**: 빌드 도구

### Frontend (Electron + React)
- **Electron**: 크로스 플랫폼 데스크톱 애플리케이션
- **React**: UI 프레임워크
- **Quill**: 리치 텍스트 에디터
- **TailwindCSS**: 스타일링
- **Axios**: HTTP 클라이언트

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

# 백엔드 실행 (개발 모드)
java -jar target/word-clone-1.0.0.jar
```

백엔드가 `http://localhost:8765`에서 실행됩니다.

### 3. Frontend 설치 및 실행

```bash
cd frontend

# 의존성 설치
npm install

# 개발 모드로 실행
npm run dev
```

웹 브라우저에서 `http://localhost:5173`을 열어 테스트할 수 있습니다.

### 4. Electron 앱 실행 (선택사항)

```bash
# 백엔드가 실행 중인 상태에서
cd frontend
npm run electron:dev
```

## 📦 프로덕션 빌드

### 백엔드 빌드
```bash
mvn clean package
```

생성된 JAR 파일은 `target/word-clone-1.0.0.jar`에 있습니다.

### Electron 앱 패키징
```bash
cd frontend
npm run build
npm run electron:build
```

플랫폼별 설치 파일이 `frontend/dist` 디렉토리에 생성됩니다:
- **Windows**: `.exe` 설치 파일
- **macOS**: `.dmg` 파일
- **Linux**: `.AppImage` 파일

## 🎨 사용 방법

1. **새 문서**: 상단의 "New" 버튼 클릭
2. **파일 열기**: "Open" 버튼을 클릭하여 DOCX 파일 선택
3. **편집**: Quill 에디터를 사용하여 텍스트 편집
   - 볼드, 이탤릭, 밑줄
   - 폰트 및 폰트 크기 변경
   - 텍스트 색상 및 배경색
   - 목록 및 정렬
   - 링크 및 이미지 삽입
4. **저장**: "Save" 버튼을 클릭하여 DOCX 형식으로 저장

## 🎹 키보드 단축키

- `Ctrl/Cmd + N`: 새 문서
- `Ctrl/Cmd + O`: 파일 열기
- `Ctrl/Cmd + S`: 파일 저장
- `Ctrl/Cmd + B`: 볼드
- `Ctrl/Cmd + I`: 이탤릭
- `Ctrl/Cmd + U`: 밑줄

## 📂 프로젝트 구조

```
word-clone/
├── src/                          # Java 백엔드
│   └── main/
│       ├── java/
│       │   └── com/wordclone/
│       │       ├── WordCloneApplication.java
│       │       ├── controller/
│       │       │   └── DocumentController.java
│       │       ├── service/
│       │       │   └── DocxService.java
│       │       └── model/
│       │           └── DocumentContent.java
│       └── resources/
│           └── application.properties
├── frontend/                     # Electron + React 프론트엔드
│   ├── electron/
│   │   └── main.js              # Electron 메인 프로세스
│   ├── src/
│   │   ├── App.jsx              # 메인 React 컴포넌트
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── components/
│   │       ├── StatusBar.jsx
│   │       └── Toolbar.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── pom.xml                       # Maven 설정
```

## 🔧 API 엔드포인트

### Backend REST API

- `POST /api/document/upload`: DOCX 파일 업로드 및 파싱
- `POST /api/document/download`: 문서를 DOCX로 다운로드
- `GET /api/document/new`: 새 빈 문서 생성
- `GET /api/document/health`: 헬스 체크

## 🐛 문제 해결

### 백엔드가 시작되지 않는 경우
- Java 17 이상이 설치되어 있는지 확인
- 포트 8765가 사용 중이지 않은지 확인
- `mvn clean package`를 다시 실행

### Electron 앱이 시작되지 않는 경우
- 백엔드가 먼저 실행 중인지 확인
- `frontend/node_modules` 삭제 후 `npm install` 재실행
- `npm run dev`로 웹 버전에서 먼저 테스트

### DOCX 파일이 제대로 로드되지 않는 경우
- 파일이 실제 DOCX 형식인지 확인 (MS Word 또는 LibreOffice에서 생성)
- 파일 크기가 50MB 이하인지 확인
- 백엔드 로그를 확인하여 에러 메시지 확인

## 📝 라이선스

MIT License

## 🤝 기여

기여는 언제나 환영합니다! Pull Request를 보내주세요.

## 📞 문의

문제가 발생하거나 제안 사항이 있으면 Issue를 생성해주세요.
