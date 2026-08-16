import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('clipboardAPI', {

    read: () => {
        return ipcRenderer.invoke('clipboard:read');
    },

   
    write: (item) => {
        return ipcRenderer.invoke('clipboard:write', item);
    },

    getHistory: () => {
        return ipcRenderer.invoke('clipboard:history');
    },

    clear: () => {
        return ipcRenderer.invoke('clipboard:clear');
    },

    
    remove: (id) => {
        return ipcRenderer.invoke('clipboard:remove', id);
    },

   
    togglePin: (id) => {
        return ipcRenderer.invoke('clipboard:pin', id);
    },

    // Hide the window (close button → hide, not quit)
    hideWindow: () => {
        return ipcRenderer.invoke('window:hide');
    },

    onNewItem: (callback) => {
        ipcRenderer.on('clipboard:new-item', (event, item) => {
            callback(item);
        });
    },

    onCleared: (callback) => {
        ipcRenderer.on('clipboard:cleared', () => {
            callback();
        });
    }

});