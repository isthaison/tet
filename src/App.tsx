import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { SiteShell } from './components/SiteShell'
import { formatTetDate, getActiveTet, type TetEvent } from './tetCalendar'

interface TimeLeft {
  event: TetEvent
  isCelebrating: boolean
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(): TimeLeft {
  const now = Date.now()
  const { event, isCelebrating } = getActiveTet(now)
  const diff = Math.max(0, event.targetMs - now)
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return { event, isCelebrating, days, hours, minutes, seconds }
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  alpha: number
  color: string
  size: number
}

const COLORS = ['#818cf8', '#c084fc', '#fbbf24', '#fb7185', '#34d399', '#f472b6']

function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    const particles: Particle[] = []
    let rafId = 0

    const resize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)

    const burst = (x: number, y: number) => {
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      const count = 42
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2
        const speed = 1.4 + Math.random() * 3.8
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 1.5 + Math.random() * 1.8,
        })
      }
    }

    const interval = window.setInterval(() => {
      burst(width * (0.15 + Math.random() * 0.7), height * (0.12 + Math.random() * 0.42))
    }, 1100)

    const onClick = (e: MouseEvent) => burst(e.clientX, e.clientY)
    window.addEventListener('click', onClick)

    const tick = () => {
      ctx.fillStyle = 'rgba(9, 9, 11, 0.2)'
      ctx.fillRect(0, 0, width, height)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.035
        p.alpha -= 0.012
        if (p.alpha <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      rafId = requestAnimationFrame(tick)
    }

    burst(width * 0.5, height * 0.28)
    tick()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('click', onClick)
      window.clearInterval(interval)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  )
}

export function App() {
  const [time, setTime] = useState<TimeLeft>(() => getTimeLeft())
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const id = window.setInterval(() => setTime(getTimeLeft()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const label = time.event.canChi ? `${time.event.canChi} ${time.event.year}` : String(time.event.year)
    document.title = time.isCelebrating
      ? `Chúc Mừng Năm Mới ${label} — isthaison`
      : `Đếm Ngược Tết ${label} — isthaison`
  }, [time.event.year, time.event.canChi, time.isCelebrating])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !muted
    setMuted(!muted)
  }

  const units = [
    { label: 'Ngày', value: time.days },
    { label: 'Giờ', value: time.hours },
    { label: 'Phút', value: time.minutes },
    { label: 'Giây', value: time.seconds },
  ]

  return (
    <>
      <FireworksCanvas />
      <audio ref={audioRef} src="/tet/tet.mp3" loop preload="none" />

      <SiteShell activePath="/tet/">
        <section className="mx-auto flex flex-1 max-w-4xl flex-col items-center justify-center px-5 py-16 text-center">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-300 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Tết Nguyên Đán {time.event.canChi} · {formatTetDate(time.event.date)} {time.event.zodiac}
          </span>

          <h1 className="mb-3 bg-gradient-to-r from-amber-200 via-rose-300 to-indigo-300 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-6xl">
            {time.isCelebrating
              ? `Chúc Mừng Năm Mới ${time.event.year}!`
              : `Đếm Ngược Tết ${time.event.year}`}
          </h1>

          <p className="mb-10 max-w-lg text-sm text-zinc-300 sm:text-base">
            Nhấn bất kỳ đâu trên màn hình để bắn thêm pháo hoa. Bật nhạc nền bên dưới để hòa cùng
            không khí đón xuân.
          </p>

          <div className="mb-10 grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
            {units.map(({ label, value }) => (
              <div
                key={label}
                className="rounded-2xl border border-border-subtle bg-surface/85 px-4 py-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
              >
                <div className="text-4xl font-bold tabular-nums text-white sm:text-5xl">
                  {String(value).padStart(2, '0')}
                </div>
                <div className="mt-2 text-xs font-medium uppercase tracking-widest text-zinc-400">
                  {label}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Tạm dừng nhạc Tết' : 'Phát nhạc Tết'}
              title={playing ? 'Nhấn để tạm dừng nhạc Tết' : 'Nhấn để phát nhạc Tết'}
              className={`group relative flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border border-white/20 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.5)] transition-all hover:scale-105 ${
                playing ? 'shadow-[0_0_40px_rgba(244,114,182,0.45)] ring-2 ring-amber-300/60' : ''
              }`}
            >
              <div
                className={`dvd-surface animate-dvd-spin relative flex h-full w-full items-center justify-center rounded-full ${
                  playing ? '' : 'dvd-paused'
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-zinc-950/90 text-white shadow-inner">
                  {playing ? (
                    <Pause className="h-4 w-4 text-amber-200" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-[1px] text-white" />
                  )}
                </div>
              </div>
              <span className="pointer-events-none absolute -bottom-1 right-0 inline-flex items-center rounded-full border border-white/20 bg-canvas/90 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200 uppercase">
                DVD
              </span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-zinc-300">
                {playing ? 'Đang phát nhạc Tết...' : 'Nhấn đĩa DVD để phát nhạc Tết'}
              </span>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-surface/90 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-brand/60 hover:text-white"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {muted ? 'Bật tiếng' : 'Tắt tiếng'}
              </button>
            </div>
          </div>
        </section>
      </SiteShell>
    </>
  )
}

export default App
