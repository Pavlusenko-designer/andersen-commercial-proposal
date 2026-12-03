/* Text and tables live in the HTML above, grouped by slide number.
   Original artwork and the Roboto font are embedded for offline use.
   Navigation and editing below have no external dependencies. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const slides = [...document.querySelectorAll('.slide-shell')];
  const list = $('slide-list');
  let current = Math.min(slides.length-1, Math.max(0, Number(location.hash.replace('#slide-',''))-1 || 0));
  let dirty = false, editing = false, overview = false, presenting = false, lastSelection = null;
  let toastTimer, mouseTimer;
  // Rebuild generated controls when opening a saved HTML revision.
  list.replaceChildren(); $('jump').replaceChildren();
  slides.forEach((slide,i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type='button';
    const n = document.createElement('span'); n.className='number'; n.textContent=String(i+1).padStart(2,'0');
    const title = document.createElement('span'); title.textContent=slide.dataset.title;
    b.append(n,title); b.addEventListener('click',()=>go(i,true)); li.append(b); list.append(li);
    const opt=document.createElement('option'); opt.value=i; opt.textContent=`${i+1} · ${slide.dataset.title}`; $('jump').append(opt);
    slide.querySelector('.slide-caption')?.remove();
    const caption=document.createElement('span'); caption.className='slide-caption'; caption.textContent=`${String(i+1).padStart(2,'0')} · ${slide.dataset.title}`; slide.append(caption);
    slide.addEventListener('click',()=>{if(overview)go(i,true);});
  });
  document.body.classList.remove('editing','overview','presenting','mouse-active');
  document.querySelectorAll('[data-editable]').forEach(el=>el.removeAttribute('contenteditable'));
  function fit(){
    const stage=$('stage');
    if(overview){
      slides.forEach(s=>s.style.setProperty('--scale',s.clientWidth/1280));
    }else{
      const pad=presenting?0:window.innerWidth<900?28:52;
      const scale=Math.max(.05,Math.min((stage.clientWidth-pad)/1280,(stage.clientHeight-pad)/720));
      document.documentElement.style.setProperty('--scale',scale);
      slides.forEach(s=>s.style.removeProperty('--scale'));
    }
  }
  function go(index,closeOverview=false){
    current=Math.max(0,Math.min(slides.length-1,index));
    if(closeOverview&&overview)setOverview(false);
    slides.forEach((s,i)=>{s.classList.toggle('active',i===current);if(!overview)s.setAttribute('aria-hidden',i===current?'false':'true');else s.removeAttribute('aria-hidden');});
    [...list.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-current',i===current?'true':'false'));
    $('counter').textContent=`${current+1} / ${slides.length}`; $('slide-label').textContent=slides[current].dataset.title; $('jump').value=current;
    $('previous').disabled=current===0; $('next').disabled=current===slides.length-1;
    history.replaceState(null,'',`#slide-${current+1}`);
    fit();
  }
  function setOverview(on){
    if(on&&editing)setEditing(false);
    overview=on;document.body.classList.toggle('overview',on);$('overview').setAttribute('aria-pressed',String(on));
    slides.forEach(s=>on?s.removeAttribute('aria-hidden'):null);
    if(!on)$('stage').scrollTop=0;
    requestAnimationFrame(fit);
  }
  function setEditing(on){
    if(on&&overview){setOverview(false);go(current);}
    editing=on;document.body.classList.toggle('editing',on);$('edit').setAttribute('aria-pressed',String(on));$('edit').textContent=on?'Done editing':'Edit text';
    document.querySelectorAll('[data-editable]').forEach(el=>{if(on){el.setAttribute('contenteditable','true');el.setAttribute('spellcheck','false');}else{el.removeAttribute('contenteditable');el.blur();}});
    $('hint').textContent=on?'Click text to edit · Save HTML to keep your changes':'← → to navigate · E to edit · F to present';
    if(on)toast('Click any text block to edit. Save HTML when finished.');
  }
  function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4000);}
  function changed(){dirty=true;$('save-status').textContent='Unsaved changes';}
  document.querySelectorAll('[data-editable]').forEach(el=>{
    el.addEventListener('input',changed);
    el.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));changed();});
  });
  document.addEventListener('selectionchange',()=>{
    const sel=window.getSelection();if(sel.rangeCount&&sel.anchorNode?.parentElement?.closest('[data-editable]'))lastSelection=sel.getRangeAt(0).cloneRange();
  });
  $('black').addEventListener('mousedown',e=>e.preventDefault());
  $('black').addEventListener('click',()=>{if(lastSelection){const sel=getSelection();sel.removeAllRanges();sel.addRange(lastSelection);document.execCommand('foreColor',false,'#000000');changed();}});
  async function present(){
    if(editing)setEditing(false);if(overview)setOverview(false);presenting=true;document.body.classList.add('presenting');go(current);
    try{await document.documentElement.requestFullscreen();}catch{toast('Presentation mode is on. Press Esc to exit.');}fit();
  }
  function exitPresentation(){presenting=false;document.body.classList.remove('presenting');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});fit();}
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&presenting)exitPresentation();fit();});
  document.addEventListener('mousemove',()=>{if(!presenting)return;document.body.classList.add('mouse-active');clearTimeout(mouseTimer);mouseTimer=setTimeout(()=>document.body.classList.remove('mouse-active'),1800);});
  $('stage').addEventListener('click',e=>{if(presenting&&!e.target.closest('a,button'))go(current+1);});
  function save(){
    const clone=document.documentElement.cloneNode(true);
    clone.querySelector('body').className='';clone.querySelector('#toast').hidden=true;
    clone.querySelectorAll('[data-editable]').forEach(el=>el.removeAttribute('contenteditable'));
    clone.querySelectorAll('.slide-caption').forEach(el=>el.remove());
    clone.querySelector('#slide-list').replaceChildren();clone.querySelector('#jump').replaceChildren();
    clone.querySelector('#save-status').textContent=`${slides.length} slides · editable HTML`;
    clone.querySelector('#edit').textContent='Edit text';clone.querySelector('#edit').setAttribute('aria-pressed','false');clone.querySelector('#overview').setAttribute('aria-pressed','false');
    clone.querySelectorAll('.slide-shell').forEach(el=>{el.classList.remove('active');el.style.removeProperty('--scale');});clone.querySelector('.slide-shell').classList.add('active');
    const blob=new Blob(['<!doctype html>\n'+clone.outerHTML],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='index.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
    dirty=false;$('save-status').textContent='HTML downloaded';toast('Saved index.html. Put it back into this folder (next to css, js and assets) to keep the images.');
  }
  $('toggle-nav').addEventListener('click',()=>{$('sidebar').hidden=!$('sidebar').hidden;$('toggle-nav').setAttribute('aria-expanded',String(!$('sidebar').hidden));fit();});
  $('overview').addEventListener('click',()=>{setOverview(!overview);go(current);});$('edit').addEventListener('click',()=>setEditing(!editing));
  $('previous').addEventListener('click',()=>go(current-1));$('next').addEventListener('click',()=>go(current+1));$('jump').addEventListener('change',e=>go(Number(e.target.value),true));
  $('present').addEventListener('click',present);$('exit-present').addEventListener('click',exitPresentation);$('save').addEventListener('click',save);$('print').addEventListener('click',()=>window.print());
  document.addEventListener('keydown',e=>{
    const input=e.target.closest('[contenteditable="true"],input,textarea,select');
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();return;}
    if(e.key==='Escape'){if(presenting)exitPresentation();else if(editing)setEditing(false);else if(overview){setOverview(false);go(current);}return;}
    if(input||editing||e.ctrlKey||e.metaKey||e.altKey)return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();go(current+1);}
    else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(current-1);}
    else if(e.key==='Home'){e.preventDefault();go(0);}
    else if(e.key==='End'){e.preventDefault();go(slides.length-1);}
    else if(e.key.toLowerCase()==='e')setEditing(true);
    else if(e.key.toLowerCase()==='o'){setOverview(!overview);go(current);}
    else if(e.key.toLowerCase()==='f')present();
  });
  window.addEventListener('resize',fit);new ResizeObserver(fit).observe($('stage'));
  window.addEventListener('hashchange',()=>go(Number(location.hash.replace('#slide-',''))-1||0));
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
  document.fonts.ready.then(fit);go(current);
})();
