// Click a screenshot to enlarge it.
const page = document.getElementById('page');
const zoom = document.getElementById('zoom');
const big = zoom.querySelector('img');

page.querySelectorAll('.shot').forEach(button => {
  const img = button.querySelector('img');
  button.setAttribute('aria-label', button.dataset.full ? 'Open: ' + button.dataset.alt : 'Enlarge: ' + img.alt);
  button.addEventListener('click', () => {
    big.src = button.dataset.full || img.src;
    big.alt = button.dataset.alt || img.alt;
    zoom.showModal();
  });
});
zoom.addEventListener('click', event => {
  if (event.target !== big) zoom.close();
});

// ---------- top bar: highlight the section in view, show the name once the big one is gone ----------
{
  const bar=page.querySelector('.bar'),row=bar.firstElementChild,h1=page.querySelector('h1');
  let now=null,queued=false;
  const update=()=>{
    queued=false;
    bar.classList.toggle('top-of-page',h1.getBoundingClientRect().bottom>bar.offsetHeight);
    const links=[...bar.querySelectorAll('a:not(.me)')],atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
    let hit=null;
    for(const a of links){const s=document.getElementById(a.hash.slice(1));if(s&&s.getBoundingClientRect().top<=innerHeight*.4)hit=a}
    if(atEnd)hit=links[links.length-1];
    if(goal!==undefined)hit=goal; // a clicked link stays active for the whole trip
    if(hit===now)return;
    now?.removeAttribute('aria-current');now=hit;
    if(!hit){row.scrollTo({left:0});return}
    hit.setAttribute('aria-current','true');
    row.scrollTo({left:hit.offsetLeft-(row.clientWidth-hit.offsetWidth)/2,behavior:'smooth'}); // phones: keep it in view
  };
  let goal,timer;const arrive=ms=>{clearTimeout(timer);timer=setTimeout(()=>{goal=undefined},ms)};
  const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);update();
  // hover underline only while the mouse is really pointing; scrolling hands it back to the section in view
  bar.addEventListener('click',e=>{
    const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
    goal=a.matches('.me')?null:a;update();arrive(500);
  });
  for(const t of ['wheel','touchmove'])addEventListener(t,()=>{goal=undefined},{passive:true});
  addEventListener('scroll',()=>{if(goal!==undefined)arrive(150)},{passive:true});
  bar.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')bar.classList.add('pointing')});
  addEventListener('scroll',()=>bar.classList.remove('pointing'),{passive:true});
}

// Videos play, muted, while they are on screen. If a visitor pauses one, it stays paused.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const state = new Map(); // video -> 'on', 'off' or 'held'
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target: video, isIntersecting }) => {
      if (state.get(video) === 'held') return;
      state.set(video, isIntersecting ? 'on' : 'off');
      if (isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
  }, { threshold: 0.35 });

  page.querySelectorAll('video').forEach(video => {
    video.muted = true;
    video.loop = true;
    observer.observe(video);
    video.addEventListener('pause', () => {
      if (state.get(video) === 'on' && !document.hidden) state.set(video, 'held');
    });
    video.addEventListener('play', () => {
      if (state.get(video) === 'held') state.set(video, 'on');
    });
  });
}
