const { chromium } = require("playwright");
const C = { bg:"#0B1220", bg2:"#111B33", ink:"#F4F6FB", mute:"#8FA0C2", a:"#4F8CFF", b:"#35D6B0", c:"#FFB547", d:"#FF6B8B" };
// Biểu tượng: 1 nút gốc phân nhánh ra 4 kênh
const mark = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <g stroke="${C.mute}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7">
    <path d="M62 100 C100 100 100 44 148 44"/><path d="M62 100 C100 100 100 78 148 78"/>
    <path d="M62 100 C100 100 100 122 148 122"/><path d="M62 100 C100 100 100 156 148 156"/></g>
  <circle cx="148" cy="44" r="13" fill="${C.a}"/><circle cx="148" cy="78" r="13" fill="${C.b}"/>
  <circle cx="148" cy="122" r="13" fill="${C.c}"/><circle cx="148" cy="156" r="13" fill="${C.d}"/>
  <circle cx="52" cy="100" r="26" fill="${C.ink}"/></svg>`;
const base = (w,h,body) => `<html><body style="margin:0;width:${w}px;height:${h}px;background:radial-gradient(120% 120% at 15% 0%,${C.bg2},${C.bg});font-family:'Inter','Segoe UI',Arial,sans-serif;color:${C.ink};overflow:hidden">${body}</body></html>`;
const word = (fs,tag) => `<div style="font-weight:800;font-size:${fs}px;letter-spacing:-.02em;line-height:1">CD <span style="color:${C.a}">Demo</span> Lab</div>${tag?`<div style="font-size:${fs*.36}px;color:${C.mute};margin-top:${fs*.3}px">Viết một lần · Đăng mọi kênh</div>`:""}`;
const items = {
  "avatar.png":[1024,1024,base(1024,1024,`<div style="display:flex;align-items:center;justify-content:center;height:100%">${mark(700)}</div>`)],
  "facebook-cover.png":[1640,624,base(1640,624,`<div style="display:flex;align-items:center;justify-content:center;gap:70px;height:100%">${mark(300)}<div>${word(112,true)}</div></div>`)],
  "youtube-banner.png":[2560,1440,base(2560,1440,`<div style="display:flex;align-items:center;justify-content:center;gap:60px;height:100%">${mark(260)}<div>${word(100,true)}</div></div>`)],
  "post-square.png":[1080,1080,base(1080,1080,`<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:50px;height:100%">${mark(380)}<div style="text-align:center">${word(92,true)}</div></div>`)],
};
(async()=>{const b=await chromium.launch();
 for(const [f,[w,h,html]] of Object.entries(items)){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent(html);await p.screenshot({path:f});await p.close();}
 await b.close();})();
