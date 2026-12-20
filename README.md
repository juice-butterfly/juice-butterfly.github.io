# 个人网站（juice-butterfly.github.io）

张国志（juice）的个人网站。单页手写 HTML/CSS/JS，零构建、零 npm 依赖，双击 `index.html` 即可打开。

## 结构

```
index.html            单页全文（中文直接写在 HTML 里）
404.html              猫贴纸 404（GitHub Pages 用户站自动启用）
robots.txt / sitemap.xml / .nojekyll / .gitignore
assets/
  css/site.css        设计令牌 + 布局 + 打印 + reduced-motion
  js/site.js          details 深链展开 + scrollspy + 滚动渐入
  favicon.svg         爪印
  img/                项目截图（webp）+ 猫贴纸
    parallax/         首尾双幕 2.5D 视差图层（共 7 张 WebP，约 0.29 MB）
                      hero-z0-sky-day / hero-z0-sky-night / hero-z1-city-mid / hero-z3-window-cat-near
                      contact-z0-night-sky / contact-z1-lights-mid / contact-z2-cat-lamp-near
  og/og-cover-2026.jpg  分享图（tools/og_cover.py 生成）
tools/
  og_cover.py         OG 分享图生成（改文案后重跑）
  subset_font.py      字体子集化（见下）
run/                  （gitignore）截图基线与字体原始文件
```

## 维护规则

1. **改了 `index.html` 的文案 → 无需处理字体**（webfont 按 unicode-range 分块，全字符集已覆盖）。
2. **OG 图文案变了 → 重跑 `python tools/og_cover.py`**。
3. 设计令牌全在 `site.css` 的 `:root`，改色只动那里。
4. 项目卡截图是真实产品图，与主题换色无关，别用生成图替代。
5. 首尾双幕 2.5D 视差（`hero-stage` / `contact-stage`）采用零依赖原生 Edge-Clamped 滚动 + 鼠标景深，支持 `?reducedMotion=1` 与 `prefers-reduced-motion: reduce` 降级。深色模式一键入夜切换 `hero-z0-sky-day` ↔ `hero-z0-sky-night`。
6. V2 互动与 AI 检索：
   - **问问窗边的猫**（`assets/js/ask.js`，快捷键 `Ctrl/⌘ + K`）：本地 BM25 中文二元组即时检索 + 零数据上传，知识库在 `assets/data/kb.json` 与 `kb-vec.bin`。
   - **自托管语义模型**：`assets/models/bge-small-zh/`（Xenova/bge-small-zh-v1.5 量化版，约 23 MB）。
   - **身份透镜**：支持 `?for=hr|pm|tech|peer` 直链，自动重排作品顺序并高亮对应简历。
   - **机器可读档案**：根目录 `llms.txt` 与首页 `schema.org/Person` JSON-LD。
   - 修改文案后重跑 `python tools/build_kb.py` 即可重新生成 `kb.json`、`kb-vec.bin` 和 `llms.txt`。

## 字体

霞鹜文楷（LXGW WenKai），OFL 免费商用。采用官方 webfont 拆分包（v1.7.0）：
`assets/fonts/lxgw-regular.css` + `assets/fonts/files/*.woff2`（97 块，按 unicode-range 按需加载，
总量 4.7MB，首屏实际只加载几十 KB）。全部本地自托管，不走 CDN。
字体家族名 `'LXGW WenKai'`，`site.css` 的 `--ff-heading` 已引用。
死规矩：中文 `font-weight` 不超过 500，没有真 Bold，超了会合成加粗糊成一团。
缺字分块时重新下载：文件清单在 `run/fontlist.txt`，源为
`cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/files/<文件名>`。

## 验收

改完起服务 `python -m http.server 8080`，Edge headless 截图（桌面直接 `--window-size`，
窄屏走 CDP，本机 `--window-size=390` 不生效）。基线图在 `run/baseline/`。
