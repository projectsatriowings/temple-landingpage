import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {fileURLToPath} from 'node:url'
export default {resolve:{alias:{'@':fileURLToPath(new URL('.',import.meta.url))}},plugins:[react(),tailwind()],css:{postcss:{plugins:[]}}}
