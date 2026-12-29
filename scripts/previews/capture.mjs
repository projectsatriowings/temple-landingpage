import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  AUTH_DIR,
  ROUTES,
  VIEWPORTS,
  atomicWriteFile,
  ensureDirs,
  getCredentialsForRole,
  loadEnvLocal,
  readManifest,
  sha256Short,
  writeManifest,
} from './config.mjs'

const headings = {
 '/admin/overview': /^Temple Operations Overview/i,
 '/admin/counter-home': /^Counter Shift Cockpit/i,
 '/admin/priest-home': /^Sanctum Ritual Timeline/i,
 '/admin/accountant-home': /^Morning Treasury Briefing/i,
 '/admin/communications': /^Devotee Communication Hub/i,
 '/website': /^Sri Kapaleeshwarar Temple/i,
 '/mobile': /^Verified Temples/i,
}

async function quickDemo(browser, baseUrl, route){
 const context=await browser.newContext()
 try {
  const page=await context.newPage()
  await page.goto(new URL(route.path,baseUrl).href,{waitUntil:'domcontentloaded'})
  await page.getByText(/Quick Demo Login.*Testing Mode/i).first().waitFor({timeout:15000})
  const names={ADMIN:'Temple Admin',COUNTER:'Counter',PRIEST:'Priest',ACCOUNTANT:'Accountant'}
  await page.getByRole('button',{name:names[route.role],exact:true}).click()
  await page.locator('input[type=password]').waitFor({state:'hidden',timeout:30000})
  await page.getByRole('heading',{name:headings[route.role==='ADMIN'?'/admin/overview':route.path]}).first().waitFor({timeout:25000})
  return {ok:true,statePath:await context.storageState()}
 }catch(e){return {ok:false,reason:e.message.split('\n')[0]}}
 finally{await context.close()}
}

const LOGIN_PATH_RE = /\/(login|signin|sign-in|auth)(\/|$|\?)/i
const ERROR_PATH_RE = /\/(404|500|error|unauthorized|forbidden)(\/|$|\?)/i
const ERROR_TEXT_RE =
  /\b(404\s*[-–:]?\s*not found|page not found|internal server error|something went wrong|access denied|unauthorized|forbidden)\b/i

function normalizePath(p) {
  const clean = (p || '/').split('?')[0].split('#')[0].replace(/\/+$/, '')
  return clean || '/'
}

async function waitPageSettled(page) {
  await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {})
  await page
    .evaluate(async () => {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((r) => setTimeout(r, 4000)),
        ])
      }
      const imgs = Array.from(document.querySelectorAll('img'))
      await Promise.all(
        imgs.map((img) => {
          if (img.complete) return Promise.resolve()
          return new Promise((res) => {
            const t = setTimeout(res, 3000)
            img.addEventListener('load', () => { clearTimeout(t); res() }, { once: true })
            img.addEventListener('error', () => { clearTimeout(t); res() }, { once: true })
          })
        })
      )
    })
    .catch(() => {})
  await page.waitForTimeout(800)
}

async function maskSuperAdminRows(page) {
  await page
    .evaluate(() => {
      const re = /\bsuper\s*admin\b/i
      const selectors = 'tr, li, [role="row"], [role="option"], [role="menuitem"], a, button, div'
      const nodes = Array.from(document.querySelectorAll(selectors))
      for (const el of nodes) {
        if (!el.textContent || !re.test(el.textContent)) continue
        const childMatches = Array.from(el.children).some(
          (c) => c.textContent && re.test(c.textContent)
        )
        if (childMatches) continue
        const row =
          el.closest('tr, li, [role="row"], [role="option"], [role="menuitem"]') || el
        if (row.textContent.trim().length > 260) continue
        row.style.setProperty('display', 'none', 'important')
      }
    })
    .catch(() => {})
}

