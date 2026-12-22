/* ---------- Filled icon set: solid shapes for every object icon; plain marks (x, +, −, arrows, ticks) stay as bold strokes ---------- */
Object.assign(ICONS,{
 flash:'<path d="M13.6 2.2 4.8 13.4c-.4.5 0 1.2.6 1.2h5.2l-1.2 7c-.1.7.8 1.1 1.2.5l8.6-11.3c.4-.5 0-1.2-.6-1.2h-5.2l1.4-6.9c.1-.7-.8-1.1-1.2-.5z"/>',
 flashOff:'<path d="M13.6 2.2 9.3 7.7l8.1 8.1 2.4-3.1c.4-.5 0-1.2-.6-1.2h-5.2l1.4-6.9c.1-.7-.8-1.1-1.2-.5zM7.4 10.1l-2.6 3.3c-.4.5 0 1.2.6 1.2h5.2l-1.2 7c-.1.7.8 1.1 1.2.5l3.1-4.1z"/><rect x="11.2" y="-1.6" width="1.8" height="27.2" rx=".9" transform="rotate(-45 12 12)"/>',
 /* food macros: protein (shaker, veg-friendly), calories (flame), carbs (wheat), fat (oil drop) */
 copy:'<rect x="8" y="8" width="13.5" height="13.5" rx="3"/><path d="M5.2 15.8A2.6 2.6 0 0 1 2.5 13.2V5.3A2.8 2.8 0 0 1 5.3 2.5h7.9a2.6 2.6 0 0 1 2.6 2.7H7.4a2.2 2.2 0 0 0-2.2 2.2z"/>',
 trash:'<rect x="3" y="4.6" width="18" height="2.5" rx="1.25"/><path d="M9 3.6A1.6 1.6 0 0 1 10.6 2h2.8A1.6 1.6 0 0 1 15 3.6v1.2H9z"/><path fill-rule="evenodd" d="M5 8.6h14l-.9 11.1A2.5 2.5 0 0 1 15.6 22H8.4a2.5 2.5 0 0 1-2.5-2.3zm4.2 3a.9.9 0 0 0-.9.9v5.3a.9.9 0 0 0 1.8 0v-5.3a.9.9 0 0 0-.9-.9zm5.6 0a.9.9 0 0 0-.9.9v5.3a.9.9 0 0 0 1.8 0v-5.3a.9.9 0 0 0-.9-.9z"/>',
 clip:'<path fill-rule="evenodd" d="M7 4h1.3v.4A1.7 1.7 0 0 0 10 6.1h4a1.7 1.7 0 0 0 1.7-1.7V4H17a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm2 7.8a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2zm0 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2z"/><rect x="9.4" y="2" width="5.2" height="3.4" rx="1.2"/>',
 scale:'<g class="ic-plate"><rect x="3" y="3" width="18" height="2.6" rx="1.3"/><rect x="10.8" y="5" width="2.4" height="2.6"/></g><path fill-rule="evenodd" d="M5.5 8h13a2.5 2.5 0 0 1 2.5 2.5V19a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 19v-8.5A2.5 2.5 0 0 1 5.5 8zm3 3.2a1 1 0 0 0-1 1v2.6a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-2.6a1 1 0 0 0-1-1z"/>',
 eye:'<path fill-rule="evenodd" d="M12 5c6.5 0 10 7 10 7s-3.5 7-10 7S2 12 2 12s3.5-7 10-7zM8.6 12a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z"/><circle cx="12" cy="12" r="1.7"/>',
 send:'<path d="M21.5 2.5 14.6 21.3a.8.8 0 0 1-1.5 0l-2.7-7.2-7.2-2.7a.8.8 0 0 1 0-1.5z"/>'
});
const ICONF=new Set(["flash", "flashOff", "protein", "kcal", "carbs", "fat", "home", "dumbbell", "grid", "plan", "chart", "user", "calendar", "trophy", "target", "copy", "trash", "download", "upload", "clip", "camera", "image", "cup", "scale", "pencil", "clock", "flag", "layers", "heart", "ruler", "cake", "eye", "chat", "send", "search", "flame", "bolt", "coach", "star", "menu", "dots", "play", "pause"]);
