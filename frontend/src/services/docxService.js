/**
 * DOCX Service for communicating with Java backend via IPC (stdin/stdout)
 * No network dependencies - pure process communication
 */

class DocxService {
  constructor() {
    this.javaProcess = null;
    this.responseCallbacks = new Map();
    this.requestId = 0;
    this.isStarting = false;
  }

  /**
   * Start Java backend process
   */
  async startBackend() {
    // Check if running in Electron
    if (!window.require) {
      throw new Error('Not running in Electron environment');
    }

    // Prevent duplicate starts
    if (this.javaProcess || this.isStarting) {
      console.log('Backend already starting or started, skipping...');
      return;
    }

    this.isStarting = true;

    const { spawn } = window.require('child_process');
    const path = window.require('path');
    const fs = window.require('fs');

    // Find JAR file - packaged app uses process.resourcesPath, dev uses relative paths
    const possiblePaths = [
      path.join(process.resourcesPath || '', 'backend', 'word-clone.jar'), // packaged app
      path.join(process.cwd(), '../target/word-clone-1.0.0.jar'),          // dev: from frontend dir
      path.join(process.cwd(), 'target/word-clone-1.0.0.jar'),             // dev: from project root
      path.resolve(__dirname, '../../target/word-clone-1.0.0.jar')         // dev: relative to file
    ];

    let jarPath = null;
    for (const testPath of possiblePaths) {
      if (fs.existsSync(testPath)) {
        jarPath = testPath;
        break;
      }
    }

    if (!jarPath) {
      const searchedPaths = possiblePaths.join('\n  - ');
      throw new Error(`JAR file not found. Searched in:\n  - ${searchedPaths}\n\nPlease run 'mvn clean package' from project root.`);
    }

    console.log('Starting Java backend from:', jarPath);

    // Use bundled JRE if available, otherwise fall back to system java
    const javaExe = process.platform === 'win32' ? 'java.exe' : 'java';
    const bundledJava = process.resourcesPath
      ? path.join(process.resourcesPath, 'jre', 'bin', javaExe)
      : null;
    const javaCmd = (bundledJava && fs.existsSync(bundledJava)) ? bundledJava : 'java';
    console.log('Using Java:', javaCmd);

    this.javaProcess = spawn(javaCmd, ['-jar', jarPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
      cwd: path.dirname(jarPath)
    });

    console.log('Java process PID:', this.javaProcess.pid);

    // Buffer for incomplete JSON lines
    let stdoutBuffer = '';

    // Wait for "ready" message
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.isStarting = false;
        reject(new Error('Backend startup timeout - no ready signal received'));
      }, 10000);

      let readyReceived = false;

      // Handle stdout (responses) - may come in multiple chunks
      const stdoutHandler = (data) => {
        // Append to buffer
        stdoutBuffer += data.toString();

        // Process complete lines (ending with \n)
        let newlineIndex;
        while ((newlineIndex = stdoutBuffer.indexOf('\n')) !== -1) {
          const line = stdoutBuffer.substring(0, newlineIndex).trim();
          stdoutBuffer = stdoutBuffer.substring(newlineIndex + 1);

          if (!line) continue;

          try {
            const response = JSON.parse(line);
            console.log('Parsed response:', response);

            if (response.command === 'ready' && !readyReceived) {
              readyReceived = true;
              clearTimeout(timeout);
              this.isStarting = false;
              console.log('✅ Java backend ready');
              resolve();
            } else {
              this.handleResponse(response);
            }
          } catch (e) {
            console.error('Failed to parse JSON:', line);
            console.error('Parse error:', e.message);
          }
        }
      };

      let stderrOutput = '';

      // Handle stderr
      const stderrHandler = (data) => {
        const err = data.toString();
        stderrOutput += err;
        console.error('Java stderr:', err);
      };

      // Handle process exit during startup
      const exitHandler = (code, signal) => {
        console.log(`Java backend exited with code ${code}, signal: ${signal}`);
        if (!readyReceived) {
          clearTimeout(timeout);
          this.isStarting = false;
          const errorMsg = stderrOutput
            ? `Java process exited with code ${code}\nError output:\n${stderrOutput}`
            : `Java process exited with code ${code} (no error output)`;
          reject(new Error(errorMsg));
          this.javaProcess = null;
        } else {
          // Process exited after successful startup
          console.warn('Java backend exited unexpectedly after startup');
          this.javaProcess = null;
        }
      };

      // Handle spawn errors
      this.javaProcess.on('error', (error) => {
        console.error('Failed to start Java process:', error);
        clearTimeout(timeout);
        this.isStarting = false;
        reject(new Error(`Failed to spawn Java process: ${error.message}`));
      });

      this.javaProcess.stdout.on('data', stdoutHandler);
      this.javaProcess.stderr.on('data', stderrHandler);
      this.javaProcess.on('close', exitHandler);
    });
  }

  /**
   * Send command to Java backend
   */
  sendCommand(command, data) {
    return new Promise((resolve, reject) => {
      if (!this.javaProcess) {
        reject(new Error('Java backend not started'));
        return;
      }

      const requestId = ++this.requestId;
      const request = {
        id: requestId,
        command: command,
        data: data
      };

      // Store callback by request ID (not command, to support concurrent requests)
      this.responseCallbacks.set(requestId, { resolve, reject });

      // Send to Java
      const json = JSON.stringify(request) + '\n';
      this.javaProcess.stdin.write(json);
    });
  }

  /**
   * Handle response from Java backend
   */
  handleResponse(response) {
    // Match by request ID for proper request-response tracking
    const callback = this.responseCallbacks.get(response.id);

    if (callback) {
      this.responseCallbacks.delete(response.id);

      if (response.success) {
        callback.resolve(response.data);
      } else {
        callback.reject(new Error(response.error));
      }
    } else {
      console.warn('No callback found for response:', response);
    }
  }

  /**
   * Read DOCX file
   */
  async readDocx(filePath) {
    const fs = window.require('fs');

    // Read file as buffer
    const fileBuffer = fs.readFileSync(filePath);

    // Convert to base64
    const base64Data = fileBuffer.toString('base64');

    // Send to Java backend
    return await this.sendCommand('read', base64Data);
  }

  /**
   * Write DOCX file
   */
  async writeDocx(documentContent, filePath) {
    // Send to Java backend
    const base64Data = await this.sendCommand('write', documentContent);

    // Decode base64 and write to file
    const fs = window.require('fs');
    const buffer = Buffer.from(base64Data, 'base64');
    fs.writeFileSync(filePath, buffer);
  }

  /**
   * Create new blank document
   */
  async createNewDocument() {
    return await this.sendCommand('new', null);
  }

  /**
   * Health check
   */
  async healthCheck() {
    return await this.sendCommand('health', null);
  }

  /**
   * Stop Java backend
   */
  stopBackend() {
    if (this.javaProcess) {
      this.javaProcess.kill();
      this.javaProcess = null;
    }
    this.isStarting = false;
  }
}

export default new DocxService();
