// config.js — every fixed number, colour and line of dialogue for
// "Penjaga Lentera Terakhir". One place to tune the game without touching logic.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const WALK_SPEED_PX_PER_SEC = 280;
export const GROUND_Y = 560; // the cliff walk line (scene: cliff)
export const LAMP_ROOM_FLOOR_Y = 600; // the lamp room walk line (scene: lamp)

// Palette: a dusk coast — indigo sky, ember horizon, warm lamp gold.
export const PALETTE = {
  skyTop: '#1c2450',
  skyMid: '#4a3a72',
  skyLow: '#c96a3b',
  horizonGlow: '#f2a65a',
  seaDeep: '#16283e',
  seaLight: '#2e5a74',
  cliffDark: '#2b2333',
  cliffLight: '#4a3a4d',
  lighthouseWhite: '#f4ead8',
  lighthouseRed: '#b8452f',
  lampGold: '#ffd97a',
  lampGlow: 'rgba(255, 205, 110, 0.55)',
  keeperCoat: '#2f5d8a',
  keeperScarf: '#e8b93c',
  sailorShirt: '#d8d3c3',
  sailorCap: '#3a4a5a',
  catOrange: '#d98a3d',
  uiInk: '#241f2e',
  uiPaper: '#f7efdd',
};

export const GAME_TITLE = 'Penjaga Lentera Terakhir';
export const GAME_SUBTITLE = 'sebuah point-and-click tentang cahaya yang pulang';

// The whole puzzle chain, in story order. Each step names the item, the
// hotspot it belongs to, and the flag it sets — dialogue.js reads these
// so the NPCs can remember what the player has done.
export const PUZZLE_CHAIN = [
  { id: 'take-oil', item: 'oil', hotspot: 'oilCan', sets: 'hasOil' },
  { id: 'take-matches', item: 'matches', hotspot: 'matchbox', sets: 'hasMatches' },
  { id: 'sailor-gives-key', item: 'brassKey', hotspot: 'sailor', sets: 'hasKey' },
  { id: 'unlock-door', item: 'brassKey', hotspot: 'door', sets: 'doorUnlocked' },
  { id: 'fill-lamp', item: 'oil', hotspot: 'lamp', sets: 'lampFilled' },
  { id: 'light-lamp', item: 'matches', hotspot: 'lamp', sets: 'lampLit' },
];

export const ITEMS = {
  oil: {
    id: 'oil',
    name: 'Kaleng Minyak',
    blurb: 'Minyak tanah, masih setengah penuh — cukup untuk semalam.',
    icon: 'oil',
  },
  matches: {
    id: 'matches',
    name: 'Kotak Korek',
    blurb: 'Korek kayu. Kering, untungnya.',
    icon: 'matches',
  },
  brassKey: {
    id: 'brassKey',
    name: 'Kunci Kuningan',
    blurb: 'Kunci ruang lampu, warisan dari ayah Arka.',
    icon: 'key',
  },
};

