/* ---------- Router ---------- */
function switchView(name){
  document.querySelectorAll('.page-view').forEach(v=>v.classList.remove('active'));
  const t=document.getElementById('view-'+name);
  if(t)t.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const nv=document.getElementById('nav-'+name);
  if(nv)nv.classList.add('active');
  document.body.classList.toggle('on-hero-view', name==='home');
  window.scrollTo({top:0,behavior:'instant'});
  history.replaceState(null,'','#'+name);
  closeCollection();
  closeAboutPanel();
  if(name==='collections' && typeof scrollToCard==='function') scrollToCard(0, false);
}

function markNavCollection(chapter){
  document.querySelectorAll('[data-nav-collection]').forEach(el=>{
    el.classList.toggle('is-current', !!chapter && el.getAttribute('data-nav-collection')===chapter);
  });
}

function openCollectionFromNav(chapter){
  switchView('collections');
  openCollection(chapter);
  const drawer=document.getElementById('mobileDrawer');
  if(drawer) drawer.classList.remove('open');
}

function openAboutFromNav(id){
  switchView('about');
  openAboutPanel(id);
  const drawer=document.getElementById('mobileDrawer');
  if(drawer) drawer.classList.remove('open');
}

function toggleMobileNav(){ document.getElementById('mobileDrawer').classList.toggle('open'); }

function openModal(title){
  document.getElementById('modalTitle').textContent = title||'Request Spec & CAD';
  document.getElementById('specModal').classList.add('open');
}
function closeModal(){ document.getElementById('specModal').classList.remove('open'); }

let toastTimer;
function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.style.display='block';
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.style.display='none',3200);
}

/* ---------- Home hero slideshow ---------- */
(function(){
  const slides=document.querySelectorAll('#homeHeroSlideshow .hero-slide');
  const dotsWrap=document.getElementById('heroDots');
  if(!slides.length) return;
  let i=0;
  slides.forEach((_,idx)=>{
    const d=document.createElement('span');
    d.className='hero-dot'+(idx===0?' active':'');
    d.onclick=()=>goTo(idx);
    dotsWrap.appendChild(d);
  });
  const dots=dotsWrap.querySelectorAll('.hero-dot');
  function goTo(idx){
    slides[i].classList.remove('active'); dots[i].classList.remove('active');
    i=idx; slides[i].classList.add('active'); dots[i].classList.add('active');
  }
  setInterval(()=>goTo((i+1)%slides.length),5500);
})();

/* ---------- About hero slideshow ---------- */
(function(){
  const slides=document.querySelectorAll('#aboutHeroSlideshow .about-hero-img');
  if(slides.length<2) return;
  let i=0;
  setInterval(()=>{
    slides[i].classList.remove('active');
    i=(i+1)%slides.length;
    slides[i].classList.add('active');
  },5500);
})();

/* ---------- About panels ---------- */
function openAboutPanel(id){
  document.querySelectorAll('.about-panel').forEach(p=>p.classList.remove('active'));
  const p=document.getElementById('panel-'+id);
  if(p) p.classList.add('active');
  document.getElementById('aboutCards').style.display='none';
  document.getElementById('aboutDetail').classList.add('active');
  const hero=document.querySelector('#view-about .about-hero');
  window.scrollTo({top:hero?hero.offsetTop+hero.offsetHeight-80:0,behavior:'smooth'});
}
function closeAboutPanel(){
  const d=document.getElementById('aboutDetail'), c=document.getElementById('aboutCards');
  if(d) d.classList.remove('active');
  if(c){ c.style.display=''; if(typeof aboutScrollTo==='function') aboutScrollTo(aboutIndex,false); }
}
/* card images reuse the panel images (stored once) */
document.querySelectorAll('[data-about-img]').forEach(function(img){
  const src=document.querySelector('#panel-'+img.getAttribute('data-about-img')+' .about-panel-media img');
  if(src){ if(!img.getAttribute('src')) img.src=src.getAttribute('src'); if(src.style.objectPosition) img.style.objectPosition=src.style.objectPosition; }
});

/* ---------- About cards carousel ---------- */
const aboutTrack=document.getElementById('aboutTrack');
const aboutDots=document.getElementById('aboutDots');
let aboutIndex=0;
function aboutCardsList(){return aboutTrack?Array.from(aboutTrack.querySelectorAll('.about-card')):[];}
function aboutUpdateDots(i){
  aboutIndex=i;
  if(aboutDots) aboutDots.querySelectorAll('.carousel-dot').forEach((d,k)=>d.classList.toggle('active',k===i));
}
function aboutScrollTo(i,smooth){
  const cards=aboutCardsList(); if(!cards.length) return;
  aboutIndex=Math.max(0,Math.min(i,cards.length-1));
  const tr=aboutTrack.getBoundingClientRect(), cr=cards[aboutIndex].getBoundingClientRect();
  aboutTrack.scrollTo({left:aboutTrack.scrollLeft+(cr.left-tr.left),behavior:smooth===false?'auto':'smooth'});
  aboutUpdateDots(aboutIndex);
}
function aboutNext(){aboutScrollTo(aboutIndex+1,true);}
function aboutPrev(){aboutScrollTo(aboutIndex-1,true);}
if(aboutTrack){
  aboutCardsList().forEach((c,idx)=>{
    const d=document.createElement('span');
    d.className='carousel-dot'+(idx===0?' active':'');
    d.setAttribute('role','button'); d.setAttribute('aria-label','Go to card '+(idx+1));
    d.onclick=()=>aboutScrollTo(idx,true);
    aboutDots.appendChild(d);
  });
  let aboutTimer;
  aboutTrack.addEventListener('scroll',()=>{
    clearTimeout(aboutTimer);
    aboutTimer=setTimeout(()=>{
      const left=aboutTrack.getBoundingClientRect().left;
      let best=0,min=Infinity;
      aboutCardsList().forEach((c,i)=>{const diff=Math.abs(c.getBoundingClientRect().left-left);if(diff<min){min=diff;best=i;}});
      aboutUpdateDots(best);
    },80);
  },{passive:true});
}

