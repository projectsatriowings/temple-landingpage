import { readFileSync, existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = resolve(__dirname, '../..')
export const PUBLIC_PREVIEWS_DIR = join(ROOT_DIR, 'public', 'previews')
export const DESKTOP_DIR = join(PUBLIC_PREVIEWS_DIR, 'desktop')

export const TABLET_DIR = join(PUBLIC_PREVIEWS_DIR, 'tablet')
export const MOBILE_DIR = join(PUBLIC_PREVIEWS_DIR, 'mobile')
export const MANIFEST_PATH = join(PUBLIC_PREVIEWS_DIR, 'manifest.json')
export const AUTH_DIR = join(ROOT_DIR, '.auth')

export const ROUTES = [
  {
    slug: 'overview',
    path: '/admin/overview',
    role: 'ADMIN',
    protected: true,
    labelEn: 'Admin Overview',
    labelTa: 'நிர்வாக முகப்பு',
    descEn: 'Bookings, daily collections, staff status and alerts in one view.',
    descTa: 'முன்பதிவுகள், தினசரி வசூல் மற்றும் பணியாளர் நிலை ஒரே திரையில்.',
  },
  {
    slug: 'counter-home',
    path: '/admin/counter-home',
    role: 'COUNTER',
    protected: true,
    labelEn: 'Counter Home',
    labelTa: 'கவுன்டர் முகப்பு',
    descEn: 'Fast walk-in pooja bookings, slot checks and instant pass printing.',
    descTa: 'விரைவான நேரடி முன்பதிவுகள், காலியிடங்கள் மற்றும் சீட்டு வழங்கல்.',
  },
  {
    slug: 'priest-home',
    path: '/admin/priest-home',
    role: 'PRIEST',
    protected: true,
    labelEn: 'Priest Home',
    labelTa: 'அர்ச்சகர் முகப்பு',
    descEn: 'Ordered pooja schedule with timings and devotee sankalpam details.',
    descTa: 'வரிசைப்படுத்தப்பட்ட பூஜை நேரங்களும் பக்தர் விவரங்களும்.',
  },
  {
    slug: 'accountant-home',
    path: '/admin/accountant-home',
    role: 'ACCOUNTANT',
    protected: true,
    labelEn: 'Accountant Home',
    labelTa: 'கணக்காளர் முகப்பு',
    descEn: 'Daily collection reconciliation, receipts, donations and expenses.',
    descTa: 'தினசரி வசூல் சரிபார்ப்பு, ரசீதுகள், நன்கொடை மற்றும் செலவுகள்.',
  },
  {
    slug: 'communications',
    path: '/admin/communications',
    role: 'ADMIN',
    protected: true,
    labelEn: 'Communications',
    labelTa: 'தகவல் தொடர்பு',
    descEn: 'Booking reminders and festival notices over WhatsApp, SMS and email.',
    descTa: 'WhatsApp, SMS, மின்னஞ்சல் வழியாக நினைவூட்டல் மற்றும் விழா அறிவிப்புகள்.',
  },
  {
    slug: 'website',
    path: '/website',
    role: 'DEVOTEE',
    protected: false,
    labelEn: 'Public Website',
    labelTa: 'பொது இணையதளம்',
    descEn: 'Public temple portal with timings, seva catalogue and announcements.',
    descTa: 'கோயில் நேரங்கள், சேவைப் பட்டியல் மற்றும் அறிவிப்புகளுடன் பொது இணையதளம்.',
  },
  {
    slug: 'mobile',
    path: '/mobile',
    role: 'DEVOTEE',
    protected: false,
    labelEn: 'Devotee Mobile',
    labelTa: 'பக்தர் மொபைல்',
    descEn: 'Mobile darshan booking, live queue status and QR entrance passes.',
    descTa: 'மொபைல் தரிசன முன்பதிவு, வரிசை நிலை மற்றும் QR நுழைவுச் சீட்டு.',
  },
]

export const VIEWPORTS = {
  desktop: {
    name: 'desktop',
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
    fullPage: false,
    dir: DESKTOP_DIR,
  },
  tablet: {
    name: 'tablet', width: 1024, height: 768, deviceScaleFactor: 1,
    isMobile: false, hasTouch: true, fullPage: false, dir: TABLET_DIR,
  },
  mobile: {
    name: 'mobile',
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    fullPage: false,
    dir: MOBILE_DIR,
  },
}

export function ensureDirs() {
  for (const dir of [PUBLIC_PREVIEWS_DIR, DESKTOP_DIR, TABLET_DIR, MOBILE_DIR, AUTH_DIR]) {
    mkdirSync(dir, { recursive: true })
  }
}

export function loadEnvLocal() {
  const envPath = join(ROOT_DIR, '.env.local')
  if (!existsSync(envPath)) return
  const raw = readFileSync(envPath, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let val = trimmed.slice(eq + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (process.env[key] === undefined) {
      process.env[key] = val
    }
  }
}

export function getCredentialsForRole(role) {
  const email =
    process.env[`TEMPLEOS_${role}_EMAIL`]?.trim() ||
    process.env.TEMPLEOS_DEMO_EMAIL?.trim() ||
    ''
  const password =
    process.env[`TEMPLEOS_${role}_PASSWORD`]?.trim() ||
    process.env.TEMPLEOS_DEMO_PASSWORD?.trim() ||
    ''
  if (!email || !password) return null
  return { email, password }
}

export function sha256Short(buf) {
  return createHash('sha256').update(buf).digest('hex').slice(0, 12)
}

export function atomicWriteFile(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`
  writeFileSync(tmpPath, data)
  renameSync(tmpPath, filePath)
}

export function readManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      items: ROUTES.map((r) => ({
        slug: r.slug,
        route: r.path,
        role: r.role,
        labelEn: r.labelEn,
        labelTa: r.labelTa,
        descEn: r.descEn,
        descTa: r.descTa,
      })),
    }
  }
  return JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
}

export function writeManifest(manifest) {
  atomicWriteFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n')
}



