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
  image.src = 'images/' + number + '.png';
  image.dataset.view = number;
}

function slide(index) {
  current = (index + views.length) % views.length;
  const [number, label] = views[current];
  show(find('dialog img'), number);
  find('#original').href = find('dialog img').src;
  find('#caption').textContent = (current + 1) + ' / ' + views.length + ' · ' + label;
}

document.querySelectorAll('.open').forEach(button => {
  button.onclick = () => {
    const image = button.querySelector('img') || find('.screen img');
    slide(views.findIndex(([n]) => n === Number(image.dataset.view || (button.matches('.detail') ? 2 : 9))));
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

const tabs = document.querySelectorAll('.tabs button');
tabs.forEach(tab => {
  tab.onclick = () => {
    tabs.forEach(item => item.setAttribute('aria-pressed', item === tab));
    show(find('.screen img'), tab.dataset.view);
  };
});
document.querySelectorAll('details').forEach(item => {
  item.ontoggle = () => {
    if (item.open) show(find('.detail img'), item.dataset.view);
  };
});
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
