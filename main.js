const {app,BrowserWindow,screen,dialog,ipcMain}=require('electron'),{autoUpdater}=require('electron-updater'),fs=require('fs'),path=require('path');
app.setAppUserModelId('com.alaa.mahami');
app.whenReady().then(()=>{
  const file=path.join(app.getPath('userData'),'win.json');
  let s={width:360,height:560};
  try{s={...s,...JSON.parse(fs.readFileSync(file))}}catch(e){}
  if(s.x!==undefined&&!screen.getAllDisplays().some(d=>s.x>=d.bounds.x&&s.x<d.bounds.x+d.bounds.width&&s.y>=d.bounds.y&&s.y<d.bounds.y+d.bounds.height)){delete s.x;delete s.y}
  const w=new BrowserWindow({...s,minWidth:280,minHeight:220,frame:false,alwaysOnTop:true,webPreferences:{preload:path.join(__dirname,'www','preload.js'),backgroundThrottling:false}});
  w.loadFile('www/index.html');
  ipcMain.on('opacity',(e,v)=>w.setOpacity(Math.min(1,Math.max(0.3,v))));
  ipcMain.on('lock',(e,on)=>{w.setMovable(!on);w.setResizable(!on);w.setIgnoreMouseEvents(on,{forward:true})});
  ipcMain.on('through',(e,on)=>w.setIgnoreMouseEvents(on,{forward:true}));
  w.on('close',()=>fs.writeFileSync(file,JSON.stringify(w.getBounds())));
  autoUpdater.autoDownload=false;let asking=false;
  autoUpdater.on('update-available',async i=>{
    if(asking)return;asking=true;
    const r=await dialog.showMessageBox(w,{message:'فيه تحديث جديد '+i.version,buttons:['ابدأ التحديث','بعدين']});
    if(r.response===0)autoUpdater.downloadUpdate().catch(()=>{asking=false});else asking=false;
  });
  autoUpdater.on('update-downloaded',()=>autoUpdater.quitAndInstall());
  autoUpdater.on('error',e=>console.log(e));
  const check=()=>autoUpdater.checkForUpdates().catch(()=>{});
  check();setInterval(check,3600000);
});
app.on('window-all-closed',()=>app.quit());
