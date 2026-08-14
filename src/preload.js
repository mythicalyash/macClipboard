import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('clipboardAPI', {

    read: () => {
        return ipcRenderer.invoke('clipboard:read');
    },

    // item is a full clipboard item: { type, text } or { type, image }
    write: (item) => {
        return ipcRenderer.invoke('clipboard:write', item);
    },

    getHistory: () => {
        return ipcRenderer.invoke('clipboard:history');
    },

    onNewItem: (callback) => {
        ipcRenderer.on('clipboard:new-item', (event, item) => {
            callback(item);
        });
    }

});