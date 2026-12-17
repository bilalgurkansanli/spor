import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Timer, X } from 'lucide-react'
import { ABS_DAYS, ABS_SET_REST, absDayMoves, repLabel, type AbsDayId, type AbsMove } from '../lib/plan'
import { fromKey, useStore, type AbsEntry, type DayLog } from '../lib/store'
import { ExerciseAnimator } from './Visuals'
import { Card, Pill, beep, fmtTime } from './ui'

/** Kabaca süre tahmini: set başına ~45 sn çalışma + 45 sn dinlenme */
const estMin = (moves: number, sets: number) => Math.round(moves * sets * 1.5)

/** Bugün hangi karın günü: seçildiyse o, yoksa en son yapılan günün bir sonrakisi */
function pickDay(days: Record<string, DayLog>, date: string): AbsDayId {
  if (days[date]?.absDay) return days[date].absDay!
  const prev = Object.keys(days).filter((k) => k < date && days[k].absDay && (days[k].absDone || Object.values(days[k].absLog ?? {}).some((e) => e.sets.some(Boolean)))).sort().pop()
  if (!prev) return 'A'
  const i = ABS_DAYS.findIndex((d) => d.id === days[prev].absDay)
  return ABS_DAYS[(i + 1) % ABS_DAYS.length].id
}

/** Bir hareketin, verilen tarihten önceki en son yapıldığı gün (en az bir seti işaretlenmiş) */
function lastEntry(days: Record<string, DayLog>, id: string, before: string) {
  const keys = Object.keys(days).filter((k) => k < before).sort().reverse()
  for (const k of keys) {
    const e = days[k].absLog?.[id]
    if (e?.sets.some(Boolean)) return { date: k, entry: e }
  }
  return null
}

/** Bir setin yapılan değeri: kayıtlı tekrar, yoksa eski kayıtlardaki hedef */
const doneValue = (mv: AbsMove, e: AbsEntry, i: number) => e.reps?.[i] || String(e.target ?? mv.reps)