async function validateCapturedPage(page, expectedPath, response) {
  if (!response) return { ok: false, reason: 'no HTTP response' }
  const status = response.status()
  if (status < 200 || status >= 300) return { ok: false, reason: `HTTP ${status}` }

  const finalUrl = page.url()
  let parsed
  try {
    parsed = new URL(finalUrl)
  } catch {
    return { ok: false, reason: `invalid final URL: ${finalUrl}` }
  }

  const finalPath = normalizePath(parsed.pathname)
  const wantPath = normalizePath(expectedPath)

  if (LOGIN_PATH_RE.test(finalPath)) {
    return { ok: false, reason: `redirected to login (${finalPath})` }
  }
  if (ERROR_PATH_RE.test(finalPath)) {
    return { ok: false, reason: `redirected to error route (${finalPath})` }
  }
  if (parsed.origin !== new URL(response.url()).origin || finalPath !== wantPath) {
    return { ok: false, reason: `final URL mismatch (got ${finalPath}, expected ${wantPath})` }
  }

  const heading=page.getByRole('heading',{name:headings[wantPath]}).first()
  if(!await heading.isVisible() || await page.locator('[aria-busy=true]:visible,[role=progressbar]:visible').count() || await page.getByText(/^(loading|something went wrong|access denied)[.… ]*$/i).first().isVisible())
    return {ok:false,reason:'missing expected heading or page not ready'}
  const check = await page
    .evaluate(() => {
      const pw = document.querySelector('input[type="password"]')
      const pwVisible =
        pw &&
        pw.offsetParent !== null &&
        window.getComputedStyle(pw).visibility !== 'hidden'
      const text = (document.body?.innerText || '').trim()
      const heading = Array.from(document.querySelectorAll('h1, h2, [role="alert"]'))
        .map((el) => el.textContent || '')
        .join(' ')
      return {
        pwVisible: Boolean(pwVisible),
        textLen: text.length,
        sampleText: text.slice(0, 600),
        heading: heading.slice(0, 300),
      }
    })
    .catch(() => ({ pwVisible: false, textLen: 0, sampleText: '', heading: '' }))

  if (check.pwVisible || /staff sign in|^sign in/i.test(check.heading)) {
    return { ok: false, reason: 'login form detected on page' }
  }
  if (check.textLen === 0 || await page.locator('img:visible').evaluateAll(images=>images.some(img=>!img.complete || img.naturalWidth===0))) {
    return { ok: false, reason: 'empty rendered page' }
  }
  if (
    ERROR_TEXT_RE.test(check.heading) ||
    (check.textLen < 350 && ERROR_TEXT_RE.test(check.sampleText))
  ) {
    return { ok: false, reason: 'error marker detected on page' }
  }

  return { ok: true, reason: 'ok' }
}

async function loginRole(browser, baseUrl, role, creds) {
  const statePath = join(AUTH_DIR, `${role.toLowerCase()}.json`)
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: false,
  })
  const page = await context.newPage()
  try {
    const loginUrls = [
      new URL('/login', baseUrl).toString(),
      new URL('/auth/login', baseUrl).toString(),
      new URL('/admin/overview', baseUrl).toString(),
    ]
    let onLoginForm = false
    for (const url of loginUrls) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {})
      await page.waitForTimeout(800)
      const pw = page.locator('input[type="password"]').first()
      if ((await pw.count()) > 0 && (await pw.isVisible().catch(() => false))) {
        onLoginForm = true
        break
      }
    }
    if (!onLoginForm) {
      return { ok: false, reason: `login form not found for ${role}` }
    }

    const userInput = page
      .locator(
        'input[type="email"], input[name*="email" i], input[name*="user" i], input[autocomplete="username"], input[type="text"]'
      )
      .first()
    const pwInput = page.locator('input[type="password"]').first()
    await userInput.fill(creds.email)
    await pwInput.fill(creds.password)

    const submit = page
      .locator('button[type="submit"], form button:not([type="button"])')
      .first()
    await Promise.all([
      page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}),
      submit.click().catch(() => pwInput.press('Enter')),
    ])
    await page.waitForTimeout(1200)

    const stillLogin =
      LOGIN_PATH_RE.test(normalizePath(new URL(page.url()).pathname)) ||
      (await pwInput.isVisible().catch(() => false))
    if (stillLogin) {
      return { ok: false, reason: `login did not succeed for ${role} (remained on login)` }
    }

    await context.storageState({ path: statePath })
    return { ok: true, statePath }
  } catch (err) {
    return { ok: false, reason: `login error for ${role}: ${err?.message || err}` }
  } finally {
    await context.close()
  }
}

function getExistingFileHash(filePath) {
  if (!existsSync(filePath)) return ''
  return sha256Short(readFileSync(filePath))
}

