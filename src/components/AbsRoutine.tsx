import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { Check, ChevronDown, Heart, LayoutGrid, Pause, Play, SkipForward, Timer, Trophy, X } from 'lucide-react'
import { ABS_CATALOG, ABS_GROUPS, ABS_REST, ABS_ROUND_REST, DEFAULT_ABS, routineMoves, type AbsGroup, type AbsMove } from '../lib/plan'
import { useStore } from '../lib/store'
import { ExerciseAnimator } from './Visuals'
import { Card, Pill, beep, fmtTime } from './ui'

type Step = { kind: 'prep' | 'work' | 'rest' | 'roundRest'; sec: number; move: AbsMove; round: number }
type SessionPlan = { moves: AbsMove[]; rounds: number; work?: number; rest: number; trial: boolean }

// "Hepsini dene" modunda her hareket kısa tutulur
const TRIAL_WORK = 30
const TRIAL_REST = 15

function buildTimeline({ moves, rounds, work, rest }: SessionPlan): Step[] {
  if (!moves.length) return []
  const steps: Step[] = [{ kind: 'prep', sec: 10, move: moves[0], round: 1 }]
  for (let r = 1; r <= rounds; r++) {
    moves.forEach((mv, i) => {
      steps.push({ kind: 'work', sec: work ?? mv.work, move: mv, round: r })
      if (i < moves.length - 1) steps.push({ kind: 'rest', sec: rest, move: moves[i + 1], round: r })
      else if (r < rounds) steps.push({ kind: 'roundRest', sec: ABS_ROUND_REST, move: moves[0], round: r + 1 })
    })
  }
  return steps
}

const planMin = (plan: SessionPlan) => Math.round(buildTimeline(plan).reduce((a, s) => a + s.sec, 0) / 60)
const routinePlan = (moves: AbsMove[], rounds: number): SessionPlan => ({ moves, rounds, rest: ABS_REST, trial: false })
const trialPlan = (moves: AbsMove[] = ABS_CATALOG): SessionPlan => ({ moves, rounds: 1, work: TRIAL_WORK, rest: TRIAL_REST, trial: true })

