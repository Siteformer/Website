const find = selector => document.querySelector(selector);
const views = [
  [9, 'Warehouse site and parking'],
  [2, 'Road and driveway access'],
  [5, 'Road cross-section presets'],
  [4, 'Warehouse door placement'],
  [3, 'Precast wall dimensions'],
  [1, 'SmartWalls panel layout'],
  [7, 'Layout comparison'],
  [6, 'Site coverage and floor area'],
  [8, 'Feasibility and measured costs']
];
const dialog = find('dialog');
let current = 0;

function show(image, id) {
  const [number, label] = views.find(([n]) => n === Number(id));
  image.alt = label;
  image.src = 'images/' + number + '.png?v=full3';
  image.dataset.view = number;
}

function slide(index) {
  current = (index + views.length) % views.length;
  const [number] = views[current];
  show(find('dialog img'), number);
  find('#original').href = find('dialog img').src;
}

document.querySelectorAll('.open').forEach(button => {
  button.onclick = () => {
    const image = button.querySelector('img') || find('.screen img');
    slide(views.findIndex(([n]) => n === Number(button.dataset.image || image.dataset.view || 9)));
    dialog.showModal();
  };
});
find('#close').onclick = () => dialog.close();
find('#prev').onclick = () => slide(current - 1);
find('#next').onclick = () => slide(current + 1);
dialog.onkeydown = event => {
  if (event.key === 'ArrowRight') slide(current + 1);
  if (event.key === 'ArrowLeft') slide(current - 1);
};

const tabs = [...document.querySelectorAll('.tabs button')];
const intro = find('.intro');
const stage = find('.stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active = 0;
let visible = true;

// Keep the outgoing screen visible until the next full-resolution PNG decodes.
async function transition(button, id) {
  const previous = button.querySelector('img');
  const incoming = new Image();
  const ticket = String(id);
  button.dataset.request = ticket;
  show(incoming, id);
  try { await incoming.decode(); } catch { return; }
  if (button.dataset.request !== ticket || !previous.isConnected) return;
  button.querySelector('.outgoing')?.remove();
  if (previous.src === incoming.src) { previous.dataset.view = ticket; return; }
  const startTransform = getComputedStyle(previous).transform;
  previous.replaceWith(incoming);
  if (reduced.matches) return;
  previous.className = 'outgoing';
  previous.alt = '';
  previous.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  button.append(previous);
  const timing = {duration:950, easing:'cubic-bezier(.22,.7,.22,1)'};
  previous.animate([{opacity:1,transform:startTransform},
    {opacity:0,transform:'translateX(-3%) scale(.92)'}],timing)
    .onfinish = () => previous.remove();
  incoming.animate([{opacity:0,transform:'translateX(3%) scale(.92)'},{}],timing);
}

function selectView(index) {
  active = index;
  tabs.forEach((tab,i) => tab.setAttribute('aria-pressed', i === index));
  transition(find('.screen'), tabs[index].dataset.view);
  // Restart the progress line even when the same view is selected twice.
  tabs[index].getAnimations({subtree:true}).forEach(animation => {
    if (animation.animationName === 'progress') animation.currentTime = 0;
  });
}
tabs.forEach((tab,index) => tab.onclick = () => selectView(index));
find('.tabs').addEventListener('animationend', event => {
  if (event.animationName === 'progress' && event.target === tabs[active] && !reduced.matches)
    selectView((active + 1) % tabs.length);
});

function syncMotion() {
  intro.classList.toggle('resting', !visible || document.hidden || dialog.open);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(stage);
document.addEventListener('visibilitychange', syncMotion);
new MutationObserver(syncMotion).observe(dialog,{attributes:true,attributeFilter:['open']});

intro.onpointermove = event => {
  if (reduced.matches || event.pointerType !== 'mouse' || innerWidth < 761) return;
  stage.style.setProperty('--pan', (event.clientX / innerWidth - .5) * 25 + 'px');
  stage.style.setProperty('--lift', (event.clientY / innerHeight - .5) * 14 + 'px');
};
intro.onpointerleave = () => stage.removeAttribute('style');
reduced.onchange = () => {
  intro.onpointerleave();
  document.querySelectorAll('.outgoing').forEach(node => node.remove());
};

const menu = find('.toggle');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  find('nav').classList.toggle('visible', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && find('nav').classList.contains('visible')) {
    toggleMenu(false);
    menu.focus();
  }
});
find('#year').textContent = new Date().getFullYear();

