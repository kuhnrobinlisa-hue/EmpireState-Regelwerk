
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));

function setActive(){
  const file = location.pathname.split('/').pop() || 'index.html';
  $$('.nav__links a').forEach(a=>{ if((a.getAttribute('href')||'') === file) a.classList.add('active'); });
}
function progress(){
  const max = document.body.scrollHeight - innerHeight;
  $('.progress').style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  const top = $('.top'); if(top) top.classList.toggle('show', scrollY > 500);
}
window.addEventListener('scroll', progress, {passive:true});

async function loadRules(file){
  const data = await fetch(`content/${file}.json?v=4`).then(r=>r.json());
  renderRules(data);
}
function renderRules(data){
  document.title = `${data.title} · Empire State`;
  const pageTitle = $('#pageTitle'); if(pageTitle) pageTitle.textContent = data.title;
  const toc = $('#toc'), out = $('#rules');
  toc.innerHTML = ''; out.innerHTML = '';
  data.sections.forEach((sec,i)=>{
    const id = 'section-' + i;
    const a = document.createElement('a'); a.href = '#' + id; a.textContent = sec.title; toc.append(a);
    const p = document.createElement('section'); p.className='panel'; p.id=id;
    p.innerHTML = `<h2 class="section-title gradient">${esc(sec.title)}</h2>`;
    (sec.items || []).forEach((it,j)=>{
      const d = document.createElement('details'); d.className='rule'; if(j < 1) d.open = true;
      d.innerHTML = `<summary>${esc(it.title || 'Regel')}</summary><div class="rule__body">${esc(it.text || '')}</div>`;
      p.append(d);
    });
    out.append(p);
  });
}
function filterRules(q){
  q = (q || '').toLowerCase().trim(); let any = false;
  $$('.panel').forEach(p=>{
    let sectionShow = false;
    $$('.rule', p).forEach(r=>{
      const text = r.textContent.toLowerCase(); const match = !q || text.includes(q);
      r.classList.toggle('hidden', !match); if(match){sectionShow=true; any=true; if(q) r.open = true;}
    });
    p.classList.toggle('hidden', !sectionShow);
  });
  let empty = $('#empty'); if(empty) empty.classList.toggle('hidden', any || !q);
}
async function loadChangelog(){
  const box = $('#changelogList'); if(!box) return;
  const data = await fetch('content/changelog.json?v=4').then(r=>r.json()).catch(()=>({entries:[]}));
  const entries = Array.isArray(data) ? data : (data.entries || []);
  box.innerHTML = entries.map(entry=>{
    const changes = Array.isArray(entry.changes) ? entry.changes : (entry.text ? [entry.text] : []);
    return `<article class="change"><section class="panel"><span class="meta">${esc(entry.date || entry.datum || '')}</span><h2>${esc(entry.title || entry.titel || 'Änderung')}</h2><ul>${changes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section></article>`
  }).join('') || '<section class="panel"><h2>Keine Einträge vorhanden.</h2></section>';
}
function initSoftProtection(){
  // Kein Admin-System: Besucher können die Website nur ansehen. Diese Sperren erschweren nur einfaches Kopieren.
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if((e.ctrlKey && ['c','a','u','s','p'].includes(k)) || k === 'f12') e.preventDefault();
  });
}
window.addEventListener('DOMContentLoaded', ()=>{
  setActive(); progress(); initSoftProtection();
  const file = document.body.dataset.content; if(file) loadRules(file);
  const search = $('#search'); if(search) search.addEventListener('input', e=>filterRules(e.target.value));
  const top = $('.top'); if(top) top.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
  if(document.body.dataset.changelog) loadChangelog();
});
