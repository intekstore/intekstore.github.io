(()=>{
const USER='intekstore', MAIN=USER+'.github.io', MAIL='inteksoft@proton.me';
/* category order; a repo picks one with "category" in app.json or a GitHub topic */
const CATS=['Security','Productivity','Business','Education','Tools','Games','Themes','Other'];
const CI={Security:'shield-halved',Productivity:'list-check',Business:'briefcase',Education:'graduation-cap',Tools:'gear',Games:'gamepad',Themes:'palette',Other:'mobile-screen'};
/* logo already uploaded to the main repo: the first path that loads is used */
const LOGOS=['/assets/logo.png','/logo.png','/images/logo.png','/97151.png','/assets/97151.png'];
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css'}));
const fa=n=>{const i=document.createElement('i');i.className='fa-solid fa-'+n;i.setAttribute('aria-hidden','true');return i};
function logo(){
  let n=0;const i=document.createElement('img');i.alt='intekstore';i.src=LOGOS[0];
  i.onerror=()=>++n<LOGOS.length?i.src=LOGOS[n]:i.replaceWith('intekstore');
  return i;
}
const appIcon=a=>{if(!a.icon)return fa('mobile-screen');const i=document.createElement('img');i.src=a.icon;i.alt='';i.onerror=()=>i.replaceWith(fa('mobile-screen'));return i};
const {repo='',page='home'}=document.body.dataset;
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(Boolean));return e};
const sec=(title,body,alt)=>el('section',{className:'sec'+(alt?' alt':'')},el('div',{className:'wrap'},el('h2',{textContent:title}),body));
const json=u=>fetch(u).then(r=>{if(!r.ok)throw r.status;return r.json()});
/* GitHub allows 60 anonymous calls an hour, so keep answers for 10 minutes */
async function api(path,age=6e5){
  const key='gh:'+path;let old;
  try{old=JSON.parse(localStorage.getItem(key))}catch{}
  if(old&&Date.now()-old.t<age)return old.d;
  try{const d=await json('https://api.github.com/'+path);try{localStorage.setItem(key,JSON.stringify({t:Date.now(),d}))}catch{}return d}
  catch(e){if(old)return old.d;throw e}
}
async function apps(){
  const list=await api(`users/${USER}/repos?per_page=100&sort=updated`);
  return Promise.all(list.filter(r=>r.has_pages&&!r.fork&&!r.archived&&r.name.toLowerCase()!==MAIN).map(async r=>{
    const c=await json(`/${r.name}/app.json`).catch(()=>({}));
    const cat=c.category||CATS.find(x=>(r.topics||[]).includes(x.toLowerCase()))||'Other';
    return {id:r.name,name:c.name||r.name,text:c.tagline||r.description||'',cat,icon:c.icon&&`/${r.name}/${c.icon}`};
  }));
}
const card=a=>el('a',{className:'card app',href:`/${a.id}/`},el('span',{className:'ico'},appIcon(a)),el('div',{},el('h3',{textContent:a.name}),el('p',{textContent:a.text})));
const grid=items=>el('div',{className:'grid'},...items);
function grouped(list){
  const box=el('div');
  for(const cat of [...new Set([...CATS,...list.map(a=>a.cat)])]){
    const items=list.filter(a=>a.cat===cat);
    if(items.length)box.append(el('div',{className:'group'},el('h3',{},fa(CI[cat]||CI.Other),' '+cat),grid(items.map(card))));
  }
  return box;
}
function shell(){
  const home=repo?`/${repo}/`:'/';
  const links=repo?[[home+'#download','Download','download'],['/','All apps','table-cells-large']]:[['/#apps','Apps','table-cells-large']];
  document.body.prepend(el('header',{className:'top'},el('div',{className:'wrap'},el('a',{className:'brand',href:'/'},logo()),...links.map(([href,t,i])=>el('a',{href},fa(i),' '+t)))));
  document.body.append(el('footer',{},el('div',{className:'wrap'},...([el('a',{href:home+'privacy.html'},fa('user-shield'),' Privacy policy'),el('a',{href:home+'terms.html'},fa('file-contract'),' Terms of use')]),el('a',{href:'mailto:'+MAIL},fa('envelope'),' '+MAIL),el('span',{textContent:`© ${new Date().getFullYear()} intekstore`}))));
}
const hero=(title,text,icon)=>el('div',{className:'hero'},el('div',{className:'wrap'},icon&&el('img',{className:'appimg',src:icon,alt:''}),el('h1',{textContent:title}),el('p',{className:'lead',textContent:text})));
const clean=s=>(s||'').replace(/^#+ */gm,'').replace(/^[-*] /gm,'• ').replace(/\*\*|`/g,'').trim();
async function releases(box){
  try{
    const list=(await api(`repos/${USER}/${repo}/releases?per_page=100`,0)).filter(r=>!r.draft);
    if(!list.length){box.textContent='No release published yet.';return}
    const latest=list.find(r=>!r.prerelease)||list[0];
    box.textContent='';
    for(const r of [latest,...list.filter(r=>r!==latest)]){
      const now=r===latest;
      const d=el('details',{open:now},el('summary',{textContent:`${r.name||r.tag_name}${now?' (latest)':''} · ${new Date(r.published_at).toLocaleDateString('en-GB',{dateStyle:'medium'})}`}),el('div',{className:'notes',textContent:clean(r.body)||'No notes for this version.'}));
      /* only the latest version can be downloaded; older ones show notes */
      if(now){const apks=r.assets.filter(a=>a.name.endsWith('.apk'));
        d.append(el('div',{className:'btns'},...apks.map(a=>el('a',{className:'btn',href:a.browser_download_url,},fa('download'),` Download APK (${(a.size/1048576).toFixed(1)} MB)`))));
        if(!apks.length)d.append(el('p',{className:'muted',textContent:'The APK for this version is not uploaded yet.'}))}
      box.append(d);
    }
  }catch{box.textContent='Releases could not be loaded. Please try again in a few minutes.'}
}
async function run(){
  const main=document.querySelector('main');
  /* the store's own policy pages are written in their HTML files */
  if(page==='admin'||(!repo&&page!=='home')){shell();return}
  main.replaceChildren(); /* swap the static copy for the live page */
  if(!repo){
    shell();
    const box=el('div',{textContent:'Loading apps…'}),s=sec('Our apps',box);s.id='apps';
    main.append(hero('Simple apps for everyday work','Android apps from intekstore, grouped by what they help you do.'),s);
    try{box.replaceChildren(grouped(await apps()))}catch{box.textContent='Apps could not be loaded. Please try again in a few minutes.'}
    return;
  }
  const c=await json(`/${repo}/app.json`).catch(()=>({name:repo}));
  shell();
  if(page!=='home'){
    const common=page==='terms'?[['Using the app','You may install and use the app for lawful purposes. The source code is covered by the licence in its repository, where one is given.'],['Your data','You are responsible for your data and for keeping backups.'],['No warranty','The app is provided as is. To the extent the law allows, intekstore is not liable for loss of data or other loss from using it.'],['Changes','These terms may be updated. The latest version is on this page.']]:[];
    const rows=[...(c[page]||[]),...common,['Contact',MAIL]];
    const doc=el('div',{className:'wrap doc sec'},el('h1',{textContent:page==='terms'?'Terms of use':'Privacy policy'}));
    for(const [h,p] of rows)doc.append(el('h2',{textContent:h}),el('p',{textContent:p}));
    main.append(doc);return;
  }
  main.append(hero(c.name,c.tagline||'',c.icon));
  const extra=document.getElementById('extra');if(extra)main.append(extra);
  if(c.features)main.append(sec('What you can do',grid(c.features.map(([h,p,i])=>el('div',{className:'card'},el('span',{className:'fi'},fa(i||'circle-check')),el('h3',{textContent:h}),el('p',{textContent:p}))))));
  if(c.shots)main.append(sec('Screens',el('div',{},el('div',{className:'shots',tabIndex:0},...c.shots.map(([src,t])=>el('figure',{},el('img',{src,alt:t,loading:'lazy'}),el('figcaption',{textContent:t})))),el('p',{className:'muted',textContent:c.shotsNote||''})),true));
  const box=el('div',{textContent:'Loading releases…'}),dl=sec('Download and versions',box);dl.id='download';main.append(dl);
  releases(box);
  const others=el('div'),o=sec('Check out our other apps',others,true);main.append(o);
  apps().then(l=>{const rest=l.filter(a=>a.id!==repo);rest.length?others.append(grid(rest.map(card))):o.remove()}).catch(()=>o.remove());
  if(location.hash==='#download')dl.scrollIntoView();
}
run();
})();
