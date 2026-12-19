// Builds blogger/post.html: the whole game plus its article, ready to paste into Blogger's HTML view.
// Run with: npm run build:blogger
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
let html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

// Inline any files the build left outside index.html. Functions are used so "$" in code is kept as it is.
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="\.?\/(assets\/[^"]+)"[^>]*>/g,
  (_, file) => `<style>${fs.readFileSync(path.join(DIST, file), 'utf8')}</style>`);
html = html.replace(/<script[^>]+src="\.?\/(assets\/[^"]+)"[^>]*><\/script>/g,
  (_, file) => `<script type="module">${fs.readFileSync(path.join(DIST, file), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`);
if (/(src|href)="\.?\/assets\//.test(html)) throw new Error('Some build files were not inlined');

// Base64 keeps Blogger's editor from changing the game code. The game runs in its own frame, away from the blog theme.
const data = Buffer.from(html).toString('base64');
const article = fs.readFileSync('blogger/article.html', 'utf8');
const post = `<div id="dfb-box" style="background:#0b1030;position:relative;width:100%;height:80vh;min-height:480px;max-height:760px;overflow:hidden;border-radius:8px"></div>
<p><button id="dfb-full" type="button" style="font:600 16px sans-serif;padding:10px 18px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;cursor:pointer">Full screen</button></p>
${article}
<script>
(function () {
  var bytes = Uint8Array.from(atob("${data}"), function (c) { return c.charCodeAt(0); });
  var frame = document.createElement("iframe");
  frame.title = "Dino Freeze Blast";
  frame.allow = "autoplay; fullscreen";
  frame.style.cssText = "border:0;width:100%;height:100%;display:block";
  frame.src = URL.createObjectURL(new Blob([bytes], { type: "text/html;charset=utf-8" }));
  var box = document.getElementById("dfb-box");
  box.appendChild(frame);
  document.getElementById("dfb-full").onclick = function () {
    if (frame.requestFullscreen) frame.requestFullscreen(); else window.open(frame.src);
  };
})();
</script>
`;
fs.writeFileSync('blogger/post.html', post);
console.log(`blogger/post.html: ${Math.round(post.length / 1024)} KB`);
