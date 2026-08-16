import {
    app,
    BrowserWindow,
    clipboard,
    globalShortcut,
    ipcMain,
    nativeImage
} from 'electron';

import path from 'node:path';
import started from 'electron-squirrel-startup';

let mainWindow = null;
let clipboardHistory = [];

let lastSignature = '';


//ipc
function handle(channel, fn) {
    ipcMain.removeHandler(channel);
    ipcMain.handle(channel, fn);
}

handle('clipboard:read', () => clipboard.readText());

handle('clipboard:write', (event, item) => {
    if (item.type === 'text') {
        clipboard.writeText(item.text);
        lastSignature = `text:${item.text}`;
    } else if (item.type === 'image') {
        const image = nativeImage.createFromDataURL(item.image);
        clipboard.writeImage(image);
        const size   = image.getSize();
        const rawBuf = clipboard.readBuffer('public.tiff');
        const rawLen = rawBuf.byteLength > 0 ? rawBuf.byteLength : image.toPNG().byteLength;
        lastSignature = `image:${size.width}x${size.height}:${rawLen}`;
    }
});

handle('clipboard:history', () => clipboardHistory);

handle('clipboard:clear', () => {
    clipboardHistory = [];
    lastSignature    = '';
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard:cleared');
    }
});

handle('clipboard:remove', (event, id) => {
    clipboardHistory = clipboardHistory.filter(item => item.id !== id);
});

handle('clipboard:pin', (event, id) => {
    const item = clipboardHistory.find(item => item.id === id);
    if (item) item.pinned = !item.pinned;
    return item ? item.pinned : false;
});

// Hide the window (used by the close button in the UI)
handle('window:hide', () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.hide();
});


//clipboard monitor

function monitorClipboard() {

    const formats = clipboard.availableFormats();

    
    const hasImage = formats.some(f =>
        f.startsWith('image/')   ||  
        f === 'public.png'       ||   
        f === 'public.tiff'      ||   
        f === 'public.jpeg'      ||
        f === 'com.microsoft.bmp'     
    );

    const text = clipboard.readText();

    let item      = null;
    let signature = '';

    if (hasImage) {
       
        const image = clipboard.readImage();

        if (image.isEmpty()) return; // safety guard

       
        const size    = image.getSize();
        const rawBuf  = clipboard.readBuffer('public.tiff'); 
        const rawLen  = rawBuf.byteLength > 0
            ? rawBuf.byteLength
            : image.toPNG().byteLength; 
        signature = `image:${size.width}x${size.height}:${rawLen}`;

        if (signature === lastSignature) return;

        const dataURL = image.toDataURL(); 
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

const createWindow = () => {

    mainWindow = new BrowserWindow({
        width:              380,
        height:             500,
        resizable:          false,
        frame:              false,      
        transparent:        true,     
        vibrancy:           'popover',  
        visualEffectState:  'active',
        hasShadow:          true,
        backgroundColor:    '#00000000',

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
        },
    });

    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    } else {
        mainWindow.loadFile(
            path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)
        );
    }

    // On macOS: hide the window instead of destroying it so the global shortcut
    // can always bring it back without losing clipboard history.
    mainWindow.on('close', (e) => {
        if (!app.isQuitting) {
            e.preventDefault();
            mainWindow.hide();
        }
    });
};


// -------------------------
// App Ready
// -------------------------

app.whenReady().then(() => {

    createWindow();

    setInterval(monitorClipboard, 500);

  // shortcut cmnd + shift + v
    globalShortcut.register('CommandOrControl+Shift+V', () => {
        if (!mainWindow) {
            createWindow();
            return;
        }
        if (mainWindow.isVisible()) {
            mainWindow.focus();
        } else {
            mainWindow.show();
            mainWindow.focus();
        }
    });

    app.on('activate', () => {
        
        if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
        } else {
            createWindow();
        }
    });

});


// -------------------------
// Quit & cleanup
// -------------------------

app.on('before-quit', () => {
    // Allow the window to actually close when quitting (not just hiding)
    app.isQuitting = true;
});

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});