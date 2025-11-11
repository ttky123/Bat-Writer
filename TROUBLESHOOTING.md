# Troubleshooting Guide

## Backend Startup Issues

If you see "Backend startup timeout" or "Java backend exited with code null", follow these steps:

### 1. Verify Java Installation

```bash
java -version
```

**Required**: Java 17 or higher (Java 21 recommended)

### 2. Build the Backend

```bash
# From project root
mvn clean package

# Verify JAR was created
ls -lh target/word-clone-1.0.0.jar
```

The JAR file should be around 20-30 MB (includes all dependencies).

### 3. Test the Backend Directly

```bash
# Test if JAR runs
java -jar target/word-clone-1.0.0.jar

# You should see:
# {"command":"ready","data":"Application started","success":true}

# Press Ctrl+C to exit
```

If the JAR fails to start, you'll see the actual error message here.

### 4. Common Issues

#### Issue: "Error: Unable to access jarfile"
- **Cause**: JAR file doesn't exist
- **Solution**: Run `mvn clean package` from project root

#### Issue: "UnsupportedClassVersionError"
- **Cause**: Java version too old
- **Solution**: Install Java 17+ from [Adoptium](https://adoptium.net/)

#### Issue: "ClassNotFoundException" or "NoClassDefFoundError"
- **Cause**: Dependencies not packaged in JAR
- **Solution**: Check pom.xml has maven-shade-plugin configured correctly

#### Issue: Process exits immediately with no error
- **Cause**: SLF4J logging interfering with stdout
- **Solution**: Ensure `src/main/resources/simplelogger.properties` exists (see below)

#### Issue: "Backend not ready" in Electron app
- **Cause**: Path to JAR incorrect
- **Solution**: Check console for JAR path being used, verify it exists

### 5. Enable Verbose Logging

Create or edit `src/main/resources/simplelogger.properties`:

```properties
# Enable debug logging
org.slf4j.simpleLogger.defaultLogLevel=debug

# All logs to stderr (stdout reserved for IPC)
org.slf4j.simpleLogger.logFile=System.err
```

Then rebuild with `mvn clean package`.

### 6. Check Electron Console

Open DevTools in the Electron app (should open automatically in dev mode):

```javascript
// Look for these messages:
// "Starting Java backend from: /path/to/jar"
// "Java process PID: 12345"
// "Java stdout: ..." or "Java stderr: ..."
```

Any stderr output will show the actual Java error.

### 7. Path Issues (macOS/Windows)

The app tries these paths in order:
1. `../target/word-clone-1.0.0.jar` (from frontend dir)
2. `target/word-clone-1.0.0.jar` (from project root)
3. Relative to electron main.js location

**If working directory is wrong:**

```bash
# From frontend directory
cd frontend
npm run electron:dev

# OR from project root
cd word-clone
cd frontend && npm run electron:dev
```

### 8. Clean Rebuild

If all else fails:

```bash
# Clean everything
mvn clean
rm -rf frontend/node_modules frontend/dist

# Rebuild backend
mvn package

# Reinstall frontend
cd frontend
npm install

# Run
npm run electron:dev
```

### 9. Manual Test Protocol

Test the IPC communication manually:

```bash
# Terminal 1: Start backend
java -jar target/word-clone-1.0.0.jar

# Terminal 2: Send test command
echo '{"id":1,"command":"health","data":null}' | java -jar target/word-clone-1.0.0.jar
```

Expected output:
```json
{"command":"ready","data":"Application started","success":true}
{"command":"health","data":"OK","success":true}
```

## Frontend Issues

### Issue: "Not running in Electron environment"
- **Cause**: Running frontend outside Electron
- **Solution**: Use `npm run electron:dev`, not `npm run dev`

### Issue: Vite server won't start
```bash
# Kill any existing Vite processes
pkill -f vite

# Clear Vite cache
rm -rf frontend/node_modules/.vite

# Restart
npm run electron:dev
```

### Issue: "Cannot find module" errors
```bash
cd frontend
npm install
```

## Need More Help?

1. Check the [README.md](README.md) for architecture details
2. Review [TASKS.md](TASKS.md) for known issues
3. Enable verbose logging (step 5 above)
4. Check Electron DevTools console for exact error messages

## Debug Checklist

- [ ] Java 17+ installed (`java -version`)
- [ ] JAR file exists (`ls target/word-clone-1.0.0.jar`)
- [ ] JAR runs standalone (`java -jar target/...`)
- [ ] Frontend dependencies installed (`cd frontend && npm install`)
- [ ] Running from correct directory
- [ ] No other process using port 5173
- [ ] Electron DevTools open to see console output
- [ ] simplelogger.properties file exists in resources
