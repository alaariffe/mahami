const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('pc',{send:(n,v)=>ipcRenderer.send(n,v)});
