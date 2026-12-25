// Loaded by the PWA only. Desktop single-file and native builds omit this script.
(()=>{
 if(location.protocol==='file:')return;
 const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent);
 const wechat=/MicroMessenger/i.test(navigator.userAgent);
 const local=/^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
 const pill=document.createElement('button');
 pill.type='button';
 pill.id='offlineStatus';
 pill.setAttribute('aria-label','安装与离线检查');
 document.querySelector('#tools').before(pill);
 let state='checking',attempt=0,promptEvent;
 const labels={checking:'检查中',ready:'离线就绪',insecure:'需要 HTTPS',failed:'未就绪'};
 const copy={
  checking:'正在检查本机上的应用文件，请暂时保留安装连接。',
  ready:'界面、图表和计时程序已保存在本机。请再用飞行模式重开一次，确认能用。',
  failed:'离线文件尚未备齐。请联网后从原链接打开，点「重新检查」。',
  insecure:'普通局域网 HTTP 只能预览。请通过安装向导中的 HTTPS 地址打开。'
 };
 const status=()=>'<span class="pulse"></span>'+labels[state];
 function setState(s){
  state=s;
  pill.dataset.state=s;pill.innerHTML=status();
  const note=document.getElementById('checkMessage');
  if(note){note.innerHTML='<strong>'+labels[state]+'</strong><p>'+copy[state]+'</p>';note.dataset.state=state}
 }
 function checkController(worker){
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel();
   const timeout=setTimeout(()=>{channel.port1.close();reject(Error('timeout'))},9000);
   channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();resolve(e.data?.ok===true)};
   worker.postMessage('tangban-check',[channel.port2]);
  });
 }
 async function verify(){
  const id=++attempt;
  setState('checking');
  if(!isSecureContext)return setState('insecure');
  if(!('serviceWorker' in navigator))return setState('failed');
  const sw=navigator.serviceWorker;
  let timeout;
  try{
   // A working offline install should never wait for an unreachable install host.
   if(!sw.controller){
    await Promise.race([(async()=>{
     await sw.register('./sw.js',{scope:'./'});
     await sw.ready;
     if(!sw.controller)await new Promise(resolve=>sw.addEventListener('controllerchange',resolve,{once:true}));
    })(),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),20000)})]);
   }
   const ok=await checkController(sw.controller);
   if(id===attempt)setState(ok?'ready':'failed');
  }catch{if(id===attempt)setState('failed')}
  finally{clearTimeout(timeout)}
 }
 function show(){
  const steps=standalone?
    ['确认上方显示「离线就绪」。','在演示模式记一餐，打开飞行模式并关闭 Wi-Fi，彻底关闭糖伴，再点主屏幕图标。','看到刚才的记录后，恢复网络。点右上角「演示模式」切到「个人模式」。']:
    wechat?['点微信右上角「…」，复制链接。','粘贴到'+(ios?' Safari ':'手机浏览器')+'的地址栏打开。','请在主屏幕版本记录，微信内的记录不会自动转过去。']:
    ios?['在 Safari 中打开原链接，点分享按钮。','选择「添加到主屏幕」，再点「添加」。','保持联网，从主屏幕的糖伴图标打开，等到「离线就绪」再断网验证。']:
    ['手机可在浏览器菜单选择「安装应用」或「添加到主屏幕」。',local?'手机请用安装向导中的地址，不能用电脑的 127.0.0.1。':'iPhone 请用 Safari，点分享按钮，选择「添加到主屏幕」。','保持联网，从新图标打开，等到「离线就绪」再断网验证。'];
  openSheet('安装与离线检查','<div id="checkMessage"></div><ol class="pwaSteps">'+steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>'+
   '<div class="note">记录只在当前设备和入口内。请在主屏幕版本录入真实记录，定期从周报导出备份。锁屏可能中断网页铃声。</div>'+
   (promptEvent&&!standalone?'<button class="primary" id="installNow">安装糖伴</button>':'')+
   '<button class="soft" id="retryCheck">重新检查</button>');
  setState(state);
  document.getElementById('retryCheck').onclick=verify;
  const install=document.getElementById('installNow');
  if(install)install.onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;install.hidden=true}};
 }
 pill.onclick=show;
 if(!standalone&&(ios||wechat)){
  const hint=document.createElement('aside');
  hint.className='wrap installHint';
  hint.innerHTML='<div><strong>'+(wechat?'请先用'+(ios?' Safari ':'浏览器')+'打开':'把糖伴放到主屏幕')+'</strong><p>'+
    (wechat?'点微信右上角「…」复制链接，粘贴到浏览器地址栏。请勿在微信里记录。':'点 Safari 分享按钮，选择「添加到主屏幕」。以后从新图标打开。')+
    '</p></div><button type="button">查看步骤</button>';
  hint.querySelector('button').onclick=show;
  document.querySelector('header').after(hint);
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});
 if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('controllerchange',verify);
 window.addEventListener('pageshow',e=>{if(e.persisted)verify()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)verify()});
 verify();
})();
