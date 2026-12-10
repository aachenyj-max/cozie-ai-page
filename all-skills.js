const allSkills = {
  lactation: ['Lactation Plan', 'lactation'],
  pumping: ['Pumping Log', 'pumping'],
  feeding: ['Feeding Log', 'feeding'],
  diaper: ['Diaper Log', 'diaper'],
  reminders: ['Reminder List', 'reminder'],
  weekly: ['Pumping Weekly', 'trends'],
  monthly: ['Pumping Monthly', 'trends'],
  setup: ['Quick Setup Guide', 'lactation'],
  feature: ['Feature Guide', 'lactation'],
  accessories: ['Accessories', 'lactation'],
};

const allSkillGroups = [
  ['Recently Used', ['lactation', 'pumping', 'feeding', 'diaper']],
  ['Schedule Management', ['lactation', 'reminders']],
  ['Data Records', ['pumping', 'feeding', 'diaper']],
  ['Data Analysis', ['weekly', 'monthly']],
  ['Device Management', ['setup', 'feature', 'accessories']],
];

export function installAllSkillsStyles(root) {
  const style = document.createElement('style');
  style.textContent = `
    .all-skills-overlay {
      --all-skills-ink: #240f1b;
      position: absolute; inset: var(--all-skills-top, 0px) 0 0; z-index: 60;
      display: flex; align-items: end; background: #240f1b3d;
    }
    .all-skills-sheet {
      box-sizing: border-box; display: flex; flex-direction: column;
      width: 100%; max-height: 100%; padding-bottom: 16px;
      overflow: hidden; border-radius: 38px 38px 0 0;
      background: #f9f7f5; color: var(--all-skills-ink);
      font-family: "Cozie Home Aeonik", "Aeonik Soft Pro", sans-serif;
      animation: all-skills-rise 220ms cubic-bezier(.2,.75,.22,1) both;
    }
    @keyframes all-skills-rise { from { transform: translateY(100%); } }
    .all-skills-header {
      flex: none; padding-top: 16px;
      background: linear-gradient(#f8f7f9, #f8f7f900 60px);
    }
    .all-skills-sheet button {
      box-sizing: border-box; border: 0; color: inherit; cursor: pointer;
    }
    .all-skills-sheet button:focus-visible { outline: 2px solid #770523; outline-offset: -2px; }
    .all-skills-sheet button:active { background-color: #f2e7eb; }
    .all-skills-back {
      position: relative; isolation: isolate; display: grid; place-items: center;
      width: 44px; height: 44px; padding: 0; margin: 0 0 0 16px;
      border-radius: 50%; background: #ffffff80; box-shadow: inset 0 0 0 1px #fff8;
    }
    .all-skills-back::before {
      content: ""; position: absolute; inset: -2px; z-index: -1;
      border-radius: 50%; background: #0000000a; filter: blur(10px);
      mask: var(--all-skills-back-mask) center / 196px no-repeat;
      pointer-events: none;
    }
    .all-skills-sheet h2 {
      margin: 0; text-align: center; letter-spacing: -.48px;
      font: 400 24px/29px "Cozie Home Exposure", "Exposure", Georgia, serif;
    }
    .all-skills-content {
      display: grid; gap: 24px; overflow: auto; overscroll-behavior: contain;
      padding: 24px 20px 16px; scrollbar-width: thin;
    }
    .all-skills-group h3 {
      margin: 0 0 12px; color: #776b72; letter-spacing: .28px;
      font: 400 14px/18px "Cozie Home Aeonik", "Aeonik Soft Pro", sans-serif;
    }
    .all-skills-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 8px; }
    .all-skills-item {
      display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 32px;
      margin: 0; padding: 5px 10px; border-radius: 100px; background: white; text-align: start;
      font: 400 13px/18px "Cozie Home Aeonik", "Aeonik Soft Pro", sans-serif;
      letter-spacing: .26px;
    }
    .all-skills-icon { width: 16px; height: 16px; display: grid; place-items: center; flex: none; }
    .all-skills-icon img, .all-skills-back img { display: block; max-width: none; }
    .all-skills-icon-pumping { width: 24px; height: 22px; }
    :is(.all-skills-icon-pumping, .all-skills-icon-feeding) { opacity: .7; }
    .all-skills-icon-feeding img { transform: rotate(45deg) scale(.76); }
    .all-skills-icon-diaper img { transform: scale(.8); }
    @media (prefers-reduced-motion: reduce) { .all-skills-sheet { animation: none; } }
  `;
  root.append(style);
}

export function openAllSkills({ host, background, opener, select, onClose, getOpener = () => opener }) {
  const asset = path => path;
  const overlay = document.createElement('div');
  overlay.className = 'all-skills-overlay';
  const sheet = document.createElement('section');
  sheet.className = 'all-skills-sheet';
  sheet.dataset.nodeId = '1244:7624';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'all-skills-title');
  const header = document.createElement('header');
  header.className = 'all-skills-header';
  const back = document.createElement('button');
  back.className = 'all-skills-back';
  back.type = 'button';
  back.setAttribute('aria-label', 'Back to conversation');
  const image = name => {
    const img = document.createElement('img');
    img.src = asset('assets/all-skills-' + name + '.svg');
    img.alt = '';
    img.draggable = false;
    return img;
  };
  back.append(image('back'));
  back.style.setProperty('--all-skills-back-mask', 'url("' + asset('assets/all-skills-blur.svg') + '")');
  const title = document.createElement('h2');
  title.id = 'all-skills-title';
  title.textContent = 'All Skills';
  header.append(back, title);

  const content = document.createElement('div');
  content.className = 'all-skills-content';
  for (const [label, keys] of allSkillGroups) {
    const group = document.createElement('section');
    group.className = 'all-skills-group';
    const heading = document.createElement('h3');
    heading.textContent = label;
    const grid = document.createElement('div');
    grid.className = 'all-skills-grid';
    for (const key of keys) {
      const [name, icon] = allSkills[key];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'all-skills-item';
      const slot = document.createElement('span');
      slot.className = 'all-skills-icon all-skills-icon-' + icon;
      slot.append(image(icon));
      item.append(slot, name);
      item.onclick = () => {
        close();
        select(key, name);
      };
      grid.append(item);
    }
    group.append(heading, grid);
    content.append(group);
  }
  sheet.append(header, content);
  overlay.append(sheet);

  function close({ restoreFocus = true } = {}) {
    if (!overlay.isConnected) return;
    overlay.remove();
    background.inert = false;
    const trigger = getOpener();
    trigger?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger?.focus({ preventScroll: true });
    onClose?.();
  }

  back.onclick = () => close();
  overlay.onclick = event => { if (event.target === overlay) close(); };
  overlay.onkeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    if (event.key === 'Tab') {
      const controls = sheet.querySelectorAll('button');
      const last = controls[controls.length - 1];
      if (event.target === (event.shiftKey ? back : last)) {
        event.preventDefault();
        (event.shiftKey ? last : back).focus();
      }
    }
  };
  host.append(overlay);
  background.inert = true;
  opener.setAttribute('aria-expanded', 'true');
  back.focus({ preventScroll: true });
  return close;
}
