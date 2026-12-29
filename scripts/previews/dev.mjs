import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { ROOT_DIR } from './config.mjs'

const viteArgs = process.argv.slice(2)
const viteBin = join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js')
const captureBin = join(ROOT_DIR, 'scripts', 'previews', 'capture.mjs')

const viteProc = spawn(process.execPath, [viteBin, ...viteArgs], {
  cwd: ROOT_DIR,
  stdio: 'inherit',
})

const captureProc = spawn(process.execPath, [captureBin], {
  cwd: ROOT_DIR,
  stdio: 'inherit',
})

let shuttingDown = false
function cleanup(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true
  if (captureProc.exitCode === null && !captureProc.killed) {
    try {
      captureProc.kill('SIGTERM')
    } catch {}
  }
  if (viteProc && !viteProc.killed) {
    try {
      viteProc.kill('SIGTERM')
    } catch {}
  }
  setTimeout(() => process.exit(exitCode), 250)
}

viteProc.on('exit', (code) => cleanup(code ?? 0))
captureProc.on('exit', (code) => {
  if (!shuttingDown && code && code !== 0) {
    console.log(`[dev] preview capture exited with code ${code} (dev server continues).`)
  }
})

process.on('SIGINT', () => cleanup(0))
process.on('SIGTERM', () => cleanup(0))