export async function runCapture({ quiet = false } = {}) {
  loadEnvLocal()
  ensureDirs()

  const baseUrl = (process.env.TEMPLEOS_SOURCE_URL || 'https://tms.atriowings.in').trim()
  const manifest = readManifest()
  let manifestDirty = false
  let anyChanged = false
  const results = []
  const roleStateCache = new Map()

  let browser
  try {
    const { chromium } = await import('playwright')
    for (const channel of [undefined, 'chrome', 'msedge']) {
      try { browser = await chromium.launch({ headless: true, channel }); break } catch {}
    }
  } catch {}
  if (!browser) {
    console.warn('[previews] Browser unavailable. Keeping saved screenshots.')
    return { changed:false, results }
  }
  const demoOnly = new URL(baseUrl).origin==='https://tms.atriowings.in'
  if(demoOnly) await Promise.all(ROUTES.slice(0,4).map(async r=>roleStateCache.set(r.role,await quickDemo(browser,baseUrl,r))))
  try {
    for (const route of ROUTES) {
      const targetUrl = new URL(route.path, baseUrl).toString()
      const statePath = join(AUTH_DIR, `${route.role.toLowerCase()}.json`)
      const creds = demoOnly ? null : getCredentialsForRole(route.role)

      let item = manifest.items.find((i) => i.slug === route.slug)
      if (!item) {
        item = {
          slug: route.slug,
          route: route.path,
          role: route.role,
          labelEn: route.labelEn,
          labelTa: route.labelTa,
          descEn: route.descEn,
          descTa: route.descTa,
        }
        manifest.items.push(item)
      }

      // Ensure auth state if protected route
      let storageState = undefined
      let authSkipReason = null

      if(demoOnly && route.protected){
        const login=roleStateCache.get(route.role)
        if(login?.ok) storageState=login.statePath
        else authSkipReason=login?.reason || 'demo unavailable'
      } else if (!demoOnly && existsSync(statePath)) {
        storageState = statePath
      } else if (route.protected) {
        if (!creds) {
          authSkipReason = `missing demo credentials for ${route.role} in .env.local`
        } else {
          if (!roleStateCache.has(route.role)) {
            roleStateCache.set(
              route.role,
              await loginRole(browser, baseUrl, route.role, creds)
            )
          }
          const loginRes = roleStateCache.get(route.role)
          if (loginRes.ok) {
            storageState = loginRes.statePath
          } else {
            authSkipReason = loginRes.reason
          }
        }
      }

      const routeSummary = { route: route.path, slug: route.slug, desktop: '', tablet: '', mobile: '' }

      await Promise.all(Object.values(VIEWPORTS).map(async vp => {
        const destPath = join(vp.dir, `${route.slug}.png`)
        const prevEntry = item[vp.name] || {
          src: `/previews/${vp.name}/${route.slug}.png`,
          hash: getExistingFileHash(destPath),
          source: 'fallback',
          updatedAt: null,
        }

        if (authSkipReason) {
          const fallbackLabel = prevEntry.source === 'placeholder' ? 'placeholder' : 'fallback'
          routeSummary[vp.name] = `preserved-${fallbackLabel} (${authSkipReason})`
          return
        }

        let context
        try {
          context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            deviceScaleFactor: vp.deviceScaleFactor,
            isMobile: vp.isMobile,
            hasTouch: vp.hasTouch,
            storageState,
          })
          const page = await context.newPage()
          const response = await page.goto(targetUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 25000,
          })
          await page.getByRole('heading',{name:headings[route.path]}).first().waitFor({timeout:25000})
          await page.waitForFunction(()=>!Array.from(document.querySelectorAll('h1,h2,button,[role=alert],p,div,span')).some(el=>el.childElementCount===0 && el.offsetWidth && /^loading[. ]*$/i.test(el.innerText?.trim())),null,{timeout:15000})
          await waitPageSettled(page)
          if(new URL(page.url()).origin!==new URL(baseUrl).origin) throw Error('Unexpected origin')
          const check = await validateCapturedPage(page, route.path, response)

          if (!check.ok) {
            // If cached session expired and creds exist, retry login once
            if (
              route.protected &&
              storageState &&
              creds &&
              /login/i.test(check.reason) &&
              !roleStateCache.has(`${route.role}:retried`)
            ) {
              roleStateCache.set(`${route.role}:retried`, true)
              await context.close()
              context = undefined
              const retry = await loginRole(browser, baseUrl, route.role, creds)
              if (retry.ok) {
                storageState = retry.statePath
                context = await browser.newContext({
                  viewport: { width: vp.width, height: vp.height },
                  deviceScaleFactor: vp.deviceScaleFactor,
                  isMobile: vp.isMobile,
                  hasTouch: vp.hasTouch,
                  storageState,
                })
                const retryPage = await context.newPage()
                const retryRes = await retryPage.goto(targetUrl, {
                  waitUntil: 'domcontentloaded',
                  timeout: 25000,
                })
                await waitPageSettled(retryPage)
                const retryCheck = await validateCapturedPage(retryPage, route.path, retryRes)
                if (!retryCheck.ok) {
                  routeSummary[vp.name] = `preserved-fallback (${retryCheck.reason})`
                  return
                }
                await maskSuperAdminRows(retryPage)
                const clipHeight = vp.fullPage
                  ? Math.min(
                      await retryPage.evaluate(() =>
                        Math.max(
                          document.documentElement.scrollHeight,
                          document.body?.scrollHeight || 0
                        )
                      ),
                      6000
                    )
                  : vp.height
                const buf = await retryPage.screenshot({
                  type: 'png',
                  fullPage: false,
                  clip: { x: 0, y: 0, width: vp.width, height: Math.max(vp.height, clipHeight) },
                  animations: 'disabled',
                })
                const hash = sha256Short(buf)
                const prevHash = getExistingFileHash(destPath)
                if (hash !== prevHash || prevEntry.hash !== hash || prevEntry.source !== 'captured') {
                  if (hash !== prevHash) atomicWriteFile(destPath, buf)
                  item[vp.name] = {
                    src: `/previews/${vp.name}/${route.slug}.png`,
                    hash,
                    source: 'captured',
                    updatedAt: new Date().toISOString(),
                  }
                  manifestDirty = true
                  anyChanged = true
                  routeSummary[vp.name] = `captured (${hash})`
                } else {
                  routeSummary[vp.name] = `unchanged (${hash})`
                }
                return
              }
            }
            routeSummary[vp.name] = `preserved-fallback (${check.reason})`
            return
          }

          await maskSuperAdminRows(page)

          let buf
          if (vp.fullPage) {
            const totalHeight = await page.evaluate(() =>
              Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0)
            )
            const clipHeight = Math.min(Math.max(vp.height, totalHeight), 6000)
            buf = await page.screenshot({
              type: 'png',
              fullPage: false,
              clip: { x: 0, y: 0, width: vp.width, height: clipHeight },
              animations: 'disabled',
            })
          } else {
            buf = await page.screenshot({
              type: 'png',
              fullPage: false,
              animations: 'disabled',
            })
          }

          const hash = sha256Short(buf)
          const prevHash = getExistingFileHash(destPath)
          if (hash !== prevHash || prevEntry.hash !== hash || prevEntry.source !== 'captured') {
            if (hash !== prevHash) atomicWriteFile(destPath, buf)
            item[vp.name] = {
              src: `/previews/${vp.name}/${route.slug}.png`,
              hash,
              source: 'captured',
              updatedAt: new Date().toISOString(),
            }
            manifestDirty = true
            anyChanged = true
            routeSummary[vp.name] = `captured (${hash})`
          } else {
            routeSummary[vp.name] = `unchanged (${hash})`
          }
        } catch (err) {
          routeSummary[vp.name] = `preserved-fallback (error: ${err?.message || err})`
        } finally {
          await context?.close().catch(() => {})
        }
      }))
      results.push(routeSummary)
    }
  } finally {
    await browser.close().catch(() => {})
  }

  if (manifestDirty && anyChanged) {
    manifest.version = (Number(manifest.version) || 0) + 1
    manifest.updatedAt = new Date().toISOString()
    writeManifest(manifest)
  } else if (!existsSync(join(AUTH_DIR, '..', 'public', 'previews', 'manifest.json'))) {
    writeManifest(manifest)
  }

  if (!quiet) {
    console.log(`[previews:capture] Source: ${new URL(baseUrl).origin} | manifest v${manifest.version}${anyChanged ? ' (bumped)' : ''}`)
    for (const r of results) {
      console.log(`  ${r.route.padEnd(24)} desktop: ${r.desktop} | tablet: ${r.tablet} | mobile: ${r.mobile}`)
    }
  }

  return { baseUrl, version: manifest.version, changed: anyChanged, results }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  runCapture()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[previews:capture] failed:', err?.message || err)
      process.exit(1)
    })
}


