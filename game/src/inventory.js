// inventory.js — the inventory strip at the bottom of the screen: what the
// keeper carries, which item is selected, and the hand-drawn SVG icons for
// each object. Click an item to pick it up in hand, click again to put it down.
import { ITEMS } from './config.js';
import { hasItem } from './state.js';

const ICONS = {
  oil: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
    <rect x="10" y="18" width="28" height="24" rx="4" fill="#b8452f"/>
    <rect x="10" y="18" width="28" height="6" fill="#8a2f1e"/>
    <rect x="19" y="11" width="10" height="8" fill="#c9a24a"/>
    <path d="M36 22 L44 14" stroke="#5a1f12" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  matches: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
    <rect x="8" y="16" width="32" height="20" rx="3" fill="#3a5a8a"/>
    <rect x="8" y="26" width="32" height="3" fill="#d98a3d"/>
    <text x="24" y="24" text-anchor="middle" font-size="8" font-weight="bold" fill="#f7efdd">KOREK</text>
    <path d="M34 16 L40 6" stroke="#e8c98d" stroke-width="3" stroke-linecap="round"/>
    <circle cx="40" cy="5" r="3" fill="#b8452f"/>
  </svg>`,
  key: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
    <circle cx="15" cy="24" r="8" fill="none" stroke="#c9a24a" stroke-width="4"/>
    <path d="M23 24 H40 M34 24 v7 M39 24 v7" stroke="#c9a24a" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
};

export function createInventoryStrip(document, onSelect) {
  const strip = document.getElementById('inventory-strip');
  const slotsEl = document.getElementById('inventory-slots');
  const labelEl = document.getElementById('inventory-label');
  return {
    render(state) {
      slotsEl.innerHTML = '';
      const ids = state.inventory;
      if (ids.length === 0) {
        labelEl.textContent = 'Tas kosong — klik benda di dunia untuk mengambilnya.';
      } else {
        labelEl.textContent = 'Klik benda untuk memakainya, lalu klik tempat tujuannya.';
      }
      ids.forEach((id, index) => {
        const item = ITEMS[id];
        const slot = document.createElement('button');
        slot.className = 'inventory-slot';
        slot.dataset.item = id;
        slot.title = `${item.name} — ${item.blurb}`;
        if (state.selectedItem === id) slot.classList.add('selected');
        slot.innerHTML = `${ICONS[item.icon] || ''}<span class="inventory-name">${item.name}</span><span class="inventory-key">${index + 1}</span>`;
        slot.addEventListener('click', (event) => {
          event.stopPropagation();
          onSelect(id);
        });
        slotsEl.appendChild(slot);
      });
      strip.classList.toggle('empty', ids.length === 0);
    },
  };
}

export function toggleSelectedItem(state, itemId) {
  if (!hasItem(state, itemId)) return;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}
