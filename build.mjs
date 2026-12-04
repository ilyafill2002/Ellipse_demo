import { mkdir, copyFile, cp } from 'node:fs/promises';
await mkdir('dist', { recursive:true });
for (const file of ['index.html','styles.css','app.js','hero-carousel.js','atmosphere-scroll.js','invitation-reveal.js','footer-rotation.js','age-gate.js','hero-parallax.js','sticky-header.js','rooms-section.js','rooms-section.css']) await copyFile(file,`dist/${file}`);
await cp('assets','dist/assets',{recursive:true});
console.log('Готово: dist/');
