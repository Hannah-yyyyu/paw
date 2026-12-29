// 构建时由 plugin.ts 填入版本和文件清单，输出为 sw.js。
const VERSION = "82f0b532ddb2"
const FILES = ["./apple-touch-icon.png","./assets/back-Cnly7J8P.png","./assets/back-left-CE194FiM.png","./assets/back-right-D-FUwAX6.png","./assets/bird-DvlFwkUr.png","./assets/blank-CrQbRGuK.png","./assets/blink-cat-DKhtptJf.png","./assets/blink-dog-DpU2X4KS.png","./assets/blink-rabbit-D8VtM854.png","./assets/buding-DDYrNmeE.png","./assets/button-blue-V-6Hxyre.png","./assets/button-cream--FApvR2U.png","./assets/button-gold-CuaKAUN0.png","./assets/button-green-BlYf0Wqi.png","./assets/button-main-BhRXxMvc.png","./assets/button-more-ChZmNOy5.png","./assets/button-red-DazpGan4.png","./assets/dot-blue-CrZYJSwu.png","./assets/dot-green-DaT5_Am7.png","./assets/dot-one-ma20WrTc.png","./assets/dot-red-CTyDsrSN.png","./assets/doubao-ubzSqIrt.png","./assets/feedback-DF-A5UNp.png","./assets/felt-C_5z6mRi.png","./assets/flower-autumn-Ce6hTX6Y.png","./assets/flower-bamboo-DtSsHkre.png","./assets/flower-chrysanthemum-clk1Grna.png","./assets/flower-orchid-DCDjLUUu.png","./assets/flower-plum-DPNRP1UE.png","./assets/flower-spring-jb1tYh3p.png","./assets/flower-summer-CKzGKR1V.png","./assets/flower-winter-cBeLPgks.png","./assets/frame-DoMqIj49.png","./assets/glass-C23C86ms.png","./assets/glyph-1-DyWbdny_.png","./assets/glyph-2-B8MzcIa7.png","./assets/glyph-3-ClAWcRXX.png","./assets/glyph-4-Bn5YhqnV.png","./assets/glyph-5-DcsdUSmq.png","./assets/glyph-6-S2xY-VxW.png","./assets/glyph-7-Cb0H3JcO.png","./assets/glyph-8-vDCPhzyI.png","./assets/glyph-9-Cv8beM9n.png","./assets/glyph-east-Ds3ryCFQ.png","./assets/glyph-fa-Dgd2u9Gp.png","./assets/glyph-north-DvB0qPqZ.png","./assets/glyph-south-Cf5GYIVo.png","./assets/glyph-wan-uHQYoN0w.png","./assets/glyph-west-DEQj6KNg.png","./assets/glyph-zhong-Dadt_0z-.png","./assets/guide-DwEJVebe.png","./assets/index-DH1ERUwk.css","./assets/index-oJgP0urc.js","./assets/logo-Bzh9XpzX.png","./assets/nuomi-MEtcRGS4.png","./assets/panel-DFPEBlKe.png","./assets/paw-CS227dQE.png","./assets/paw-pixel-bold-De0exwiU.woff2","./assets/plaque-DckAK6dU.png","./assets/records-Cu8ry6Dp.png","./assets/scene-DL9FthfG.webp","./assets/sign-CFG3vRai.png","./assets/stick-blue-DFnLesER.png","./assets/stick-green-t96ZIcNa.png","./assets/stick-red-CWOBxxNS.png","./assets/tile-BntJvFFS.png","./assets/tile-joker-DOgoennq.png","./assets/tile-large-C_aKXzwi.png","./assets/tile-large-joker-C9FEujKO.png","./assets/tile-side-left-BxdWO1aM.png","./assets/tile-side-left-joker-Dnk31ocT.png","./assets/tile-side-right-BCZtBEo3.png","./assets/tile-side-right-joker-CsqIKQmD.png","./assets/tray-DV83MUex.png","./assets/vine-left-CBVdHhZM.png","./assets/vine-right-CQuLqf3h.png","./assets/vine-top-left-CfnAw6g9.png","./assets/vine-top-right-D1D3WyTb.png","./assets/worker-Cg5baDZQ.js","./hunaoguan/art.js","./hunaoguan/art/b-cream.png","./hunaoguan/art/b-gold.png","./hunaoguan/art/b-ink.png","./hunaoguan/art/b-red.png","./hunaoguan/art/b-teal.png","./hunaoguan/art/b-violet.png","./hunaoguan/art/bird.png","./hunaoguan/art/cabin.jpg","./hunaoguan/art/cat-shade.png","./hunaoguan/art/cat.png","./hunaoguan/art/dog.png","./hunaoguan/art/dot-blue.png","./hunaoguan/art/dot-green.png","./hunaoguan/art/dot-one.png","./hunaoguan/art/dot-red.png","./hunaoguan/art/felt.png","./hunaoguan/art/frame.png","./hunaoguan/art/g-1.png","./hunaoguan/art/g-2.png","./hunaoguan/art/g-3.png","./hunaoguan/art/g-4.png","./hunaoguan/art/g-5.png","./hunaoguan/art/g-6.png","./hunaoguan/art/g-7.png","./hunaoguan/art/g-8.png","./hunaoguan/art/g-9.png","./hunaoguan/art/g-E.png","./hunaoguan/art/g-F.png","./hunaoguan/art/g-N.png","./hunaoguan/art/g-S.png","./hunaoguan/art/g-W.png","./hunaoguan/art/g-Z.png","./hunaoguan/art/g-wan.png","./hunaoguan/art/paw.woff2","./hunaoguan/art/paw2.woff2","./hunaoguan/art/plaque.png","./hunaoguan/art/rabbit.png","./hunaoguan/art/s-blue.png","./hunaoguan/art/s-green.png","./hunaoguan/art/s-red.png","./hunaoguan/art/scene.webp","./hunaoguan/art/tile-gold.png","./hunaoguan/art/tile.png","./hunaoguan/art/white.png","./hunaoguan/art/x-button-green.png","./hunaoguan/art/x-panel.png","./hunaoguan/art/x-plaque-9.png","./hunaoguan/art/x-tray.png","./hunaoguan/art/x-vine-left.png","./hunaoguan/art/x-vine-right.png","./hunaoguan/fu.js","./hunaoguan/index.html","./hunaoguan/logcode.js","./hunaoguan/rules.js","./hunaoguan/scene.js","./hunaoguan/tiles.js","./hunaoguan/ui.js","./hunaoguan/verses.js","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"]

