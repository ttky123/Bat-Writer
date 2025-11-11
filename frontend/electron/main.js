const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');

let mainWindow;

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

    // Check if in development mode
    // In development, Vite server is running and dist folder may not exist
    const isDev = process.env.NODE_ENV === 'development' ||
                  !app.isPackaged ||
                  process.argv.includes('--dev');

    // Load the app
    if (isDev) {
        console.log('Development mode - loading from Vite server');
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        console.log('Production mode - loading from dist');
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// App lifecycle
app.whenReady().then(() => {
    createWindow();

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

// Cleanup before quit
app.on('before-quit', () => {
    // Request renderer to cleanup backend
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('app-closing');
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