// Every line the characters say. Dialogue is chosen by game state, so the
// NPCs remember what the player already did.
export const LINES = {
  intro: {
    speaker: 'Arka',
    text: 'Badai datang malam ini. Lentera harus menyala sebelum gelap — atau kapal-kapal takkan pulang.',
  },
  sailorFirst: {
    speaker: 'Pak Darto',
    text: 'Kau penjaganya, ya? Kapal-kapal kami masih di laut… Nyalakan lenteranya, Nak. Ini kunci ruang lampu — aku yang pegang sejak zaman ayahmu.',
  },
  sailorAfterKey: {
    speaker: 'Pak Darto',
    text: 'Kunci sudah di tanganmu. Cepat, langit makin gelap. Mochi percaya padamu — dan aku juga.',
  },
  sailorAfterLamp: {
    speaker: 'Pak Darto',
    text: 'Terang! Lihat, cahayanya menembus awan! Kapal-kapal bisa pulang. Kau hebat, Nak.',
  },
  catFirst: {
    speaker: 'Mochi',
    text: 'Meong! (Mochi menggosokkan kepalanya ke kakimu, lalu menatap mercusuar — seolah berkata: ayo, cepat.)',
  },
  catAfterLamp: {
    speaker: 'Mochi',
    text: 'Mrrr… (Mochi meringkuk di dekat lampu yang hangat, mendengkur puas.)',
  },
  oilLook: {
    speaker: 'Arka',
    text: 'Kaleng minyak tanah. Masih setengah penuh — cukup untuk semalam.',
  },
  oilTake: {
    speaker: 'Arka',
    text: 'Minyaknya kubawa. Sekarang butuh api.',
  },
  matchesLook: {
    speaker: 'Arka',
    text: 'Kotak korek. Kering, untungnya — hujan belum sampai sini.',
  },
  matchesTake: {
    speaker: 'Arka',
    text: 'Koreknya kubawa. Tinggal lampunya.',
  },
  doorLocked: {
    speaker: 'Arka',
    text: 'Terkunci. Kunci ruang lampu dipegang Pak Darto.',
  },
  doorUnlocked: {
    speaker: 'Arka',
    text: 'Kuncinya cocok. Tangga ke ruang lampu terbuka.',
  },
  lampLookEmpty: {
    speaker: 'Arka',
    text: 'Lentera raksasa. Kacanya berdebu, tapi lensanya masih jernih. Sayang — tangkinya kosong.',
  },
  lampLookFilled: {
    speaker: 'Arka',
    text: 'Tangki sudah penuh, sumbu sudah basah. Tinggal api.',
  },
  lampOilPoured: {
    speaker: 'Arka',
    text: 'Minyak dituang perlahan. Bau tanahnya naik — bau malam-malam ayah dulu menyalakan lampu ini.',
  },
  lampMatchesTooSoon: {
    speaker: 'Arka',
    text: 'Percuma menyalakan korek — lampunya masih kosong. Minyak dulu, baru api.',
  },
  lampLit: {
    speaker: 'Arka',
    text: 'Api menyambar sumbu… dan cahaya pun bangun. Lentera Terakhir menyala lagi!',
  },
  crankLook: {
    speaker: 'Arka',
    text: 'Engkol pemutar lensa. Nanti, kalau lampu sudah menyala, lensa ini yang memutar cahayanya ke laut.',
  },
  windowLook: {
    speaker: 'Arka',
    text: 'Awan badai menumpuk di cakrawala. Tidak lama lagi hujan turun.',
  },
  wrongItemOnDoor: {
    speaker: 'Arka',
    text: 'Bukan itu kuncinya. Pintu ini hanya mau dibuka Kunci Kuningan.',
  },
  wrongItemOnLamp: {
    speaker: 'Arka',
    text: 'Itu tidak ada gunanya untuk lampu. Lampu butuh minyak, lalu api.',
  },
  wrongItemOnSailor: {
    speaker: 'Pak Darto',
    text: 'Hmm, bukan itu yang kubutuhkan. Yang kubutuhkan cuma satu: lentera itu menyala.',
  },
  walkToDoor: {
    speaker: 'Arka',
    text: 'Ruang lampu ada di puncak. Tangga batunya dingin dan berliku.',
  },
  ending: {
    speaker: 'Arka',
    text: 'Cahaya lentera menembus badai. Di kejauhan, lampu-lampu kapal menjawab satu per satu — mereka pulang.',
  },
};

export const OBJECTIVES = {
  start: 'Tujuan: siapkan minyak dan api, lalu nyalakan lentera.',
  hasOilAndMatches: 'Tujuan: minta kunci ruang lampu pada Pak Darto.',
  hasKey: 'Tujuan: buka pintu mercusuar dan naik ke ruang lampu.',
  inLampRoom: 'Tujuan: isi lampu dengan minyak, lalu nyalakan dengan korek.',
  lampFilled: 'Tujuan: nyalakan lampu dengan korek!',
  done: 'Lentera menyala. Pulau Karang selamat.',
};
