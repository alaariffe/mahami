const {app,BrowserWindow,dialog,ipcMain,Tray,Menu}=require('electron'),{autoUpdater}=require('electron-updater'),path=require('path');
app.setAppUserModelId('com.alaa.mahami');
let w,tray;
const show=()=>{w.show();w.focus()};
if(!app.requestSingleInstanceLock())app.quit();else{
app.on('second-instance',show);
app.whenReady().then(()=>{
  const icon=path.join(__dirname,'www','icon.png');
  if(app.isPackaged)app.setLoginItemSettings({openAtLogin:true});
  w=new BrowserWindow({width:400,height:680,minWidth:320,minHeight:480,frame:false,icon,webPreferences:{preload:path.join(__dirname,'www','preload.js'),backgroundThrottling:false}});
  w.loadFile('www/index.html');
  tray=new Tray(require('electron').nativeImage.createFromPath(icon).resize({width:16,height:16}));
  tray.setToolTip('مهامي');tray.on('click',show);
  tray.setContextMenu(Menu.buildFromTemplate([{label:'فتح',click:show},{label:'خروج',click:()=>app.quit()}]));
  ipcMain.on('hide',()=>w.hide());
  autoUpdater.autoDownload=false;let asking=false;
  autoUpdater.on('update-available',async i=>{
    if(asking)return;asking=true;show();
    const r=await dialog.showMessageBox(w,{message:'فيه تحديث جديد '+i.version,buttons:['ابدأ التحديث','بعدين']});
    if(r.response===0)autoUpdater.downloadUpdate().catch(()=>{asking=false});else asking=false;
  });
  autoUpdater.on('update-downloaded',()=>autoUpdater.quitAndInstall());
  autoUpdater.on('error',e=>console.log(e));
  const check=()=>autoUpdater.checkForUpdates().catch(()=>{});
  check();setInterval(check,3600000);
});}
app.on('window-all-closed',()=>app.quit());
