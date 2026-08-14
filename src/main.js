import {
    app,
    BrowserWindow,
    clipboard,
    ipcMain,
    nativeImage
} from 'electron';

import path from 'node:path';
import started from 'electron-squirrel-startup';

let mainWindow = null;
let clipboardHistory = [];

// Tracks the last seen clipboard signature so we don't emit duplicates.
// Format: "text:<content>" or "image:<dataURL>"
let lastSignature = '';


// -------------------------
// IPC
// -------------------------

ipcMain.handle('clipboard:read', () => {
    return clipboard.readText();
});

// Accepts a full clipboard item ({ type, text } or { type, image })
ipcMain.handle('clipboard:write', (event, item) => {
    if (item.type === 'text') {
        clipboard.writeText(item.text);
    } else if (item.type === 'image') {
        const image = nativeImage.createFromDataURL(item.image);
        clipboard.writeImage(image);
    }
});

ipcMain.handle('clipboard:history', () => {
    return clipboardHistory;
});


// -------------------------
// Clipboard Monitor
// -------------------------

function monitorClipboard() {

    // availableFormats() is the reliable way to detect what's on the macOS clipboard.
    // clipboard.readImage() alone misses TIFF-format screenshots on macOS.
    const formats = clipboard.availableFormats();
    const hasImage = formats.some(f => f.startsWith('image/'));

    const text  = clipboard.readText();

    let item      = null;
    let signature = '';

    if (hasImage) {
        // Read image only when we know image formats are present.
        // This reliably catches macOS TIFF screenshots that readImage() alone misses.
        const image = clipboard.readImage();

        if (image.isEmpty()) return; // safety guard

        // Use a cheap fingerprint (size + byte length) for deduplication.
        // Computing the full dataURL on every 500ms poll is too expensive for screenshots.
        const size    = image.getSize();             // { width, height }
        const bytes   = image.toPNG().byteLength;   // fast native call
        signature = `image:${size.width}x${size.height}:${bytes}`;

        if (signature === lastSignature) return;

        const dataURL = image.toDataURL(); // only compute once, after dedup check
        item = {
            id:        Date.now(),
            type:      'image',
            image:     dataURL,
            createdAt: Date.now()
        };

    } else if (text.trim() !== '') {
        signature = `text:${text}`;

        if (signature === lastSignature) return;

        item = {
            id:        Date.now(),
            type:      'text',
            text:      text,
            createdAt: Date.now()
        };

    } else {
        // Clipboard is empty — nothing to do
        return;
    }

    lastSignature = signature;
    clipboardHistory.unshift(item);

    console.log(
        'New clipboard item:',
        item.type === 'text' ? item.text.slice(0, 60) : `[image] ${signature}`
    );

    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard:new-item', item);
    }
}


// -------------------------
// Create Window
// -------------------------

const createWindow = () => {

    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
        },
    });

    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {

        mainWindow.loadURL(
            MAIN_WINDOW_VITE_DEV_SERVER_URL
        );

    } else {

        mainWindow.loadFile(
            path.join(
                __dirname,
                `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`
            )
        );

    }

    mainWindow.webContents.openDevTools();
};


// -------------------------
// App Ready
// -------------------------

app.whenReady().then(() => {

    createWindow();

    setInterval(monitorClipboard, 500);

    app.on('activate', () => {

        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }

    });

});


// -------------------------
// Window Closed
// -------------------------

app.on('window-all-closed', () => {

    if (process.platform !== 'darwin') {
        app.quit();
    }

});