/* ---------- Collections carousel ---------- */
const carouselMeta={
  bigfive:{title:'Big Five Collection', lede:'Five sculptural interpretations of the African Big Five, shaped through the language of clay.'},
  giza:{title:'The Iconic Giza', lede:'The signature Giza family — monumental proportions, sculptural character, lifetime pieces.'},
  pottery:{title:'Architectural Pottery', lede:'Vessels, planters, urns, basins and architectural forms for distinguished settings.'},
  beadworks:{title:'Beadworks Edition', lede:'Decorative ceramic creations distinguished by intricate handmade beadwork.'},
  mila:{title:'Mila 350 Series', lede:'A family of disciplined cylindrical forms in different configurations.'},
  lamps:{title:'Lamps & Lighting', lede:'Ceramic lighting pieces that introduce material character and atmosphere.'},
  stools:{title:'Stools, Side Tables & Bench', lede:'Functional ceramic furniture with sculptural architectural proportions.'}
};

const track = document.getElementById('collectionTrack');
const dotsWrap = document.getElementById('carouselDots');
const progressEl = document.getElementById('carouselProgressText');
let currentCarouselIndex = 0;
let autoTimer = null;

function pad2(n) { return String(n).padStart(2, '0'); }

function getCarouselCards() {
  return track ? Array.from(track.querySelectorAll('.carousel-card')) : [];
}

function scrollToCard(index, smooth = true) {
  const cards = getCarouselCards();
  if (!cards.length) return;
  currentCarouselIndex = Math.max(0, Math.min(index, cards.length - 1));
  const card = cards[currentCarouselIndex];
  
  // Calculate exact scroll target relative to track scrollLeft
  const trackRect = track.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  const targetScrollLeft = track.scrollLeft + (cardRect.left - trackRect.left);

  track.scrollTo({
    left: targetScrollLeft,
    behavior: smooth ? 'smooth' : 'auto'
  });

  updateDots(currentCarouselIndex);
}

function buildCarouselDots() {
  if (!dotsWrap || !track) return;
  const cards = getCarouselCards();
  dotsWrap.innerHTML = '';
  cards.forEach((c, idx) => {
    const d = document.createElement('span');
    d.className = 'carousel-dot' + (idx === 0 ? ' active' : '');
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', `Go to collection ${idx + 1}`);
    d.onclick = () => {
      pauseAuto();
      scrollToCard(idx, true);
    };
    dotsWrap.appendChild(d);
  });
}

function updateDots(idx) {
  const cards = getCarouselCards();
  const total = cards.length || 7;
  currentCarouselIndex = idx;
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  }
  if (progressEl) {
    progressEl.textContent = `${pad2(idx + 1)} / ${pad2(total)}`;
  }
}

function pauseAuto() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
}

function carouselNext() {
  const cards = getCarouselCards();
  if (!cards.length) return;
  const next = Math.min(currentCarouselIndex + 1, cards.length - 1);
  scrollToCard(next, true);
}

function carouselPrev() {
  const cards = getCarouselCards();
  if (!cards.length) return;
  const prev = Math.max(0, currentCarouselIndex - 1);
  scrollToCard(prev, true);
}

if (track) {
  buildCarouselDots();
  scrollToCard(0, false);
  getCarouselCards().forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      openCollection(card.dataset.chapter);
    });
  });

  let scrollTimeout;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const cards = getCarouselCards();
      const trackLeft = track.getBoundingClientRect().left;
      let closestIdx = 0;
      let minDiff = Infinity;
      cards.forEach((c, i) => {
        const diff = Math.abs(c.getBoundingClientRect().left - trackLeft);
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = i;
        }
      });
      updateDots(closestIdx);
    }, 80);
  }, { passive: true });
}

/* ---------- Collection open/close ---------- */
function openCollection(chapter){
  const meta=carouselMeta[chapter]||{title:'Collection',lede:''};
  document.getElementById('collectionTitle').textContent=meta.title;
  document.getElementById('collectionLede').textContent=meta.lede;
  const cards=Array.from(document.querySelectorAll('#productsGrid .product-card'));
  const matching=cards.filter(card=>{
    const list=(card.dataset.chapters||card.dataset.chapter||'').split(/\s+/);
    return list.includes(chapter);
  });
  const total=matching.length;
  let idx=0;
  cards.forEach(card=>{
    const isMatch=matching.includes(card);
    card.style.display=isMatch?'':'none';
    if(isMatch){
      idx++;
    }
  });
  document.getElementById('collectionsDiscovery').style.display='none';
  document.getElementById('collectionView').classList.add('active');
  markNavCollection(chapter);
  window.scrollTo({top:0,behavior:'smooth'});
}
function closeCollection(){
  document.getElementById('collectionView').classList.remove('active');
  document.getElementById('collectionsDiscovery').style.display='';
  markNavCollection(null);
}

/* Deep-link */
(function(){
  const hash=location.hash.replace('#','');
  if(['home','collections','about','contact'].includes(hash)) switchView(hash);
})();
