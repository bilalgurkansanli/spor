import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Heart, LayoutGrid, Minus, Play, Plus, Timer, TrendingUp, X } from 'lucide-react'
import { ABS_CATALOG, ABS_GROUPS, ABS_SET_REST, DEFAULT_ABS, repLabel, routineMoves, type AbsGroup, type AbsMove } from '../lib/plan'
import { useStore, type DayLog } from '../lib/store'
import { ExerciseAnimator } from './Visuals'
import { Card, Pill, beep, fmtTime } from './ui'

/** Aynı hedefte bu kadar gün tüm setler tamamlanınca "artır" önerisi çıkar */
const PROGRESS_DAYS = 5
const repStep = (mv: AbsMove) => (mv.unit === 'sn' ? 5 : mv.side === 'toplam' ? 2 : 1)
/** Kabaca süre tahmini: set başına ~45 sn çalışma + 45 sn dinlenme */
const estMin = (moves: number, sets: number) => Math.round(moves * sets * 1.5)

const setsOf = (d: DayLog, id: string, n: number) => Array.from({ length: n }, (_, k) => d.absLog?.[id]?.sets[k] ?? false)

export default function AbsRoutine() {
  const { day, date, updateDay, state, setState } = useStore()
  const setsN = state.absTarget ?? 3
  const selected = state.absMoves ?? DEFAULT_ABS
  const moves = routineMoves(selected)
  const repsOf = (mv: AbsMove) => state.absReps?.[mv.id] ?? mv.reps
  const [open, setOpen] = useState<string | null>(null)
  const [catalog, setCatalog] = useState(false)
  const [rest, setRest] = useState<number | null>(null)

  const totalSets = moves.length * setsN
  const doneSets = moves.reduce((a, mv) => a + setsOf(day, mv.id, setsN).filter(Boolean).length, 0)
  const done = !!day.absDone

  // Set arası dinlenme sayacı
  useEffect(() => {
    if (rest == null) return
    if (rest <= 0) { beep(988, 220, 3); const t = setTimeout(() => setRest(null), 1200); return () => clearTimeout(t) }
    const t = setTimeout(() => setRest((r) => (r == null ? r : r - 1)), 1000)
    return () => clearTimeout(t)
  }, [rest])

  const toggleSet = (mv: AbsMove, i: number) => {
    const was = setsOf(day, mv.id, setsN)[i]
    updateDay((d) => {
      const log = { ...(d.absLog ?? {}) }
      const sets = setsOf(d, mv.id, setsN)
      sets[i] = !sets[i]
      log[mv.id] = { target: repsOf(mv), sets }
      const all = moves.every((x) => setsOf({ ...d, absLog: log }, x.id, setsN).every(Boolean))
      return { ...d, absLog: log, absDone: all ? true : d.absDone }
    })
    if (!was) setRest(ABS_SET_REST)
  }

  const changeReps = (mv: AbsMove, delta: number) =>
    setState((s) => ({ ...s, absReps: { ...(s.absReps ?? {}), [mv.id]: Math.max(repStep(mv), (s.absReps?.[mv.id] ?? mv.reps) + delta) } }))

  // Aynı hedefte PROGRESS_DAYS gün boyunca tüm setler tamamlandıysa artırma zamanı
  const readyToProgress = (mv: AbsMove) =>
    Object.values(state.days).filter((d) => {
      const e = d.date < date ? d.absLog?.[mv.id] : undefined
      return !!e && e.target === repsOf(mv) && e.sets.length > 0 && e.sets.every(Boolean)
    }).length >= PROGRESS_DAYS

  const toggleMove = (id: string) =>
    setState((s) => {
      const cur = s.absMoves ?? DEFAULT_ABS
      return { ...s, absMoves: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }
    })

  return (
    <Card title="Karın Rutini" icon={<Timer size={16} />}
      action={<Pill color={done ? '#10B981' : '#94A3B8'}>{done ? 'Tamamlandı ✓' : `${doneSets}/${totalSets} set`}</Pill>}>
      {/* Hangi bölgeler çalışıyor */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {ABS_GROUPS.map((g) => {
          const on = moves.some((x) => x.group === g)
          return (
            <span key={g} className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${on ? 'border-emerald/40 bg-emerald/10 text-emerald' : 'border-white/10 text-slate-500'}`}>
              {on ? '✓ ' : ''}{g}
            </span>
          )
        })}
      </div>

      {moves.length ? (
        <ul className="mb-3 space-y-2">
          {moves.map((mv) => {
            const sets = setsOf(day, mv.id, setsN)
            const reps = repsOf(mv)
            const isOpen = open === mv.id
            const complete = sets.every(Boolean)
            return (
              <li key={mv.id} className={`overflow-hidden rounded-2xl border transition ${complete ? 'border-emerald/40 bg-emerald/[.04]' : 'border-white/5 bg-white/[.02]'}`}>
                <button className="flex w-full items-center gap-3 p-2.5 text-left" onClick={() => setOpen(isOpen ? null : mv.id)}>
                  <ExerciseAnimator dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="h-14 w-14 shrink-0 !rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{mv.name}</div>
                    <div className="truncate font-mono text-[12px] text-mute">{setsN} × {repLabel(mv, reps)}</div>
                  </div>
                  {readyToProgress(mv) && <Pill color="#F59E0B"><TrendingUp size={11} /> artır</Pill>}
                  <ChevronDown size={16} className={`shrink-0 text-mute transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="space-y-2 px-2.5 pb-1">
                    <ExerciseAnimator dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="aspect-[4/3] w-full" />
                    <p className="rounded-xl border border-amber/20 bg-amber/[.06] p-3 text-[13px] leading-relaxed text-amber-100/90">{mv.note}</p>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1">
                  <div className="flex items-center rounded-xl border border-white/10 bg-white/[.03]">
                    <button className="p-2.5 text-mute" aria-label="Azalt" onClick={() => changeReps(mv, -repStep(mv))}><Minus size={16} /></button>
                    <span className="min-w-12 text-center font-mono text-sm font-semibold">{reps}{mv.unit === 'sn' ? ' sn' : ''}</span>
                    <button className="p-2.5 text-mute" aria-label="Artır" onClick={() => changeReps(mv, repStep(mv))}><Plus size={16} /></button>
                  </div>
                  <div className="flex gap-1.5">
                    {sets.map((s, i) => (
                      <motion.button key={i} whileTap={{ scale: 0.85 }} onClick={() => toggleSet(mv, i)} aria-label={`Set ${i + 1}`}
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border font-mono text-sm transition ${s ? 'border-emerald bg-emerald text-ink' : 'border-white/10 bg-white/5 text-mute'}`}>
                        {s ? <Check size={20} strokeWidth={3} /> : i + 1}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mb-3 rounded-xl bg-white/[.03] p-3 text-center text-sm text-mute">Rutinde hareket yok — katalogdan seç.</p>
      )}

      <button onClick={() => setCatalog(true)} className={`btn mb-3 w-full ${moves.length < 3 ? 'btn-primary' : 'btn-ghost'}`}>
        <LayoutGrid size={16} /> Tüm hareketler ({ABS_CATALOG.length}) · dene ve seç
      </button>

      <div className="flex gap-2">
        <div className="grid flex-1 grid-cols-3 gap-2">
          {[2, 3, 4].map((n) => (
            <button key={n} onClick={() => setState((s) => ({ ...s, absTarget: n }))}
              className={`rounded-xl border px-2 py-1.5 text-center transition ${setsN === n ? 'border-emerald/60 bg-emerald/10 text-emerald' : 'border-white/10 bg-white/[.03] text-slate-300'}`}>
              <div className="text-sm font-semibold">{n} set</div>
              <div className="font-mono text-[11px] opacity-80">~{estMin(moves.length, n)} dk</div>
            </button>
          ))}
        </div>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateDay((d) => ({ ...d, absDone: !d.absDone }))}
          aria-label={done ? 'Tamamlandı işaretini kaldır' : 'Tamamladım'}
          className={`flex w-12 items-center justify-center rounded-xl border transition ${done ? 'border-emerald bg-emerald text-ink' : 'border-white/10 bg-white/5 text-mute'}`}>
          <Check size={22} strokeWidth={3} />
        </motion.button>
      </div>

      {createPortal(
        <AnimatePresence>
          {rest != null && (
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-md lg:bottom-6">
              <div className="card flex items-center gap-3 border-emerald/30 p-3">
                <Timer className="text-emerald" size={20} />
                <div className="flex-1">
                  <div className="text-[11px] text-mute">Set arası dinlenme</div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-emerald transition-all" style={{ width: `${(Math.max(0, rest) / ABS_SET_REST) * 100}%` }} /></div>
                </div>
                <span className="font-mono text-2xl font-bold tabular">{rest > 0 ? fmtTime(rest) : 'Hazır'}</span>
                <button className="rounded-lg p-1.5 text-mute" onClick={() => setRest(null)} aria-label="Dinlenmeyi atla"><X size={18} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>, document.body)}

      {catalog && createPortal(
        <Catalog selected={selected} setsN={setsN} repsOf={repsOf} onToggle={toggleMove} onClose={() => setCatalog(false)}
          onClear={() => setState((s) => ({ ...s, absMoves: [] }))} />, document.body)}
    </Card>
  )
}

function Catalog({ selected, setsN, repsOf, onToggle, onClose, onClear }: {
  selected: string[]; setsN: number; repsOf: (mv: AbsMove) => number; onToggle: (id: string) => void; onClose: () => void; onClear: () => void
}) {
  const [group, setGroup] = useState<AbsGroup | 'Tümü'>('Tümü')
  const [open, setOpen] = useState<string | null>(null)
  const [trying, setTrying] = useState(false)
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
          <div className="text-[12px] text-mute">{chosen.length} seçili · {setsN} set ≈ {estMin(chosen.length, setsN)} dk</div>
        </div>
        <button className="rounded-lg p-2 text-mute" aria-label="Kapat" onClick={onClose}><X size={22} /></button>
      </div>

      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        <button className="btn btn-primary mt-3 w-full !py-3" onClick={() => setTrying(true)}>
          <Play size={18} /> Hepsini sırayla dene · ♥ ile seç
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
                      <div className="truncate text-[12px] text-mute">{mv.target} · {repLabel(mv, repsOf(mv))}</div>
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

      {trying && <TryAll selected={selected} repsOf={repsOf} onToggle={onToggle} onClose={() => setTrying(false)} />}
    </div>
  )
}

/** Deneme modu: süre yok; hareketi birkaç tekrar dene, beğendiysen ♥, sonra sıradakine geç */
function TryAll({ selected, repsOf, onToggle, onClose }: {
  selected: string[]; repsOf: (mv: AbsMove) => number; onToggle: (id: string) => void; onClose: () => void
}) {
  const [i, setI] = useState(0)
  const finished = i >= ABS_CATALOG.length
  const mv = ABS_CATALOG[Math.min(i, ABS_CATALOG.length - 1)]
  const liked = selected.includes(mv.id)
  const chosen = routineMoves(selected)

  // Telefon yerdeyken ekran kapanmasın
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    const request = () => navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    request()
    const onVis = () => { if (document.visibilityState === 'visible') request() }
    document.addEventListener('visibilitychange', onVis)
    return () => { document.removeEventListener('visibilitychange', onVis); lock?.release().catch(() => {}) }
  }, [])

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-300">{finished ? 'Bitti' : `Deneme · ${i + 1}/${ABS_CATALOG.length}`}</span>
          <span className="text-xs text-mute">{chosen.length} seçili</span>
          <button className="rounded-lg p-2 text-mute" aria-label="Kapat" onClick={onClose}><X size={22} /></button>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
          <div className="h-full rounded-full bg-emerald transition-all" style={{ width: `${(Math.min(i, ABS_CATALOG.length) / ABS_CATALOG.length) * 100}%` }} />
        </div>

        {finished ? (
          <div className="flex flex-1 flex-col justify-center">
            <div className="text-center text-2xl font-bold">Deneme bitti</div>
            <div className="mt-6 rounded-2xl border border-white/5 bg-white/[.03] p-3">
              <div className="label mb-2">Rutinin ({chosen.length})</div>
              <div className="text-[14px] leading-relaxed text-slate-300">{chosen.length ? chosen.map((x) => x.name).join(' · ') : 'Henüz beğendiğin hareket yok.'}</div>
            </div>
            <button className="btn btn-primary mt-6 w-full !py-3.5 text-base" onClick={onClose}><Check size={20} /> Tamam</button>
            <button className="mt-2 w-full py-2 text-[13px] text-mute" onClick={() => setI(0)}>Baştan bak</button>
          </div>
        ) : (
          <>
            <div className="mt-4 text-center">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-mute">{mv.group}</div>
              <div className="mt-1 text-2xl font-bold">{mv.name}</div>
              <div className="font-mono text-[13px] text-mute">{repLabel(mv, repsOf(mv))}</div>
            </div>
            <ExerciseAnimator key={mv.id} dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="mx-auto mt-3 aspect-[4/3] w-full max-w-sm" />
            <p className="mt-3 rounded-xl border border-amber/20 bg-amber/[.06] p-3 text-[13px] leading-relaxed text-amber-100/90">{mv.note}</p>

            <div className="mt-auto space-y-2 pt-4">
              <button onClick={() => onToggle(mv.id)}
                className={`btn w-full !py-3.5 text-base ${liked ? 'border border-pink-400/50 bg-pink-500/15 text-pink-300' : 'btn-ghost'}`}>
                <Heart size={20} className={liked ? 'fill-pink-400 text-pink-400' : ''} /> {liked ? 'Rutinde' : 'Beğendim'}
              </button>
              <div className="grid grid-cols-[auto_1fr] gap-2">
                <button className="btn btn-ghost !px-5 !py-4 disabled:opacity-30" disabled={i === 0} aria-label="Önceki" onClick={() => setI(i - 1)}><ChevronLeft size={20} /></button>
                <button className="btn btn-primary !py-4 text-base" onClick={() => setI(i + 1)}>Sonraki <ChevronRight size={20} /></button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
