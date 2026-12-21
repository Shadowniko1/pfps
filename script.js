const OWNER="Shadowniko1", REPO="pfps", BRANCH="main";
const gallery=document.querySelector("#gallery"), search=document.querySelector("#search"), sort=document.querySelector("#sort");
const count=document.querySelector("#count");
const viewer=document.querySelector("#viewer"), large=document.querySelector("#large-image"), imageName=document.querySelector("#image-name");
let all=[], visible=[], current=0;

function rawUrl(path){return "https://raw.githubusercontent.com/"+OWNER+"/"+REPO+"/"+BRANCH+"/"+path.split("/").map(encodeURIComponent).join("/");}
function niceName(path){return path.split("/").pop().replace(/\.[^.]+$/,"").replace(/^pfp[._-]?/i,"").replaceAll("_"," ");}
function shuffled(items){return [...items].sort(()=>Math.random()-.5);}

async function load(){
  try{
    const response=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`);
    if(!response.ok) throw new Error("GitHub API returned "+response.status);
    const data=await response.json();
    all=(data.tree||[]).filter(x=>x.type==="blob" && /^pfp's\//i.test(x.path) && /\.(jpe?g|png|webp|gif|avif)$/i.test(x.path))
      .map(x=>({path:x.path,url:rawUrl(x.path),name:niceName(x.path)}));
    if(!all.length) throw new Error("No images found in the pfp's folder.");
    count.textContent=all.length.toLocaleString("en");
    sort.querySelector('option[value="number"]').textContent="1–"+all.length;
    apply();
  }catch(error){
    gallery.innerHTML=`<div class="loading">Unable to load collection. <a href="https://github.com/${OWNER}/${REPO}" target="_blank">Open source ↗</a></div>`;
    console.error(error);
  }
}
function apply(){
  const q=search.value.trim().toLowerCase();
  visible=all.filter(x=>(x.name+" "+x.path).toLowerCase().includes(q));
  if(sort.value==="number") visible.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(sort.value==="random") visible=shuffled(visible);
  document.querySelector("#empty").hidden=visible.length!==0;
  gallery.innerHTML="";
  visible.forEach((item,i)=>{
    const tile=document.createElement("button"); tile.className="tile"; tile.type="button"; tile.dataset.index=String(i+1).padStart(3,"0"); tile.style.animationDelay=Math.min(i*8,240)+"ms";
    const img=document.createElement("img"); img.loading=i<24?"eager":"lazy"; img.decoding="async"; img.src=item.url; img.alt="Profile picture "+item.name;
    tile.append(img);tile.addEventListener("click",()=>openViewer(i));gallery.append(tile);
  });
}
function openViewer(i){current=i;updateViewer();viewer.classList.add("open");viewer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
function updateViewer(){const item=visible[current];if(!item)return;large.src=item.url;large.alt="Profile picture "+item.name;imageName.textContent=item.name;document.querySelector("#open-original").href=item.url;document.querySelector("#viewer-index").textContent=String(current+1).padStart(2,"0")+" / "+String(visible.length).padStart(2,"0");}
function closeViewer(){viewer.classList.remove("open");viewer.setAttribute("aria-hidden","true");document.body.style.overflow="";}
function step(n){current=(current+n+visible.length)%visible.length;updateViewer();}
search.addEventListener("input",apply);sort.addEventListener("change",apply);
document.querySelector("#close").addEventListener("click",closeViewer);
document.querySelector("#prev").addEventListener("click",()=>step(-1));document.querySelector("#next").addEventListener("click",()=>step(1));
document.querySelector("#copy-link").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(visible[current].url);document.querySelector("#copy-link").textContent="COPIED";setTimeout(()=>document.querySelector("#copy-link").textContent="COPY LINK",1200);}catch{document.querySelector("#copy-link").textContent="UNAVAILABLE";}});
viewer.addEventListener("click",e=>{if(e.target===viewer)closeViewer();});
document.addEventListener("keydown",e=>{if(!viewer.classList.contains("open"))return;if(e.key==="Escape")closeViewer();if(e.key==="ArrowLeft")step(-1);if(e.key==="ArrowRight")step(1);});
load();