// 正在用的版本和下载好的版本各记一处。换版本由页面在两局之间改 CURRENT，见 client.ts。
const STATE = 'paw-state'
const CURRENT = './current-version'
const READY = './ready-version'
const cacheName = version => 'paw-files-' + version
// 每一版该有哪些文件。页面靠它核对缓存有没有缺，见 client.ts 的 offlineReady。
const listName = version => './files-of-' + version

async function current() {
  const saved = await (await caches.open(STATE)).match(CURRENT)
  return saved ? saved.text() : null
}

const mark = async name => (await caches.open(STATE)).put(name, new Response(VERSION))

/** 全部下载好、页面也确实是这一版，才写进缓存。发布途中可能拿到旧页面，那就算没装好，下次打开页面会重新安装。 */
async function download() {
  const files = await Promise.all(FILES.map(async file => {
    const response = await fetch(file, { cache: 'reload' })
    if (!response.ok) throw new Error(`${file} 没有下载到：${response.status}`)
    // 读完内容再返回，不占着连接等别的文件。
    return [file, new Response(await response.blob())]
  }))
  for (const [file, response] of files) {
    if (!file.endsWith('.html')) continue
    const page = await response.clone().text()
    if (!page.includes(`<meta name="paw-version" content="${VERSION}">`)) throw new Error(`${file} 还不是这一版`)
    // 托管有时用首页顶替找不到的页面，版本对，内容却不对。
    if (!page.includes(`<meta name="paw-page" content="${file.slice(2)}">`)) throw new Error(`${file} 拿到的是别的页面`)
  }
  try {
    const cache = await caches.open(cacheName(VERSION))
    await Promise.all(files.map(([file, response]) => cache.put(file, response)))
    await (await caches.open(STATE)).put(listName(VERSION), Response.json(FILES))
  } catch (error) {
    // 不留下只存了一半的新版本。退回正在用的那版时，它的旧缓存还能用，不删。
    if (await current() !== VERSION) await caches.delete(cacheName(VERSION))
    throw error
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await download()
    // 接管的只是新的脚本，页面拿到的仍是正在用的那版文件。
    await self.skipWaiting()
  })())
})

/** 只留正在用的和刚下载好的。页面正在换版本或发牌时先不清理，下次更新再清。 */
const clean = () => navigator.locks.request('paw-version', { ifAvailable: true }, async lock => {
  if (!lock) return
  const versions = [VERSION, await current()]
  const keep = [STATE, ...versions.map(cacheName)]
  for (const name of await caches.keys()) if (name.startsWith('paw-') && !keep.includes(name)) await caches.delete(name)
  const state = await caches.open(STATE)
  const [any, ...lists] = ['', ...versions].map(version => new URL(listName(version), self.registration.scope).href)
  for (const { url } of await state.keys()) if (url.startsWith(any) && !lists.includes(url)) await state.delete(url)
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    if (await current() === null) await mark(CURRENT)
    await mark(READY)
    await clean()
    await self.clients.claim()
  })())
})

async function respond(request) {
  const version = await current()
  let file = request
  if (request.mode === 'navigate') {
    // 胡闹观是单独的一页。其余地址都给首页。
    const page = './hunaoguan/index.html'
    file = new URL(request.url).pathname === new URL(page, self.registration.scope).pathname ? page : './index.html'
  }
  // 另一个页面可能还开着上一版，它要的文件在旧缓存里。
  const saved = version && await caches.match(file, { cacheName: cacheName(version) }) || await caches.match(file)
  return saved ?? fetch(request)
}

self.addEventListener('fetch', event => {
  const { method, url } = event.request
  if (method === 'GET' && url.startsWith(self.registration.scope)) event.respondWith(respond(event.request))
})
