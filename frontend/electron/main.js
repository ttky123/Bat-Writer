const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let javaProcess;

// Start Java backend
function startJavaBackend() {
    const jarPath = path.join(__dirname, '../../target/word-clone-1.0.0.jar');

    // Check if JAR exists
    if (!fs.existsSync(jarPath)) {
        console.log('JAR file not found, backend will need to be started manually');
        return null;
    }

    console.log('Starting Java backend...');
    const java = spawn('java', ['-jar', jarPath]);

    java.stdout.on('data', (data) => {
        console.log(`Java Backend: ${data}`);
    });

    java.stderr.on('data', (data) => {
        console.error(`Java Backend Error: ${data}`);
    });

    java.on('close', (code) => {
        console.log(`Java backend exited with code ${code}`);
    });

    return java;
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        },
        icon: path.join(__dirname, '../public/icon.png')
    });

    // Load the app
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// App lifecycle
app.whenReady().then(() => {
    // Start Java backend
    javaProcess = startJavaBackend();

    // Wait a bit for backend to start
    setTimeout(() => {
        createWindow();
    }, 3000);

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    // Kill Java backend
    if (javaProcess) {
        javaProcess.kill();
    }
});

// IPC handlers for file dialogs
ipcMain.handle('open-file-dialog', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { name: 'Word Documents', extensions: ['docx'] }
        ]
    });

    if (!result.canceled && result.filePaths.length > 0) {
        return {
            canceled: false,
            filePath: result.filePaths[0],
            fileName: path.basename(result.filePaths[0])
        };
    }

    return { canceled: true };
});

ipcMain.handle('save-file-dialog', async (event, defaultName) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: defaultName || 'document.docx',
        filters: [
            { name: 'Word Documents', extensions: ['docx'] }
        ]
    });

    if (!result.canceled) {
        return {
            canceled: false,
            filePath: result.filePath
        };
    }

    return { canceled: true };
});
