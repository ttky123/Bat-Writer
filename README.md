# Word Clone - DOCX Editor

MS Word 및 Google Docs와 완벽히 호환되는 데스크톱 DOCX 편집 프로그램입니다.

## 🎯 주요 기능

- ✅ **완벽한 DOCX 호환성**: Apache POI를 사용한 MS Word/Google Docs 완벽 호환
- ✅ **네트워크 완전 독립**: stdin/stdout IPC 통신으로 네트워크 스택 불필요
- ✅ **순수 오프라인 동작**: MS Word처럼 네트워크 어댑터 없이 동작
- ✅ **리치 텍스트 편집**: Quill 기반의 강력한 텍스트 편집기
- ✅ **모던한 UI**: React + TailwindCSS로 구현된 세련된 인터페이스
- ✅ **크로스 플랫폼**: Windows, macOS, Linux 모두 지원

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

1. **새 문서**: 상단의 "New" 버튼 클릭
2. **파일 열기**: "Open" 버튼을 클릭하여 DOCX 파일 선택
3. **편집**: Quill 에디터를 사용하여 텍스트 편집
   - **볼드, 이탤릭, 밑줄**
   - **폰트 및 폰트 크기 변경**
   - **텍스트 색상 및 배경색**
   - **목록 및 정렬**
   - **링크 및 이미지 삽입**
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

**주요 개선 사항 (v2.0)**:
- ✅ HTTP 서버 제거 → stdin/stdout IPC 통신으로 변경
- ✅ Spring Boot 제거 → 순수 Java 애플리케이션
- ✅ 네트워크 스택 완전 독립
- ✅ MS Word와 동일한 오프라인 동작 방식
