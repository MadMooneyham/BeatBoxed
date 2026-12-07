// The FM-1's real finishes, sampled from the seven variant photos a retailer lists (December 2026):
// Black, Black & Green, White & Grey, White & Green, White & Blue, Purple, Orange. Each is a body colour and a
// second colour for the keybed, the keys and the button tray. The keys carry a light stripe; the knobs are dark.
//
//   body       the top panel          keybed  the recessed key tray     key    the silicone keys
//   btnTray    the recessed button tray   btn the buttons            label  printed text on the body
//   btnLabel   text on the buttons    stripe  the light stripe on each key

export const FM1_COLORS = {
  black: {
    name: 'Black', body: '#4b4b4e', keybed: '#1f1f22', key: '#2f2f32', stripe: '#f2f2f2',
    btnTray: '#141416', btn: '#2c2c30', btnLabel: '#f0f0f0', label: '#e8e8ea', knob: '#141416',
  },
  blackGreen: {
    name: 'Black & Green', body: '#444447', keybed: '#5cb3a6', key: '#6bc4b8', stripe: '#ffffff',
    btnTray: '#57ab9e', btn: '#69c1b5', btnLabel: '#173c37', label: '#e8e8ea', knob: '#141416',
  },
  whiteGrey: {
    name: 'White & Grey', body: '#ddd4cc', keybed: '#2f3336', key: '#3b3f42', stripe: '#f2f2f2',
    btnTray: '#3a3f44', btn: '#464b51', btnLabel: '#f0f0f0', label: '#3a3a3c', knob: '#18181a',
  },
  whiteGreen: {
    name: 'White & Green', body: '#ece8df', keybed: '#5fbfb3', key: '#72cfc3', stripe: '#ffffff',
    btnTray: '#56aea0', btn: '#6cc4b7', btnLabel: '#173c37', label: '#3a3a3c', knob: '#18181a',
  },
  whiteBlue: {
    name: 'White & Blue', body: '#ece8df', keybed: '#3f5d7b', key: '#4a6988', stripe: '#eef3f8',
    btnTray: '#57728f', btn: '#63809e', btnLabel: '#f4f7fa', label: '#3a3a3c', knob: '#18181a',
  },
  purple: {
    name: 'Purple', body: '#d68dc5', keybed: '#8c5aa5', key: '#9c66b4', stripe: '#f6ecfb',
    btnTray: '#a571c4', btn: '#b17dcf', btnLabel: '#ffffff', label: '#4a2346', knob: '#1c1420',
  },
  orange: {
    name: 'Orange', body: '#e24616', keybed: '#92301f', key: '#a13324', stripe: '#ffe9dc',
    btnTray: '#a94232', btn: '#b44937', btnLabel: '#fff1ea', label: '#3b1206', knob: '#1c1210',
  },
};

/** Lighter (amt > 0) or darker (amt < 0) by a fraction, for bevels and shading. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.round(Math.max(0, Math.min(255, amt > 0 ? v + (255 - v) * amt : v * (1 + amt))));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
}

/** Is this a light colour (dark text and shadows on it)? */
export const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};