// Native scrolling drives the scale and depth. Reading backwards reverses the sequence.
const tour = find('#workflows');
// Overlay geometry uses the same 640 x 345 reference plane as the screenshots.
const paths = {
  9: [
    'M218 294L345 225Q357 219 361 205L399 110',
    ...Array.from({length:22}, (_,i)=>{
      const x=205+4.9*i, y=238-2.2*i;
      return 'M'+x+' '+y+'l-9 -10 4.9 -2.2 9 10Z';
    }),
    'M221 95L266 83 371 124 354 154Z'
  ],
  1: Array.from({length:14},(_,i)=>{
    const x=55.5+i*30.8, y=82+Math.abs(7-i)*1.65;
    return 'M'+x+' '+y+'l30.8 '+(i<7?-1.65:1.65)+'V221H'+x+'Z';
  }),
  3:['M109 93L502 176','M209 134L238 141 246 184 215 174Z','M323 189L332 191 333 211 324 207Z','M376 174L429 186 424 238 374 223Z'],
  7:['M28 115L207 65 250 99 71 149Z','M345 115L481 78 524 111 387 149Z','M481 78L500 88 523 81 565 122 524 134 524 111Z'],
  8:['M81 188L252 165 272 187 215 217 74 238Z','M82 244L226 224 369 148','M405 222H536V295H405Z']
};
for (const model of document.querySelectorAll('.model')){
  const items=paths[model.dataset.image];
  items.forEach((d,index)=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    path.setAttribute('pathLength','1');
    path.style.setProperty('--lag', (index/items.length*1.6)+'s');
    model.querySelector('svg').append(path);
  });
}
const chapters = [...tour.querySelectorAll('.chapter')].map(article => ({
  article, scene:article.querySelector('.scene'),
  lines:[...article.querySelector('.story').children]
}));
const clamp = value => Math.max(0, Math.min(1,value));
let queued = false;
function drawTour(){
  queued = false;
  if (!tour.classList.contains('touring')) return;
  const bounds = chapters.map(({article}) => article.getBoundingClientRect());
  const height = bounds[0].height;
  const steps = bounds.map(rect => clamp(1 - rect.top / height));
  chapters.forEach(({article,scene,lines},i) => {
    const progress = steps[i];
    const next = steps[i+1] || 0;
    article.inert = next > .92;
    article.classList.toggle("active", progress > .1 && next < .96);
    if (progress === 0 || next === 1) return;
    const rise = 1 - progress;
    scene.style.transform = 'rotateX(' + rise*15 + 'deg) scale(' + (1 - .36*rise - .055*next) + ')';
    scene.style.borderRadius = (rise*48) + 'px';
    scene.style.rotate = "y " + ((i%2 ? -1 : 1) * (rise*13-next*9)) + "deg";
    scene.style.setProperty('--fill', (i + progress) / chapters.length);
    lines.forEach((line,n) => {
      const enter = clamp((progress - .28 - n*.1) / .4);
      line.style.opacity = enter;
      line.style.transform = "translate(" + ((i%2 ? 1 : -1)*(1-enter)*70) + "px," + ((1-enter)*60-next*85) + "px)";
    });
  });
}
function queueTour(){
  if (!queued) { queued=true; requestAnimationFrame(drawTour); }
}
function configureTour(){
  tour.classList.toggle("touring", !reduced.matches && innerHeight >= 580);
  const enoughSpace = innerHeight >= 580 && chapters.every(({article})=>{
    const copy=article.querySelector('.story');
    return copy.scrollHeight < innerHeight * (innerWidth/innerHeight <= 4/3 ? .46 : .8);
  });
  tour.classList.toggle('touring', !reduced.matches && enoughSpace);
  if (!tour.classList.contains('touring')){
    chapters.forEach(({article,scene,lines})=>{
      article.inert=false; article.classList.remove("active");
      [scene,...lines].forEach(node=>node.removeAttribute('style'));
    });
  }
  queueTour();
}
window.addEventListener('scroll',queueTour,{passive:true});
window.addEventListener('resize',configureTour);
reduced.addEventListener('change',configureTour);
document.fonts.ready.then(configureTour);
configureTour();

if(!reduced.matches){
  const reveals = new IntersectionObserver(entries=>{
    for (const entry of entries) if(entry.isIntersecting){
      reveals.unobserve(entry.target);
      if(!reduced.matches)entry.target.animate([{opacity:0,transform:'translateY(28px)'},{}],
        {duration:650,delay:entry.target.closest('#signup') ? [...entry.target.parentElement.children].indexOf(entry.target)*85 : entry.target.matches(':last-child')?120:0,fill:'backwards',easing:'ease-out'});
    }
  });
  document.querySelectorAll('.generators a,#automation h2,#about>div,#signup>small,#signup>h2,#signup>p,#signup>form,footer>*').forEach(node=>reveals.observe(node));
}

const signup = find('#signup form');
signup.addEventListener('submit',async event=>{
  event.preventDefault();
  const button = signup.querySelector('button');
  const status = signup.querySelector('[role=status]');
  if(button.disabled) return;
  button.disabled = true;
  status.textContent = 'Saving your signup…';
  try {
    const response = await fetch(signup.action,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(new FormData(signup))),
      signal:AbortSignal.timeout(12000)
    });
    if(response.status === 400){
      status.textContent = 'Check your email address and try again.';
      signup.elements.email.focus();
    } else if(response.status === 204){
      signup.reset();
      signup.classList.add('saved');
      status.textContent = 'You’re on the list. We’ll email you when Developa 3D launches.';
    } else throw Error();
  } catch {
    status.textContent = 'We couldn’t confirm your signup. Please try again.';
  } finally { button.disabled = false; }
});
