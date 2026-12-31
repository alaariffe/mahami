const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('pc',{hide:()=>ipcRenderer.send('hide')});
