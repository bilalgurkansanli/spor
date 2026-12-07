import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { Check, Pause, Play, SkipForward, Timer, Trophy, X } from 'lucide-react'
import { ABS_REST, ABS_ROUND_REST, ABS_ROUTINE, type AbsMove } from '../lib/plan'
import { useStore } from '../lib/store'
import { ExerciseAnimator } from './Visuals'
import { Card, Pill, beep, fmtTime } from './ui'

type Step = { kind: 'prep' | 'work' | 'rest' | 'roundRest'; sec: number; move: AbsMove; round: number }

function buildTimeline(rounds: number): Step[] {
  const steps: Step[] = [{ kind: 'prep', sec: 10, move: ABS_ROUTINE[0], round: 1 }]
  for (let r = 1; r <= rounds; r++) {
    ABS_ROUTINE.forEach((m, i) => {
      steps.push({ kind: 'work', sec: m.work, move: m, round: r })
      if (i < ABS_ROUTINE.length - 1) steps.push({ kind: 'rest', sec: ABS_REST, move: ABS_ROUTINE[i + 1], round: r })
      else if (r < rounds) steps.push({ kind: 'roundRest', sec: ABS_ROUND_REST, move: ABS_ROUTINE[0], round: r + 1 })
    })
  }
  return steps
}

const totalMin = (rounds: number) => Math.round(buildTimeline(rounds).reduce((a, s) => a + s.sec, 0) / 60)

