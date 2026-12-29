import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type PreviewAsset = {
  src: string
  hash?: string
  source?: 'captured'
  updatedAt?: string | null
}

export type PreviewItem = {
  slug: string
  route: string
  role: string
  labelEn: string
  labelTa: string
  descEn: string
  descTa: string
  tablet: PreviewAsset
  mobile: PreviewAsset
}

export type PreviewManifest = {
  version: number
  updatedAt: string
  items: PreviewItem[]
}

type DeviceMode = 'tablet' | 'mobile'



function withCacheBust(asset: PreviewAsset) {
  return import.meta.env.BASE_URL + asset.src.slice(1) + '?v=' + encodeURIComponent(asset.hash || '')
}

function shortestDelta(index: number, active: number, count: number) {
  if (count <= 0) return 0
  let diff = index - active
  if (diff > count / 2) diff -= count
  if (diff < -count / 2) diff += count
  return diff
}

function PreviewImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className: string
}) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      loading="eager"
      decoding="sync"
      className={className}
    />
  )
}

function TabletFrame({
  src,
  alt,
  active,
  embedded,
  onOpen,
  ta,
}: {
  src: string
  alt: string
  active: boolean
  embedded: boolean
  onOpen: () => void
  ta: boolean
}) {
  return (
    <div
      className={cn(
        'relative select-none',
        embedded ? 'w-[96cqw] sm:w-[min(78cqw,calc(100cqw-104px))] lg:w-[min(78cqw,calc(100cqw-104px),max(210px,calc(128dvh-575px)))]' : 'w-[min(640px,84vw)]'
      )}
    >
      {/* Side hardware buttons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[3px] right-12 h-[4px] w-10 rounded-t-sm bg-[#462f33]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 -right-[3px] h-9 w-[4px] rounded-r-sm bg-[#462f33]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-[3px] h-9 w-[4px] rounded-r-sm bg-[#462f33]"
      />
      {/* Tablet body */}
      <div className="relative rounded-[21px] border border-[#6b5055]/60 bg-gradient-to-b from-[#2f1b1e] via-[#1d0f12] to-[#14090b] p-[6px] sm:p-[8px] shadow-[0_10px_22px_rgba(45,10,18,0.19)]">
        {/* Front camera dot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[2px] left-1/2 z-10 h-1 w-1 -translate-x-1/2 rounded-full bg-[#4a3236] ring-1 ring-[#12080a]"
        />
        {/* Tablet screen area */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[15px] bg-[#fff9f0] ring-1 ring-black/40">
          <PreviewImage
            src={src}
            alt={alt}
            className="pointer-events-none block h-full w-full object-contain object-center"
          />
          {active && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onOpen()
              }}
              aria-label={ta ? 'பெரிதாகப் பார்க்க' : 'Open fullscreen preview'}
              className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#ffdd94]/70 bg-[#2b0912]/80 px-2.5 py-1 text-[11px] font-semibold text-[#fff7e8] backdrop-blur-sm transition hover:bg-[#56121c]"
            >
              <Maximize2 className="h-3 w-3" />
              {ta ? 'பெரிதாக்க' : 'Zoom'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function ThreeDPreviewCarousel({
  ta = false,
  roles, activeRoleId, onRoleChange,
  embedded = false,
  className,
}: {
  ta?: boolean
  roles: {id:string;device:DeviceMode}[]
  activeRoleId:string
  onRoleChange:(id:string)=>void
  embedded?: boolean
  className?: string
}) {
  const [manifest, setManifest] = useState<PreviewManifest>({
    version: 1,
    updatedAt: '',
    items: [],
  })
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)
  const dragStartRef = useRef<{ x: number; y: number; active: boolean; locked: 'x' | 'y' | null }>({
    x: 0,
    y: 0,
    active: false,
    locked: null,
  })
  const didDragRef = useRef(false)
  const hasSyncedRef = useRef(false)

  const items = roles.flatMap(({id,device})=>{
    const item=manifest.items.find(i=>i.slug===id)
    const asset=item?.[device]
    return item && asset?.source==='captured' && asset.hash && asset.src==='/previews/'+device+'/'+id+'.png' ? [{...item,device}] : []
  })
  const count=items.length
  const safeIndex=items.findIndex(i=>i.slug===activeRoleId)
  const current=items[safeIndex]
  const mode=current?.device
  const stage=useRef<HTMLDivElement>(null)
  const [height,setHeight]=useState<number>()
  const [spread,setSpread]=useState(215)
  const [visible,setVisible]=useState(false)
  const [restart,resetTimer]=React.useReducer(n=>n+1,0)
  const select=(idx:number)=>{if(items[idx])onRoleChange(items[idx].slug);resetTimer()}
  React.useLayoutEffect(()=>{
    const el=stage.current
    const frame=el?.querySelector<HTMLElement>('[data-active="true"]')
    if(!el||!frame)return
    const sidebar=el.closest('#roles')
    const restartOnClick=()=>resetTimer()
    sidebar?.addEventListener('click',restartOnClick)
    const measure=()=>{
      const mobile=window.innerWidth<640
      setHeight(frame.offsetHeight+32+(mobile?42:0))
      setSpread(Math.round(frame.offsetWidth*(mobile?.53:.48)))
    }
    measure()
    const ro=new ResizeObserver(measure)
    ro.observe(frame)
    const io=new IntersectionObserver(([e])=>setVisible(e.isIntersecting))
    io.observe(el)
    return ()=>{ro.disconnect();io.disconnect();sidebar?.removeEventListener('click',restartOnClick)}
  },[activeRoleId,count])
  useEffect(()=>{
    if(window.matchMedia("(min-width:1024px) and (min-height:600px)").matches||!visible||lightboxOpen||count<2||dragOffset)return
    const timer=setTimeout(()=>{if(!document.hidden)select((safeIndex+1)%count);else resetTimer()},6000)
    return ()=>clearTimeout(timer)
  },[visible,lightboxOpen,count,dragOffset,restart,safeIndex])
  const fetchManifest = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}previews/manifest.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      })
      if (!res.ok) return
      const data = (await res.json()) as PreviewManifest
      if (!Array.isArray(data?.items)) return
      setManifest((prev) => {
        const prevHashes = prev.items.map((i) => `${i.slug}:${i.tablet?.hash}:${i.mobile?.hash}`).join('|')
        const nextHashes = data.items.map((i) => `${i.slug}:${i.tablet?.hash}:${i.mobile?.hash}`).join('|')
        if (data.version !== prev.version || prevHashes !== nextHashes) {
          hasSyncedRef.current = true
          return data
        }
        if (!hasSyncedRef.current && data.updatedAt) {
          hasSyncedRef.current = true
        }
        return prev
      })
    } catch {
      // Preserve current manifest/fallbacks silently when offline
    }
  }, [])

  useEffect(() => {
    fetchManifest()
  }, [fetchManifest])

  const stepBy=(delta:number)=>select((safeIndex+delta+count)%count)

  useEffect(() => {
    if (!lightboxOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      else if (e.key === 'ArrowRight') stepBy(1)
      else if (e.key === 'ArrowLeft') stepBy(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, stepBy])

  const onStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (lightboxOpen || e.target!==e.currentTarget) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      stepBy(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      stepBy(1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      select(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      select(count - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setLightboxOpen(true)
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    resetTimer()
    didDragRef.current = false
    dragStartRef.current = { x: e.clientX, y: e.clientY, active: true, locked: null }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStartRef.current
    if (!st.active) return
    const dx = e.clientX - st.x
    const dy = e.clientY - st.y
    if (!st.locked) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        st.locked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
      }
    }
    if (st.locked === 'x') {
      didDragRef.current = true
      setDragOffset(Math.max(-200, Math.min(200, dx)))
    }
  }

  const finishDrag = () => {
    const st = dragStartRef.current
    if (!st.active) return
    st.active = false
    if (st.locked === 'x') {
      if (dragOffset <= -50) stepBy(1)
      else if (dragOffset >= 50) stepBy(-1)
    }
    setDragOffset(0)
    st.locked = null
  }

  if (!current) return null
  const currentAsset = current[mode]
  const currentSrc = withCacheBust(currentAsset)

  const maxVisibleDelta = embedded ? 1 : 2

  return (
    <div
      id="previews"
      aria-label={ta ? 'திரை முன்னோட்டங்கள்' : 'Screen previews'}
      aria-live="polite"
      data-manifest-version={manifest.version}
      className={cn(
        'relative min-w-0 overflow-x-clip',
        embedded &&
          'rounded-[22px] border border-[#ebdcca] bg-gradient-to-b from-[#fffaf2] to-[#fff3df] px-3 py-5 sm:px-6 sm:py-6 shadow-[0_18px_40px_rgba(122,31,43,0.08)]',
        className
      )}
    >
      {/* 3D Carousel stage */}
      <div
        ref={stage} role="region"
        aria-roledescription="carousel"
        aria-label={ta ? '3D திரை காட்சியகம்' : '3D screenshot carousel'}
        tabIndex={0}
        onKeyDown={onStageKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
        className={cn(
          'relative mx-auto flex w-full items-center justify-center pb-[42px] sm:pb-0 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#e8751a]/60 focus-visible:ring-offset-2 rounded-2xl',
          "transition-[height] duration-300"
        )}
        style={{
          height, perspective: 1300, containerType:"inline-size",
          touchAction: 'pan-y',
          cursor: dragOffset ? 'grabbing' : 'grab',
        }}
      >
        <div
          className="relative flex w-full items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {items.map((item, idx) => {
            const delta = shortestDelta(idx, safeIndex, count)
            const abs = Math.abs(delta)
            if (abs > maxVisibleDelta) return null

            const isActive = delta === 0
            const translateX = delta * spread + dragOffset * (isActive ? 0.65 : 0.4)
            const rotateY = delta * (mode === 'tablet' ? -28 : -34)
            const translateZ = isActive ? 0 : -abs * 145
            const scale = isActive ? 1 : embedded ? 0.66 : abs === 1 ? 0.72 : 0.52
            const opacity = isActive ? 1 : abs === 1 ? 0.36 : 0.25
            const src = withCacheBust(item[item.device])
            const label = ta ? item.labelTa : item.labelEn

            return (
              <motion.div
                key={item.slug}
                initial={false}
                animate={{
                  x: translateX,
                  z: translateZ,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 230,
                  damping: 26,
                  mass: 0.9,
                }}
                style={{
                  position: 'absolute',
                  zIndex: 20 - abs * 5,
                  transformStyle: 'preserve-3d',
                  pointerEvents: abs <= 1 ? 'auto' : 'none',
                }}
                data-active={isActive} aria-hidden={!isActive}
                onClick={() => {
                  if (didDragRef.current) return
                  if (isActive) {
                    setLightboxOpen(true)
                  } else {
                    select(idx)
                  }
                }}
              >
                <TabletFrame
                    src={src}
                    alt={`${label} (${item.route})`}
                    active={isActive}
                    embedded={embedded}
                    onOpen={() => setLightboxOpen(true)}
                    ta={ta}
                  />
              </motion.div>
            )
          })}
        </div>

        <button
          type="button"
          aria-label={ta ? 'முந்தைய திரை' : 'Previous screen'}
          onClick={() => stepBy(-1)}
          className="absolute left-1 bottom-1 sm:bottom-auto z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d8ae6e] bg-[#fff9f0]/95 text-[#7a1f2b] shadow-md transition hover:bg-[#7a1f2b] hover:text-white sm:left-2 sm:h-10 sm:w-10"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          aria-label={ta ? 'அடுத்த திரை' : 'Next screen'}
          onClick={() => stepBy(1)}
          className="absolute right-1 bottom-1 sm:bottom-auto z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d8ae6e] bg-[#fff9f0]/95 text-[#7a1f2b] shadow-md transition hover:bg-[#7a1f2b] hover:text-white sm:right-2 sm:h-10 sm:w-10"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>

      {/* Active screen caption + compact dot navigation */}
      <div className="mt-4 text-center">

        <h3 style={{ margin: '4px 0 4px', fontSize: embedded ? 22 : undefined, color: '#7a1f2b' }}>
          {ta ? current.labelTa : current.labelEn}
        </h3>
        <p className="mx-auto max-w-md text-xs sm:text-sm" style={{ color: '#65554c', lineHeight: 1.5 }}>
          {ta ? current.descTa : current.descEn}
        </p>


        <div
          role="tablist"
          aria-label={ta ? 'திரைத் தேர்வு' : 'Choose screen preview'}
          className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5"
        >
          {items.map((item, idx) => {
            const selected = idx === safeIndex
            return (
              <button
                key={item.slug}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-label={ta ? item.labelTa : item.labelEn}
                title={ta ? item.labelTa : item.labelEn}
                onClick={() => select(idx)}
                className={cn(
                  'h-2.5 rounded-full transition-all',
                  selected ? 'w-7 bg-[#7a1f2b]' : 'w-2.5 bg-[#d8c1a3] hover:bg-[#b55214]'
                )}
              />
            )
          })}
        </div>
      </div>

      {/* Fullscreen lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ta ? current.labelTa : current.labelEn}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c040b]/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#e4c48f]/40 bg-[#fff9f0] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#ebdcca] bg-white px-5 py-3.5">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[#7a1f2b]">
                    {ta ? current.labelTa : current.labelEn}
                  </div>
                  <div className="truncate text-xs text-[#77645c]">

                    {mode === 'tablet' ? (ta ? 'டேப்லெட்' : 'Tablet') : ta ? 'மொபைல்' : 'Phone'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={ta ? 'முந்தைய திரை' : 'Previous screen'}
                    onClick={() => stepBy(-1)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ebdcca] bg-[#fff9f0] text-[#7a1f2b] hover:bg-[#fcebd6]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={ta ? 'அடுத்த திரை' : 'Next screen'}
                    onClick={() => stepBy(1)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ebdcca] bg-[#fff9f0] text-[#7a1f2b] hover:bg-[#fcebd6]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={ta ? 'மூடு' : 'Close preview'}
                    onClick={() => setLightboxOpen(false)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#7a1f2b] text-white hover:bg-[#56121c]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-[#2a1016] p-4 sm:p-6">
                <PreviewImage
                  src={currentSrc}
                  alt={`${ta ? current.labelTa : current.labelEn} (${current.route})`}
                  className={cn(
                    'pointer-events-none mx-auto block rounded-lg shadow-xl',
                    mode === 'mobile'
                      ? 'h-auto w-full max-w-[420px]'
                      : 'h-auto max-h-[76vh] w-auto max-w-full object-contain'
                  )}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ThreeDPreviewCarousel


