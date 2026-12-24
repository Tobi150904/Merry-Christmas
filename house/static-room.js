(()=>{
  window.__noelErrors=[];window.addEventListener('error',e=>window.__noelErrors.push({message:e.message,source:e.filename,line:e.lineno,stack:e.error?.stack}),true);window.addEventListener('unhandledrejection',e=>window.__noelErrors.push({reason:String(e.reason),stack:e.reason?.stack}));
  const offline=()=>Promise.reject(Error('Chế độ Noel tĩnh: không hỗ trợ tài khoản/API.'));
  window.NoelAPI={base:location.origin+'/__offline_noel__',ready:Promise.resolve(),creating:false,request:offline,userId:()=>'',user:()=>null,setSession:()=>{},subscribe:()=>()=>{},restoreOwner:async()=>null,sessionMessage:()=>''};
  const url=p=>p?new URL(p,document.baseURI).href:null;
  let values={};
  const ready=fetch('./data/noel-room.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Không tải được dữ liệu căn nhà');return r.json()}).then(({data:d})=>{
    const movies={"ngu-ngon-v1":{sampleId:'ngu-ngon-v1',name:'Ngủ ngon nhé',duration:'0:30',url:url('./media/videos/ngu-ngon-v1.mp4'),poster:url('./media/videos/ngu-ngon-v1.jpg')}};
    const voices={"em-nho-anh-qua-v1":{sampleId:'em-nho-anh-qua-v1',name:'Em nhớ anh quá',duration:'0:34',url:url('./media/voice/em-nho-anh-qua-v1.mp3')}};
    values={music:url(d.bgMusic||'./media/music/background.mp3'),character:d.character?{id:d.character}:null,intro:{outside:d.outsideTitle,inside:d.insideTitle},wall:d.wallLines||[],tree:d.treePhotos?.length?{blobs:d.treePhotos.map(url)}:null,globe:d.globePhoto?{photo:url(d.globePhoto),...(d.globeChibi?{chibi:url(d.globeChibi)}:{})}:null,window:{lines:d.windowWishes||[],blobs:(d.windowPhotos||[]).map(url)},snowman:d.snowmanCaption,letter:d.letterBody||d.letterGreeting||d.letterSignature?{greeting:d.letterGreeting,body:d.letterBody,signature:d.letterSignature}:null,cinema:movies[d.cinemaSampleId]||null,voice:voices[d.voiceSampleId]||null,hiddenSections:d.hiddenSections||[],watermark:false};
    return values;
  });
  const get=k=>ready.then(v=>v[k]);
  window.noelDraft={editing:false,published:true,characterStyles:{mail:'Bé đưa thư',frost:'Tiên băng tuyết',deer:'Bé tuần lộc',noel:'Chàng Noel',snowman:'Chú người tuyết',classic:'Chibi gốc'},get,watch:(k,fn)=>get(k).then(v=>{if(fn)fn(v);return v}),ready:()=>ready,save:()=>Promise.reject(Error('Viewer tĩnh'))};
  document.documentElement.dataset.noel='preview';
  const start=async()=>{try{await ready;await Promise.all([window.noelCharacters?.ready,window.noelMusic?.ready]);const hidden=values.hiddenSections,detail=Object.fromEntries(['globe','tree','voice','letter','cinema'].map(k=>[k,!!values[k]&&!hidden.includes(k)]));detail.hiddenSections=hidden;document.documentElement.dataset.hiddenSections=hidden.join(' ');window.dispatchEvent(new CustomEvent('noel-view-ready',{detail}));document.getElementById('noel-access')?.remove();const shell=document.querySelector('.room-shell');if(shell)shell.inert=false;document.documentElement.dataset.viewer='ready'}catch(err){document.documentElement.dataset.viewer='unavailable';const h=document.querySelector('#noel-access h1');if(h)h.textContent='Không đọc được dữ liệu Noel đã lưu.';console.error(err)}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.__noelStaticReady=ready;
})();