export default function AbsRoutine() {
  const { day, updateDay, state, setState } = useStore()
  const rounds = state.absTarget ?? 3
  const [running, setRunning] = useState(false)
  const done = !!day.absDone
  const partial = day.absRounds ?? 0

  const exit = (completed: number) => {
    setRunning(false)
    if (completed > 0) updateDay((d) => ({ ...d, absRounds: Math.max(d.absRounds ?? 0, completed), absDone: d.absDone || completed >= rounds }))
  }

  return (
    <Card title="Karın Rutini" icon={<Timer size={16} />}
      action={<Pill color={done ? '#10B981' : '#94A3B8'}>{done ? `${partial || rounds} tur ✓` : partial ? `${partial}/${rounds} tur` : `${rounds} tur · ${totalMin(rounds)} dk`}</Pill>}>
      <ol className="mb-4 grid gap-1.5 sm:grid-cols-2">
        {ABS_ROUTINE.map((m, i) => (
          <li key={m.id} className="flex items-center gap-2.5 rounded-xl bg-white/[.03] px-2.5 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/5 font-mono text-[11px] text-mute">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{m.name}</div>
              <div className="truncate text-[11px] text-mute">{m.target}</div>
            </div>
            <span className="font-mono text-[11px] text-mute">{m.work} sn</span>
          </li>
        ))}
      </ol>

      <div className="mb-3 grid grid-cols-3 gap-2">
        {[2, 3, 4].map((n) => (
          <button key={n} onClick={() => setState((s) => ({ ...s, absTarget: n }))}
            className={`rounded-xl border px-2 py-2 text-center transition ${rounds === n ? 'border-emerald/60 bg-emerald/10 text-emerald' : 'border-white/10 bg-white/[.03] text-slate-300'}`}>
            <div className="text-sm font-semibold">{n} tur</div>
            <div className="font-mono text-[11px] opacity-80">{totalMin(n)} dk</div>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button className="btn btn-primary flex-1 !py-3" onClick={() => setRunning(true)}><Play size={18} /> Başlat</button>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateDay((d) => ({ ...d, absDone: !d.absDone }))}
          aria-label={done ? 'Tamamlandı işaretini kaldır' : 'Tamamladım'}
          className={`flex w-12 items-center justify-center rounded-xl border transition ${done ? 'border-emerald bg-emerald text-ink' : 'border-white/10 bg-white/5 text-mute'}`}>
          <Check size={22} strokeWidth={3} />
        </motion.button>
      </div>

      {running && createPortal(<AbsSession rounds={rounds} onExit={exit} />, document.body)}
    </Card>
  )
}

function AbsSession({ rounds, onExit }: { rounds: number; onExit: (completedRounds: number) => void }) {
  const steps = useMemo(() => buildTimeline(rounds), [rounds])
  const totalSec = useMemo(() => steps.reduce((a, s) => a + s.sec, 0), [steps])
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(steps[0].sec)
  const [paused, setPaused] = useState(false)
  const endAt = useRef(Date.now() + steps[0].sec * 1000)
  const lastBeep = useRef(-1)
  const finished = i >= steps.length
  const step = steps[Math.min(i, steps.length - 1)]
  const completedRounds = finished ? rounds : steps.slice(0, i).filter((s) => s.kind === 'work' && s.move.id === ABS_ROUTINE[ABS_ROUTINE.length - 1].id).length
  const elapsed = steps.slice(0, i).reduce((a, s) => a + s.sec, 0) + (finished ? 0 : step.sec - left)

  // Telefon yerdeyken ekran kapanmasın
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    const request = () => navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    request()
    const onVis = () => { if (document.visibilityState === 'visible') request() }
    document.addEventListener('visibilitychange', onVis)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      lock?.release().catch(() => {})
      document.body.style.overflow = overflow
    }
  }, [])

  const go = (n: number) => {
    lastBeep.current = -1
    if (n >= steps.length) { setI(n); beep(1046, 280, 3); return }
    endAt.current = Date.now() + steps[n].sec * 1000
    setI(n)
    setLeft(steps[n].sec)
    beep(steps[n].kind === 'work' ? 988 : 660, 220, 1)
  }

  useEffect(() => {
    if (paused || finished) return
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000))
      setLeft(l)
      if (l > 0 && l <= 3 && lastBeep.current !== l) { lastBeep.current = l; beep(880, 90, 1) }
      if (l === 0) go(i + 1)
    }, 200)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, finished])

  const togglePause = () => {
    if (paused) endAt.current = Date.now() + left * 1000
    setPaused(!paused)
  }

  const phase = {
    prep: { label: 'Hazırlan', color: '#F59E0B' },
    work: { label: 'Çalış', color: '#10B981' },
    rest: { label: 'Dinlen', color: '#3B82F6' },
    roundRest: { label: 'Tur arası', color: '#3B82F6' },
  }[step.kind]

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-300">
            {finished ? 'Bitti' : `Tur ${step.round}/${rounds}`}
            {!finished && step.kind === 'work' && <span className="text-mute"> · {ABS_ROUTINE.indexOf(step.move) + 1}/{ABS_ROUTINE.length}</span>}
          </span>
          <span className="font-mono text-xs text-mute">{fmtTime(elapsed)} / {fmtTime(totalSec)}</span>
          <button className="rounded-lg p-2 text-mute" aria-label="Kapat" onClick={() => onExit(completedRounds)}><X size={22} /></button>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
          <div className="h-full rounded-full bg-emerald transition-all duration-200" style={{ width: `${Math.min(100, (elapsed / totalSec) * 100)}%` }} />
        </div>

        {finished ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Trophy size={56} className="text-amber" />
            <div className="mt-4 text-2xl font-bold">Karın rutini tamamlandı</div>
            <div className="mt-1 text-mute">{rounds} tur · {Math.round(totalSec / 60)} dk</div>
            <button className="btn btn-primary mt-8 w-full !py-3.5 text-base" onClick={() => onExit(rounds)}><Check size={20} /> Kaydet ve kapat</button>
          </div>
        ) : (
          <>
            <div className="mt-5 text-center">
              <div className="text-sm font-bold uppercase tracking-[.2em]" style={{ color: phase.color }}>{phase.label}</div>
              <div className="font-mono text-[88px] font-bold leading-none tabular" style={{ color: phase.color }}>{left}</div>
            </div>

            <div className="mt-4">
              {step.kind !== 'work' && <div className="mb-1.5 text-center text-xs font-semibold uppercase tracking-wider text-mute">Sıradaki</div>}
              <ExerciseAnimator key={step.move.id} dbId={step.move.dbId} muscles={step.move.muscles} motion={step.move.motion} className="mx-auto aspect-[4/3] w-full max-w-sm" />
              <div className="mt-3 text-center">
                <div className="text-xl font-bold">{step.move.name}</div>
                <div className="text-[13px] text-mute">{step.move.target} · {step.move.work} sn</div>
              </div>
              <p className="mt-3 rounded-xl border border-amber/20 bg-amber/[.06] p-3 text-[13px] leading-relaxed text-amber-100/90">{step.move.note}</p>
            </div>

            <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-4">
              <button className={`btn !py-4 text-base ${paused ? 'btn-primary' : 'btn-ghost'}`} onClick={togglePause}>
                {paused ? <><Play size={20} /> Devam</> : <><Pause size={20} /> Duraklat</>}
              </button>
              <button className="btn btn-ghost !px-5 !py-4" aria-label="Atla" onClick={() => { setPaused(false); go(i + 1) }}><SkipForward size={20} /></button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
