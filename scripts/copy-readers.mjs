#!/usr/bin/env node
/**
 * 把 src/content/posts/*.reader.html 复制到 public/readers/<slug>.html
 *
 * 为什么要这一步：
 *   reader.html 里带五档字号控件（<style> + <script>），但它只是 content 目录里的
 *   普通文件，Astro 的 content collection 只读同名 .md，不会发布它。
 *   放到 public/ 下由 Astro 原样复制进 dist/，才能保住 .html 扩展名
 *   （GitHub Pages 对无扩展名文件会当二进制下载而不是渲染网页）。
 */
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src/content/posts';
const OUT = 'public/readers';

if (!fs.existsSync(SRC)) {
  console.log('[readers] 未找到源目录，跳过');
  process.exit(0);
}

// 清掉旧产物，避免删掉的笔记还留着一份
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.reader.html'));
let n = 0;

for (const f of files) {
  const slug = f.replace(/\.reader\.html$/, '');
  const md = path.join(SRC, `${slug}.md`);
  if (!fs.existsSync(md)) {
    console.log(`[readers] 跳过 ${slug}（缺同名 .md，页面无入口）`);
    continue;
  }
  fs.copyFileSync(path.join(SRC, f), path.join(OUT, `${slug}.html`));
  n += 1;
}

console.log(`[readers] 已复制 ${n} 个阅读版到 ${OUT}/`);
