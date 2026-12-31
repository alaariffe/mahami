const {app,BrowserWindow,globalShortcut,screen,dialog}=require('electron'),{autoUpdater}=require('electron-updater'),fs=require('fs'),path=require('path');
app.setAppUserModelId('com.alaa.mahami');
app.whenReady().then(()=>{
  const file=path.join(app.getPath('userData'),'win.json');
  let s={width:360,height:560,o:0.9};
  try{s={...s,...JSON.parse(fs.readFileSync(file))}}catch(e){}
  if(s.x!==undefined&&!screen.getAllDisplays().some(d=>s.x>=d.bounds.x&&s.x<d.bounds.x+d.bounds.width&&s.y>=d.bounds.y&&s.y<d.bounds.y+d.bounds.height)){delete s.x;delete s.y}
  const w=new BrowserWindow({...s,frame:false,alwaysOnTop:true,webPreferences:{backgroundThrottling:false}});
  w.setOpacity(s.o);w.loadFile('www/index.html');
  autoUpdater.autoDownload=false;
  let asking=false;
  autoUpdater.on('update-available',async i=>{
    if(asking)return;asking=true;
    const r=await dialog.showMessageBox(w,{message:'فيه تحديث جديد '+i.version,detail:'البرنامج هيتقفل ويتسطب ويفتح تاني',buttons:['ابدأ التحديث','بعدين']});
    if(r.response===0)autoUpdater.downloadUpdate().catch(()=>{asking=false;dialog.showErrorBox('التحديث','التحميل فشل، جرّب بعدين')});else asking=false;
  });
  autoUpdater.on('update-downloaded',()=>autoUpdater.quitAndInstall());
  autoUpdater.on('error',e=>console.log(e));
  const check=()=>autoUpdater.checkForUpdates().catch(()=>{});
  check();setInterval(check,3600000);
  const fade=d=>{s.o=Math.min(1,Math.max(0.3,s.o+d));w.setOpacity(s.o)};
  globalShortcut.register('Control+Alt+Up',()=>fade(0.1));
  globalShortcut.register('Control+Alt+Down',()=>fade(-0.1));
  w.on('close',()=>fs.writeFileSync(file,JSON.stringify({...w.getBounds(),o:s.o})));
});
app.on('window-all-closed',()=>app.quit());