export default function AbsRoutine() {
  const { day, date, updateDay, state, setState } = useStore()
  const setsN = state.absTarget ?? 3
  const [open, setOpen] = useState<string | null>(null)
  const [rest, setRest] = useState<number | null>(null)

  const absDay = pickDay(state.days, date)
  const moves = absDayMoves(absDay)
  const ticks = (d: DayLog, id: string) => Array.from({ length: setsN }, (_, k) => d.absLog?.[id]?.sets[k] ?? false)
  const totalSets = moves.length * setsN
  const doneSets = moves.reduce((a, mv) => a + ticks(day, mv.id).filter(Boolean).length, 0)
  const done = !!day.absDone

  // Set arası dinlenme sayacı
  useEffect(() => {
    if (rest == null) return
    if (rest <= 0) { beep(988, 220, 3); const t = setTimeout(() => setRest(null), 1200); return () => clearTimeout(t) }
    const t = setTimeout(() => setRest((r) => (r == null ? r : r - 1)), 1000)
    return () => clearTimeout(t)
  }, [rest])

  /** Kutuda görünen değer: bugün yazılan → son antrenmanda o sette yapılan → son yapılan set → varsayılan */
  const shown = (mv: AbsMove, i: number, last: ReturnType<typeof lastEntry>) => {
    const today = day.absLog?.[mv.id]?.reps?.[i]
    if (today !== undefined) return today
    if (last) {
      const e = last.entry
      if (e.sets[i]) return doneValue(mv, e, i)
      const lastDone = e.sets.map((s, k) => (s ? doneValue(mv, e, k) : '')).filter(Boolean).pop()
      if (lastDone) return lastDone
    }
    return String(mv.reps)
  }

  const write = (mv: AbsMove, values: string[], sets: boolean[]) =>
    updateDay((d) => {
      const log = { ...(d.absLog ?? {}), [mv.id]: { reps: values, sets } }
      const all = moves.every((x) => Array.from({ length: setsN }, (_, k) => log[x.id]?.sets[k] ?? false).every(Boolean))
      return { ...d, absDay, absLog: log, absDone: all ? true : d.absDone }
    })

  return (
    <Card title="Karın Rutini" icon={<Timer size={16} />}
      action={<Pill color={done ? '#10B981' : '#94A3B8'}>{done ? 'Tamamlandı ✓' : `${doneSets}/${totalSets} set`}</Pill>}>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {ABS_DAYS.map((d) => (
          <button key={d.id} onClick={() => updateDay((x) => ({ ...x, absDay: d.id }))}
            className={`rounded-xl border px-2 py-1.5 text-center transition ${absDay === d.id ? 'border-emerald/60 bg-emerald/10 text-emerald' : 'border-white/10 bg-white/[.03] text-slate-300'}`}>
            <div className="text-sm font-semibold">{d.name}</div>
            <div className="text-[11px] opacity-80">{d.ids.length} hareket</div>
          </button>
        ))}
      </div>
      <ul className="mb-3 space-y-2">
        {moves.map((mv, idx) => {
          const last = lastEntry(state.days, mv.id, date)
          const sets = ticks(day, mv.id)
          const values = sets.map((_, i) => shown(mv, i, last))
          const isOpen = open === mv.id
          const complete = sets.every(Boolean)
          return (
            <li key={mv.id} className={`overflow-hidden rounded-2xl border transition ${complete ? 'border-emerald/40 bg-emerald/[.04]' : 'border-white/5 bg-white/[.02]'}`}>
              <button className="flex w-full items-start gap-3 p-2.5 text-left" onClick={() => setOpen(isOpen ? null : mv.id)}>
                <ExerciseAnimator dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="h-[76px] w-[76px] shrink-0 !rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-mute">{idx + 1}</span>
                    <span className="truncate text-sm font-semibold">{mv.name}</span>
                  </div>
                  <div className="text-[11px] font-medium text-emerald">{mv.target} · {setsN} × {repLabel(mv, mv.reps)}</div>
                  <div className="mt-0.5 text-[12px] leading-snug text-slate-400">{mv.benefit}</div>
                </div>
                <ChevronDown size={16} className={`mt-1 shrink-0 text-mute transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div className="space-y-2 px-2.5 pb-1">
                  <ExerciseAnimator dbId={mv.dbId} muscles={mv.muscles} motion={mv.motion} className="aspect-[4/3] w-full" />
                  <p className="rounded-xl border border-amber/20 bg-amber/[.06] p-3 text-[13px] leading-relaxed text-amber-100/90">{mv.note}</p>
                </div>
              )}

              {last && (
                <div className="mx-2.5 mb-2 flex flex-wrap items-baseline gap-x-2 rounded-xl bg-white/[.03] px-3 py-1.5 text-[12px]">
                  <span className="text-mute">Geçen sefer · {fromKey(last.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</span>
                  <span className="font-mono text-slate-200">
                    {last.entry.sets.map((s, k) => (s ? doneValue(mv, last.entry, k) : null)).filter(Boolean).join(' · ')}{mv.unit === 'sn' ? ' sn' : ''}
                  </span>
                </div>
              )}

              <div className="grid gap-2 px-2.5 pb-2.5" style={{ gridTemplateColumns: `repeat(${setsN}, minmax(0, 1fr))` }}>
                {sets.map((s, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-center text-[10px] font-semibold uppercase tracking-wider text-mute">Set {i + 1}</div>
                    <div className="relative">
                      <input className="input !py-2 text-center font-mono" inputMode="numeric" aria-label={`Set ${i + 1} ${mv.unit}`}
                        value={values[i]} onFocus={(e) => e.target.select()}
                        onChange={(e) => { const v = [...values]; v[i] = e.target.value.replace(/[^\d]/g, ''); write(mv, v, sets) }} />
                      {mv.unit === 'sn' && <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-mute">sn</span>}
                    </div>
                    <motion.button whileTap={{ scale: 0.9 }} aria-label={`Set ${i + 1} tamamlandı`}
                      onClick={() => { const t = [...sets]; t[i] = !t[i]; write(mv, values, t); if (!s) setRest(ABS_SET_REST) }}
                      className={`flex h-10 w-full items-center justify-center rounded-xl border transition ${s ? 'border-emerald bg-emerald text-ink' : 'border-white/10 bg-white/5 text-mute'}`}>
                      <Check size={20} strokeWidth={3} />
                    </motion.button>
                  </div>
                ))}
              </div>
            </li>
          )
        })}
      </ul>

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
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateDay((d) => ({ ...d, absDay, absDone: !d.absDone }))}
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
    </Card>
  )
}
