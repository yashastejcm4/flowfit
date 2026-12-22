/* ---------- Flowfit icon family (v5) ----------
   Filled, 24 grid, 20-unit live area, outer corners 3, details cut out 2 units wide. Small glyphs
   (arrows, plus, tick, close) are 2.25 strokes so they carry the same weight as the filled shapes. */
Object.assign(ICONS,{
 home:'<path fill-rule="evenodd" d="M10.7 2.9a2 2 0 0 1 2.6 0l7 5.95A2 2 0 0 1 21 10.4V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7.6a2 2 0 0 1 .7-1.55zM9 15a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2z"/>',
 plan:'<path fill-rule="evenodd" d="M7 2h10a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM7 8a1.2 1.2 0 1 0 2.4 0A1.2 1.2 0 1 0 7 8zM12 7a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2zM7 12a1.2 1.2 0 1 0 2.4 0A1.2 1.2 0 1 0 7 12zM12 11a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2zM7 16a1.2 1.2 0 1 0 2.4 0A1.2 1.2 0 1 0 7 16zM12 15a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2z"/>',
 food:'<path d="M12 3.2c3.5 0 6.4 2.3 7.2 5.4.2.6-.3 1.1-.9 1.1H5.7c-.6 0-1.1-.5-.9-1.1C5.600 5.500 8.500 3.200 12 3.200z"/><path d="M3.200 11.700h17.600c.7 0 1.200.6 1.200 1.300-.4 3.200-2.300 5.900-5 7.400v.3c0 .7-.6 1.300-1.300 1.300H8.300c-.7 0-1.300-.6-1.300-1.300v-.3c-2.700-1.500-4.600-4.200-5-7.400 0-.7.5-1.300 1.200-1.300z"/>',
 chart:'<rect x="3" y="13" width="4.800" height="8" rx="1.600"/><rect x="9.600" y="8" width="4.800" height="13" rx="1.600"/><rect x="16.200" y="3" width="4.800" height="18" rx="1.600"/>',
 flag:'<path d="M5.200 2c.7 0 1.200.5 1.200 1.200V4h11.900c.9 0 1.500 1 1 1.800L17.300 9l2 3.200c.5.800-.1 1.800-1 1.800H6.400v6.800a1.200 1.200 0 0 1-2.400 0V3.200C4 2.500 4.500 2 5.200 2z"/>'
});
['home','dumbbell','plan','food','chart','user','calendar','layers','clock','protein','kcal','fat','cup','camera','image','pencil','trophy','flag'].forEach(k=>ICONF.add(k));