export default function AbsRoutine() {
  const { day, updateDay, state, setState } = useStore()
  const rounds = state.absTarget ?? 3
  const selected = state.absMoves ?? DEFAULT_ABS
  const moves = routineMoves(selected)
  const [session, setSession] = useState<SessionPlan | null>(null)
  const [catalog, setCatalog] = useState(false)
  const done = !!day.absDone
  const partial = day.absRounds ?? 0

  const toggleMove = (id: string) =>
    setState((s) => {
      const cur = s.absMoves ?? DEFAULT_ABS
      return { ...s, absMoves: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }
    })

  const exit = (plan: SessionPlan, completedRounds: number, finished: boolean) => {
    setSession(null)
    if (plan.trial) {
      if (finished) updateDay((d) => ({ ...d, absDone: true }))
      return
    }
    if (completedRounds > 0) updateDay((d) => ({ ...d, absRounds: Math.max(d.absRounds ?? 0, completedRounds), absDone: d.absDone || completedRounds >= plan.rounds }))
  }

  return (
    <Card title="Karın Rutini" icon={<Timer size={16} />}
      action={<Pill color={done ? '#10B981' : '#94A3B8'}>{done ? (partial ? `${partial} tur ✓` : 'Yapıldı ✓') : partial ? `${partial}/${rounds} tur` : `${moves.length} hareket`}</Pill>}>
      {moves.length ? (
        <ol className="mb-4 grid gap-1.5 sm:grid-cols-2">
          {moves.map((mv, i) => (
            <li key={mv.id} className="flex items-center gap-2.5 rounded-xl bg-white/[.03] px-2.5 py-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/5 font-mono text-[11px] text-mute">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium">{mv.name}</div>
                <div className="truncate text-[11px] text-mute">{mv.target}</div>
              </div>
              <span className="font-mono text-[11px] text-mute">{mv.work} sn</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mb-4 rounded-xl bg-white/[.03] p-3 text-center text-sm text-mute">Rutinde hareket yok — katalogdan seç.</p>
      )}

      <button onClick={() => setCatalog(true)} className={`btn mb-3 w-full ${moves.length < 3 ? 'btn-primary' : 'btn-ghost'}`}><LayoutGrid size={16} /> Tüm hareketler ({ABS_CATALOG.length}) · dene ve ♥ ile seç</button>

      <div className="mb-3 grid grid-cols-3 gap-2">
        {[2, 3, 4].map((n) => (
          <button key={n} onClick={() => setState((s) => ({ ...s, absTarget: n }))}
            className={`rounded-xl border px-2 py-2 text-center transition ${rounds === n ? 'border-emerald/60 bg-emerald/10 text-emerald' : 'border-white/10 bg-white/[.03] text-slate-300'}`}>
            <div className="text-sm font-semibold">{n} tur</div>
            <div className="font-mono text-[11px] opacity-80">{planMin(routinePlan(moves, n))} dk</div>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button className="btn btn-primary flex-1 !py-3 disabled:opacity-40" disabled={!moves.length} onClick={() => setSession(routinePlan(moves, rounds))}><Play size={18} /> Başlat</button>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateDay((d) => ({ ...d, absDone: !d.absDone }))}
          aria-label={done ? 'Tamamlandı işaretini kaldır' : 'Tamamladım'}
          className={`flex w-12 items-center justify-center rounded-xl border transition ${done ? 'border-emerald bg-emerald text-ink' : 'border-white/10 bg-white/5 text-mute'}`}>
          <Check size={22} strokeWidth={3} />
        </motion.button>
      </div>

      {catalog && createPortal(
        <Catalog selected={selected} onToggle={toggleMove} onClose={() => setCatalog(false)}
          onTry={(mv) => setSession(trialPlan(mv ? [mv] : ABS_CATALOG))}
          onClear={() => setState((s) => ({ ...s, absMoves: [] }))} />, document.body)}
      {session && createPortal(
        <AbsSession plan={session} selected={selected} onToggle={toggleMove}
          onExit={(c, f) => exit(session, c, f)} />, document.body)}
    </Card>
  )
}

function Catalog({ selected, onToggle, onClose, onTry, onClear }: {
  selected: string[]; onToggle: (id: string) => void; onClose: () => void; onTry: (mv?: AbsMove) => void; onClear: () => void
}) {
  const [group, setGroup] = useState<AbsGroup | 'Tümü'>('Tümü')
  const [open, setOpen] = useState<string | null>(null)
  const list = group === 'Tümü' ? ABS_CATALOG : ABS_CATALOG.filter((x) => x.group === group)
  const chosen = routineMoves(selected)

  useEffect(() => {
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow }
  }, [])

  return (
    <div className="fixed inset-0 z-[55] flex flex-col bg-ink pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-3 border-b border-white/5 px-4 py-3">
        <div className="flex-1">
          <div className="font-bold">Hareketler</div>
          <div className="text-[12px] text-mute">{chosen.length} seçili · 3 tur ≈ {planMin(routinePlan(chosen, 3))} dk</div>
        </div>
        <button className="rounded-lg p-2 text-mute" aria-label="Kapat" onClick={onClose}><X size={22} /></button>
      </div>

      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        <button className="btn btn-primary mt-3 w-full !py-3" onClick={() => onTry()}>
          <Play size={18} /> Hepsini dene · {planMin(trialPlan())} dk
        </button>

        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
          {(['Tümü', ...ABS_GROUPS] as const).map((g) => (
            <button key={g} onClick={() => setGroup(g)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[13px] font-medium ${group === g ? 'border-emerald/60 bg-emerald/10 text-emerald' : 'border-white/10 text-slate-300'}`}>
              {g}
            </button>
          ))}
        </div>

        <ul className="mt-3 space-y-2">
          {list.map((mv) => {
            const on = selected.includes(mv.id)
            const isOpen = open === mv.id
            return (
              <li key={mv.id} className={`overflow-hidden rounded-2xl border transition ${on ? 'border-emerald/40 bg-emerald/[.04]' : 'border-white/5 bg-white/[.02]'}`}>
                <div className="flex items-center gap-3 p-2.5">
                  <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setOpen(isOpen ? null : mv.id)}>
                    <ExerciseAnimator dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="h-16 w-16 shrink-0 !rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{mv.name}</div>
                      <div className="truncate text-[12px] text-mute">{mv.target}</div>
                    </div>
                    <ChevronDown size={16} className={`shrink-0 text-mute transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => onToggle(mv.id)} aria-label={on ? 'Rutinden çıkar' : 'Rutine ekle'}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${on ? 'border-emerald bg-emerald text-ink' : 'border-white/10 bg-white/5 text-mute'}`}>
                    <Check size={20} strokeWidth={3} />
                  </motion.button>
                </div>
                {isOpen && (
                  <div className="space-y-2 px-2.5 pb-2.5">
                    <ExerciseAnimator dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="aspect-[4/3] w-full" />
                    <p className="rounded-xl border border-amber/20 bg-amber/[.06] p-3 text-[13px] leading-relaxed text-amber-100/90">{mv.note}</p>
                    <button className="btn btn-ghost w-full" onClick={() => onTry(mv)}><Play size={16} /> Bunu dene · {TRIAL_WORK} sn</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        {selected.length > 0 && (
          <button className="mt-4 w-full py-2 text-center text-[13px] text-mute" onClick={() => { if (confirm('Rutindeki tüm hareketler kaldırılsın mı?')) onClear() }}>
            Seçimi temizle
          </button>
        )}
      </div>
    </div>
  )
}

function AbsSession({ plan, selected, onToggle, onExit }: {
  plan: SessionPlan; selected: string[]; onToggle: (id: string) => void; onExit: (completedRounds: number, finished: boolean) => void
}) {
  const steps = useMemo(() => buildTimeline(plan), [plan])
  const totalSec = useMemo(() => steps.reduce((a, s) => a + s.sec, 0), [steps])
  const lastMoveId = plan.moves[plan.moves.length - 1].id
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(steps[0].sec)
  const [paused, setPaused] = useState(false)
  const endAt = useRef(Date.now() + steps[0].sec * 1000)
  const lastBeep = useRef(-1)
  const finished = i >= steps.length
  const step = steps[Math.min(i, steps.length - 1)]
  const completedRounds = finished ? plan.rounds : steps.slice(0, i).filter((s) => s.kind === 'work' && s.move.id === lastMoveId).length
  const elapsed = steps.slice(0, i).reduce((a, s) => a + s.sec, 0) + (finished ? 0 : step.sec - left)
  // Beğeni düğmesi: çalışırken o hareket, dinlenirken az önce yapılan hareket
  const prevWork = steps[i - 1]?.kind === 'work' ? steps[i - 1].move : null
  const likeMove = step.kind === 'work' ? step.move : prevWork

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
  const moveNo = plan.moves.indexOf(step.move) + 1
  const liked = plan.moves.filter((x) => selected.includes(x.id))

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-300">
            {finished ? 'Bitti' : plan.trial ? `Deneme · ${moveNo}/${plan.moves.length}` : `Tur ${step.round}/${plan.rounds}`}
            {!finished && !plan.trial && step.kind === 'work' && <span className="text-mute"> · {moveNo}/{plan.moves.length}</span>}
          </span>
          <span className="font-mono text-xs text-mute">{fmtTime(elapsed)} / {fmtTime(totalSec)}</span>
          <button className="rounded-lg p-2 text-mute" aria-label="Kapat" onClick={() => onExit(completedRounds, false)}><X size={22} /></button>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
          <div className="h-full rounded-full bg-emerald transition-all duration-200" style={{ width: `${Math.min(100, (elapsed / totalSec) * 100)}%` }} />
        </div>

        {finished ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Trophy size={56} className="text-amber" />
            <div className="mt-4 text-2xl font-bold">{plan.trial ? 'Deneme bitti' : 'Karın rutini tamamlandı'}</div>
            <div className="mt-1 text-mute">{plan.trial ? `${plan.moves.length} hareket` : `${plan.rounds} tur`} · {Math.round(totalSec / 60)} dk</div>
            {plan.trial && plan.moves.length > 1 && (
              <div className="mt-6 w-full rounded-2xl border border-white/5 bg-white/[.03] p-3 text-left">
                <div className="label mb-2">Rutinindeki hareketler ({liked.length})</div>
                <div className="text-[13px] leading-relaxed text-slate-300">{liked.length ? liked.map((x) => x.name).join(' · ') : 'Henüz beğendiğin hareket yok.'}</div>
              </div>
            )}
            <button className="btn btn-primary mt-8 w-full !py-3.5 text-base" onClick={() => onExit(plan.rounds, true)}><Check size={20} /> Kaydet ve kapat</button>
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
                <div className="text-[13px] text-mute">{step.move.target} · {plan.work ?? step.move.work} sn</div>
              </div>
              <p className="mt-3 rounded-xl border border-amber/20 bg-amber/[.06] p-3 text-[13px] leading-relaxed text-amber-100/90">{step.move.note}</p>
            </div>

            <div className="mt-auto space-y-2 pt-4">
              {plan.trial && likeMove && (
                <button onClick={() => onToggle(likeMove.id)}
                  className={`btn w-full !py-3 ${selected.includes(likeMove.id) ? 'border border-pink-400/50 bg-pink-500/15 text-pink-300' : 'btn-ghost'}`}>
                  <Heart size={18} className={selected.includes(likeMove.id) ? 'fill-pink-400 text-pink-400' : ''} />
                  {step.kind === 'work' ? '' : 'Az önceki: '}{likeMove.name} · {selected.includes(likeMove.id) ? 'rutinde' : 'beğendim'}
                </button>
              )}
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <button className={`btn !py-4 text-base ${paused ? 'btn-primary' : 'btn-ghost'}`} onClick={togglePause}>
                  {paused ? <><Play size={20} /> Devam</> : <><Pause size={20} /> Duraklat</>}
                </button>
                <button className="btn btn-ghost !px-5 !py-4" aria-label="Atla" onClick={() => { setPaused(false); go(i + 1) }}><SkipForward size={20} /></button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
