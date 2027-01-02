// 每一頁在五種螢幕上：沒有錯誤、不會左右捲、選單跳得準、圖都在、大圖和頁籤能用
import { check, openPage, run, SIZES } from './browser.mjs'

const NAV = { 作品: 'work', 實績: 'record', 關於: 'about', 證書: 'learn' }
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

run(
  async ({ browser, site }) => {
    for (const size of SIZES) {
      const at = `${size.width}×${size.height}`
      const phone = size.width <= 900
      const page = await openPage(browser, site, size, { reducedMotion: 'reduce' })
      await page.goto(site)
      await page.waitForTimeout(1500)

      const slugs = await page.$$eval('#work a.card.live', (cards) =>
        cards.map((a) => a.getAttribute('href').split('/').pop()),
      )
      check(`${at} 首頁有作品`, slugs.length >= 10, slugs.length)
      check(`${at} 首頁不會左右捲`, (await overflow(page)) <= 0)

      // 從案例頁點選單，要停在頁首下面、標出那一區
      for (const [label, id] of Object.entries(NAV)) {
        await page.goto(site + '#/case/' + slugs[0])
        await page.waitForTimeout(500)
        if (phone) await page.click('.burger')
        const link = page.locator(phone ? '.mnav a' : 'nav.desk a').filter({ hasText: label })
        check(`${at} 選單「${label}」夠大好按`, (await link.boundingBox()).height >= 44)
        await link.click()
        const place = (id) => {
          const header = document.querySelector('.hd').getBoundingClientRect().bottom
          const now = document.querySelector('.hd a[data-now]')?.getAttribute('href')
          return {
            gap: document.getElementById(id) ? document.getElementById(id).getBoundingClientRect().top - header : 1e4,
            now,
          }
        }
        // 沒有顯示卡的測試機開 3D 很慢，最多等 10 秒
        let state
        for (let i = 0; i < 20; i++) {
          await page.waitForTimeout(500)
          state = await page.evaluate(place, id)
          if (Math.abs(state.gap) <= 4 && state.now === '#/#' + id) break
        }
        check(`${at} 選單「${label}」停在對的位置`, Math.abs(state.gap) <= 4, state.gap)
        check(`${at} 選單「${label}」有標出來`, state.now === '#/#' + id, state.now)
      }

      await page.goto(site)
      await page.waitForTimeout(800)
      await page.locator('.card.anchor').click()
      await page.waitForTimeout(1500)
      const opened = await page.$$eval('.rec-cat', (list) => list.every((item) => item.open))
      check(`${at} 看完整清單會全部打開`, opened)
      await page.locator('.cert-im').first().click()
      const big = page.locator('dialog[open] img')
      check(
        `${at} 證書大圖打得開`,
        await big.waitFor({ timeout: 8000 }).then(
          () => true,
          () => false,
        ),
      )
      await page.keyboard.press('Escape')

      for (const slug of slugs) {
        await page.goto(site + '#/case/' + slug)
        await page.waitForSelector('.cp h1')
        await page.waitForTimeout(250)
        check(`${at} ${slug} 不會左右捲`, (await overflow(page)) <= 0, await overflow(page))
        const broken = await page.evaluate(async () => {
          const all = [...document.querySelectorAll('.cp img')]
          all.forEach((img) => (img.loading = 'eager'))
          await Promise.all(all.map((img) => img.decode().catch(() => {})))
          return all.filter((img) => img.src && !img.naturalWidth).map((img) => img.src)
        })
        check(`${at} ${slug} 圖都在`, !broken.length, broken.join())
        const empty = await page.$$eval('.cp :is(h1,h2,h3,p,dd,b,figcaption)', (els) =>
          els.filter((el) => !el.closest('dialog') && !el.textContent.trim()).map((el) => el.outerHTML.slice(0, 60)),
        )
        check(`${at} ${slug} 沒有空的文字`, !empty.length, empty.join())
        await page.locator('.cp-arch [role=tab]').nth(1).click()
        check(`${at} ${slug} 頁籤會換圖`, (await page.locator('.cp-arch [role=tabpanel]:visible').count()) === 1)
        // 每個頁籤點開的大圖，要跟頁面上那一張一樣
        for (const area of ['.cp-arch', '.cp-gal']) {
          const tabs = page.locator(
            area === '.cp-arch' ? '.cp-arch [role=tab]' : '.cp-tabs[aria-label=依身分篩選] [role=tab]',
          )
          for (let i = 0; i < (await tabs.count()); i++) {
            await tabs.nth(i).click()
            const image = page.locator(`${area} .cp-im:visible`).first()
            const title = (await image.getAttribute('aria-label')).replace('放大：', '')
            const cut = await image.locator('img').evaluate(async (img) => {
              await img.decode()
              return Math.abs(img.width / img.height / (img.naturalWidth / img.naturalHeight) - 1) > 0.01
            })
            check(`${at} ${slug}「${title}」整張都看得到，沒有被裁掉`, !cut)
            await image.click()
            const shown = await page.locator('dialog[open] h3').textContent()
            check(`${at} ${slug} 點「${title}」看到的是同一張`, shown === title, shown)
            await page.keyboard.press('Escape')
          }
          if (await tabs.count()) await tabs.first().click()
        }
        await page.locator('.cp-gal .cp-im').first().click()
        const first = await page.locator('dialog[open] h3').textContent()
        await page.keyboard.press('ArrowRight')
        check(`${at} ${slug} 大圖可以換下一張`, (await page.locator('dialog[open] h3').textContent()) !== first)
        await page.keyboard.press('Escape')
      }
      await page.goto(site + '#/沒有這一頁')
      await page.waitForTimeout(300)
      check(`${at} 打錯的網址回首頁`, page.url().endsWith('#/'), page.url())
      await page.goto(site + '#/case/nope')
      await page.waitForTimeout(300)
      check(`${at} 沒有的案例回首頁`, page.url().endsWith('#/'), page.url())
      await page.context().close()
      console.log(at, '看完')
    }
  },
  { webgl: false },
)
