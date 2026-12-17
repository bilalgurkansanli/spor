// Programın sabit kuralları — SPECIFICATION.md ile birebir.

export const TARGETS = {
  kcal: 2000,
  kcalBuffer: 2200,
  kcalLow: 1800,
  kcalHigh: 2250,
  protein: [165, 180] as const,
  carbs: [180, 210] as const,
  fat: [60, 70] as const,
  sugarMax: 20,
  waterMl: 3500,
  waterRange: [3300, 3700] as const,
  sleepH: 8,
}

export type Muscle =
  | 'quads' | 'hamstrings' | 'glutes' | 'chest' | 'lats' | 'midback'
  | 'delts' | 'triceps' | 'biceps' | 'abs' | 'lowerabs' | 'core' | 'cardio'

export type Motion = 'press' | 'curl' | 'pull' | 'fly' | 'raise' | 'push' | 'legraise' | 'crunch' | 'hold'

export interface Exercise {
  id: string
  name: string
  target: string
  sets: number
  reps: string
  start: string
  startKg: number | null
  rest: number
  restLabel: string
  note: string
  dbId: string
  muscles: Muscle[]
  motion: Motion
  youtube: string
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' form shorts')}`

export const EXERCISES: Exercise[] = [
  {
    id: 'leg-press', name: 'Lever Horizontal Leg Press', target: 'Ön Bacak & Kalça', sets: 3, reps: '10-12',
    start: '60 kg (kademeli artır)', startKg: 60, rest: 90, restLabel: '90 sn',
    note: 'Ayakları omuz genişliğinde koy, dizleri ayak uçlarıyla aynı yöne it. En üstte dizleri tam kilitleme.',
    dbId: 'Leg_Press', muscles: ['quads', 'glutes'], motion: 'press', youtube: yt('horizontal leg press'),
  },
  {
    id: 'lying-leg-curl', name: 'Lying Leg Curl', target: 'Arka Bacak (Hamstring)', sets: 3, reps: '10-12',
    start: '30-40 kg', startKg: 30, rest: 75, restLabel: '60-90 sn',
    note: 'Dizleri pedin hemen dışında bırak, makine menteşesiyle hizala. Kalçayı pede bastır, beli kamburlaştırma. Topukları kalçaya çek, 2-3 saniyede yavaşça indir.',
    dbId: 'Lying_Leg_Curls', muscles: ['hamstrings'], motion: 'curl', youtube: yt('lying leg curl'),
  },
  {
    id: 'chest-press', name: 'Lever Chest Press', target: 'Göğüs (Ana İtiş)', sets: 3, reps: '8-12',
    start: '75-80 kg', startKg: 75, rest: 90, restLabel: '90 sn',
    note: 'Kürek kemiklerini geriye ve aşağıya kilitle, dirsekleri aşırı açmadan kontrollü it.',
    dbId: 'Leverage_Chest_Press', muscles: ['chest', 'triceps'], motion: 'push', youtube: yt('machine chest press'),
  },
  {
    id: 'lat-pulldown', name: 'Lat Pulldown', target: 'Sırt / Kanat (Dikey Çekiş)', sets: 3, reps: '10-12',
    start: '50-60 kg', startKg: 50, rest: 90, restLabel: '90 sn',
    note: 'Göğsü kabart, barı çeneye / üst göğse çek. Dirsekleri aşağı ve geriye sür, geriye yaslanma.',
    dbId: 'Wide-Grip_Lat_Pulldown', muscles: ['lats', 'biceps'], motion: 'pull', youtube: yt('lat pulldown'),
  },
  {
    id: 'pec-deck', name: 'Pec Deck Fly', target: 'Göğüs (İzolasyon)', sets: 3, reps: '12',
    start: '65-70 kg', startKg: 65, rest: 60, restLabel: '60 sn',
    note: 'Kolları birleştirirken göğüs içini 1 saniye sıkıştır, geriye açarken omuz kapsülünü zorlama.',
    dbId: 'Butterfly', muscles: ['chest'], motion: 'fly', youtube: yt('pec deck fly'),
  },
  {
    id: 'cable-row', name: 'Cable Seated Row', target: 'Orta Sırt (Yatay Çekiş)', sets: 3, reps: '10-12',
    start: '60-65 kg', startKg: 60, rest: 75, restLabel: '60-90 sn',
    note: 'Belden sallanma; ağırlığı karnına çekerken kürek kemiklerini birbirine değdirmeye odaklan.',
    dbId: 'Seated_Cable_Rows', muscles: ['midback', 'lats', 'biceps'], motion: 'pull', youtube: yt('seated cable row'),
  },
  {
    id: 'lateral-raise', name: 'Dumbbell Lateral Raise', target: 'Yan Omuz', sets: 3, reps: '12-15',
    start: '5-7.5 kg', startKg: 5, rest: 60, restLabel: '60 sn',
    note: 'Dirsekleri hafif kırık tut, omuz hizasına kadar yana aç. Omuzları kulağa çekme, kontrollü indir.',
    dbId: 'Side_Lateral_Raise', muscles: ['delts'], motion: 'raise', youtube: yt('dumbbell lateral raise'),
  },
  {
    id: 'upright-row', name: 'Dumbbell Upright Row', target: 'Yan Omuz & Trapez', sets: 3, reps: '10-12',
    start: '7.5-10 kg', startKg: 7.5, rest: 60, restLabel: '60 sn',
    note: 'Dambılları gövdeye yakın yukarı çek, dirsekler bileklerden önde ve yukarıda olsun. Dirsekleri omuz hizasında durdur, daha yukarı çıkma. Kontrollü indir.',
    dbId: 'Standing_Dumbbell_Upright_Row', muscles: ['delts'], motion: 'raise', youtube: yt('dumbbell upright row'),
  },
  {
    id: 'pushdown', name: 'Cable Triceps Pushdown', target: 'Arka Kol (Triceps)', sets: 3, reps: '12',
    start: '40-45 kg', startKg: 40, rest: 60, restLabel: '60 sn',
    note: 'Dirsekleri gövde yanına sabitle, sadece ön kol hareket etsin, en altta triceps\'i tam kilitle.',
    dbId: 'Triceps_Pushdown', muscles: ['triceps'], motion: 'press', youtube: yt('cable triceps pushdown'),
  },
  {
    id: 'biceps-curl', name: 'Dumbbell Alternate Biceps Curl', target: 'Ön Kol (Biceps)', sets: 3, reps: '10-12',
    start: '10-12.5 kg', startKg: 10, rest: 60, restLabel: '60 sn',
    note: 'Gövdeyi savurma, kaldırırken avuç içini dışa çevir (supinasyon), kontrollü indir.',
    dbId: 'Dumbbell_Alternate_Bicep_Curl', muscles: ['biceps'], motion: 'curl', youtube: yt('alternate dumbbell biceps curl'),
  },
  {
    id: 'hanging-leg-raise', name: 'Hanging Straight Leg Raise (Arm Slingers)', target: 'Alt Karın & Core', sets: 3, reps: '10-12',
    start: 'Vücut ağırlığı', startKg: null, rest: 60, restLabel: '60 sn',
    note: 'Sallanmadan bacakları düz şekilde kaldırırken leğen kemiğini hafifçe yukarı kıvır.',
    dbId: 'Hanging_Leg_Raise', muscles: ['lowerabs', 'abs'], motion: 'legraise', youtube: yt('hanging straight leg raise ab straps'),
  },
]

export const CARDIO = [
  { id: 'treadmill', name: 'Yürüyüş Bandı (Incline Walk)', detail: '5.0 km/s hız · %8 eğim', tip: 'Banttan tutunmadan, dik postürle.', dbId: 'Walking_Treadmill', minutes: 10 },
  { id: 'recumbent', name: 'Yatay Bisiklet (Recumbent)', detail: 'Orta direnç · 70-80 RPM', tip: 'Sabit pedal devrini koru.', dbId: 'Recumbent_Bike', minutes: 10 },
  { id: 'elliptical', name: 'Eliptik Bisiklet', detail: 'Orta tempo · Zone 2', tip: 'Yanındakiyle konuşabileceğin nabızda ritmik bitiriş.', dbId: 'Elliptical_Trainer', minutes: 10 },
]

export const IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'

export interface Meal {
  name: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  sugar: number
}

export const SCHOOL_STRATEGIES: { id: string; title: string; badge: string; menus: (Meal & { desc: string })[]; rule?: string }[] = [
  {
    id: 'home', title: 'Evden Götürme', badge: 'En güvenli',
    menus: [
      { desc: '200g ızgara tavuk göğsü + 150g pirinç/bulgur veya zeytinyağlı yeşil salata', name: 'Okul · Evden A (Tavuk + Bulgur)', kcal: 520, protein: 48, carbs: 50, fat: 12, sugar: 0 },
      { desc: '2 dilim tam buğday ekmeği + 150g fırın hindi füme/tavuk + 50g süzme peynir + yeşillik', name: 'Okul · Evden B (Hindi Sandviç)', kcal: 480, protein: 42, carbs: 40, fat: 15, sugar: 2 },
    ],
  },
  {
    id: 'market', title: 'Market Kurtarıcısı', badge: '2 dakikada hazır',
    menus: [
      { desc: '160g süzülmüş ton balığı + Akdeniz yeşilliği + 2-3 pirinç patlağı', name: 'Okul · Market A (Ton Balığı)', kcal: 380, protein: 36, carbs: 30, fat: 12, sugar: 0 },
      { desc: '500 ml sade kefir / yüksek proteinli süt + 150g süzme/lor peyniri + 1 yeşil elma', name: 'Okul · Market B (Kefir + Lor)', kcal: 450, protein: 38, carbs: 45, fat: 12, sugar: 0 },
    ],
  },
  {
    id: 'out', title: 'Dışarıda Izgara', badge: 'Restoran',
    menus: [
      { desc: '1 porsiyon ızgara tavuk şiş veya ızgara köfte + bulgur pilavı + salata', name: 'Okul · Dışarıda (Izgara + Bulgur)', kcal: 550, protein: 45, carbs: 50, fat: 18, sugar: 0 },
    ],
    rule: 'Ekmeksiz/lavaşsız, mayonez-ketçap sossuz, patates kızartması yerine bulgur/salata, salata sosu ayrı!',
  },
]

// Hızlı ekleme için tipik porsiyonlar (yaklaşık değerler)
export const QUICK_FOODS: Meal[] = [
  { name: 'Yulaf (60g) + süt', kcal: 330, protein: 15, carbs: 48, fat: 8, sugar: 0 },
  { name: '3 yumurta (haşlanmış)', kcal: 230, protein: 19, carbs: 1, fat: 16, sugar: 0 },
  { name: 'Tavuk göğsü (200g)', kcal: 330, protein: 62, carbs: 0, fat: 7, sugar: 0 },
  { name: 'Basmati pirinç (150g pişmiş)', kcal: 195, protein: 4, carbs: 42, fat: 1, sugar: 0 },
  { name: 'Bulgur pilavı (150g)', kcal: 200, protein: 6, carbs: 38, fat: 3, sugar: 0 },
  { name: 'Süzme yoğurt (200g)', kcal: 150, protein: 20, carbs: 8, fat: 4, sugar: 0 },
  { name: 'Whey protein (1 ölçek)', kcal: 120, protein: 24, carbs: 3, fat: 1.5, sugar: 0 },
  { name: 'Kırmızı et / köfte (150g)', kcal: 340, protein: 38, carbs: 2, fat: 20, sugar: 0 },
  { name: 'Haşlanmış patates (200g)', kcal: 170, protein: 4, carbs: 38, fat: 0, sugar: 0 },
  { name: 'Çiğ badem/ceviz (30g)', kcal: 180, protein: 6, carbs: 5, fat: 15, sugar: 0 },
  { name: 'Muz / yeşil elma', kcal: 100, protein: 1, carbs: 25, fat: 0, sugar: 0 },
  { name: 'Zeytinyağı (1 yk)', kcal: 120, protein: 0, carbs: 0, fat: 14, sugar: 0 },
]

// Aylık yol haritası: başlangıç–hedef farkının spec'teki oranlarla dağıtımı
// (faz payları: 3 / 2.5 / 2.25 / 2.25 / 2.5 → toplam 12.5)
const PHASES = [
  { share: 3 / 12.5, title: '1. Ay — Adaptasyon & Ödem Atımı', desc: 'Glikojen dengelenmesi ve ödemin atılması, belde ilk incelme.' },
  { share: 2.5 / 12.5, title: '2. Ay — Güç Korunur', desc: 'İdman ağırlıkları düşmez/artar, kaslar sertleşir.' },
  { share: 2.25 / 12.5, title: '3. Ay — Hatlar Keskinleşir', desc: 'Yüz hatları keskinleşir, kıyafetler bollaşır.' },
  { share: 2.25 / 12.5, title: '4. Ay — İnatçı Yağlar', desc: 'Karın bölgesindeki inatçı yağlar çekilir, omuz-göğüs üçgenleşir.' },
  { share: 2.5 / 12.5, title: '5-6. Ay — Atletik Form', desc: '%14-16 yağ oranı, belirgin kas kütlesi ve atletik form.' },
]

export function roadmap(start: number, target: number) {
  const total = start - target
  let w = start
  return PHASES.map((p, i) => {
    const from = w
    w = i === PHASES.length - 1 ? target : w - total * p.share
    return { ...p, from: round1(from), to: round1(w), endWeek: i < 4 ? (i + 1) * 4.33 : 24 }
  })
}

/** Haftalık projeksiyon: 24 haftada hedefe, faz oranlarına göre doğrusal parçalı */
export function projectionAt(start: number, target: number, week: number) {
  const rm = roadmap(start, target)
  let prevWeek = 0
  for (const p of rm) {
    if (week <= p.endWeek) {
      const t = (week - prevWeek) / (p.endWeek - prevWeek)
      return round1(p.from + (p.to - p.from) * t)
    }
    prevWeek = p.endWeek
  }
  return target
}

export const round1 = (n: number) => Math.round(n * 10) / 10

// Programdan çıkarılan hareketler — geçmiş günlerdeki kayıtlar okunabilsin diye
export const LEGACY_EXERCISES: Record<string, string> = {
  'seated-leg-curl': 'Seated Leg Curl',
  'decline-crunch': 'Decline Weighted Crunch',
}

// Evde her gün yapılan karın + bel + bacak rutini (mat üstünde, ekipmansız), set × tekrar.
export interface AbsMove {
  id: string
  name: string
  target: string
  benefit: string
  reps: number
  unit: 'tekrar' | 'sn'
  side?: 'toplam' | 'her taraf'
  note: string
  /** free-exercise-db klasörü ya da "local:<klasör>" (public/moves altındaki çizim) */
  dbId: string
  muscles: Muscle[]
  motion: Motion
}

export const ABS_SET_REST = 45

const m = (id: string, name: string, target: string, benefit: string, dbId: string, muscles: Muscle[], motion: Motion, note: string,
  reps = 12, unit: AbsMove['unit'] = 'tekrar', side?: AbsMove['side']): AbsMove =>
  ({ id, name, target, benefit, dbId, muscles, motion, note, reps, unit, side })

/** Rutin, yapılış sırasıyla: bacaklar havada olan hareketler başta (bacaklar daha az yorgunken, kramp riski düşük), sonra mekikler, yan karın, ayakta hareketler, en sonda bel */
export const ABS_ROUTINE: AbsMove[] = [
  m('lying-leg-raise', 'Yatarak Bacak Kaldırma', 'Alt karın',
    'Alt karın ve kalça önü kaslarını güçlendirir; spor salonundaki bacak kaldırmaya destek olur.',
    'Flat_Bench_Lying_Leg_Raise', ['lowerabs'], 'legraise',
    'Bel yere bastırılmış, bacaklar düz. Bacakları dik konuma kaldır, yere değdirmeden yavaşça indir. Bel kalkarsa dizleri bük.', 10),
  m('scissor', 'Çapraz Makas', 'Alt karın',
    'Alt karnın dayanıklılığını artırır; karnı içeriden toplar.',
    'Scissor_Kick', ['lowerabs'], 'legraise',
    'Bel yerde, bacaklar havada düz. Bacakları yana açıp kapatarak üst üste çaprazla. Her çapraz 1 sayılır.', 20, 'tekrar', 'toplam'),
  m('toe-touch', 'Ayağa Uzanma', 'Üst karın',
    'Üst karnı hedefler; baklavaların üst sırasını belirginleştirir.',
    'Toe_Touchers', ['abs'], 'crunch',
    'Bacaklar dik havada (dizler hafif bükülü olabilir). Elleri ayak uçlarına uzatırken kürek kemiklerini yerden kaldır, yavaş in.'),
  m('reverse-crunch', 'Ters Mekik', 'Alt karın',
    'Alt karnı çalıştırır; göbek altındaki bölgeyi sıkılaştırır.',
    'Reverse_Crunch', ['lowerabs'], 'legraise',
    'Dizler 90°, eller yanda yerde. Kalçayı yerden hafifçe kaldırıp dizleri göğse kıvır, savurmadan in.'),
  m('situp', 'Tam Mekik (Sit-Up)', 'Üst karın',
    'Karın kaslarının tamamını çalıştırır; kasları kalınlaştırıp güçlendirir.',
    'Sit-Up', ['abs'], 'crunch',
    'Dizler bükülü, ayaklar yerde. Gövdeyi dizlere kadar kaldır, omur omur yavaş in. Ellerinle başını çekme.'),
  m('dead-bug', 'Ölü Böcek', 'Derin karın',
    'Karnın en derindeki korse kasını çalıştırır; beli koruyarak karnı içe toplar.',
    'Dead_Bug', ['core', 'abs'], 'hold',
    'Sırtüstü, kollar tavana, dizler 90°. Karşı kol ve bacağı yavaşça uzat, bel yerden kalkmadan geri getir, taraf değiştir.', 10, 'tekrar', 'her taraf'),
  m('side-plank', 'Yan Plank', 'Yan karın (bel)',
    'Yan karın ve bel kenarlarını güçlendirir; gövdeyi dengede tutup duruşu düzeltir.',
    'Side_Bridge', ['core'], 'hold',
    'Dirsek omzun altında, vücut düz bir çizgi. Kalçayı düşürme. Zor gelirse dizler yerde yap.', 20, 'sn', 'her taraf'),
  m('standing-oblique', 'Ayakta Dirsek-Diz', 'Yan karın (bel)',
    'Yan karın kaslarını çalıştırır; bel kenarlarını sıkılaştırıp beli inceltir.',
    'local:standing-oblique', ['abs', 'core'], 'crunch',
    'Ayakta, eller başın yanında. Dizi yandan yukarı kaldırırken aynı taraftaki dirseği dizine indir; yan karnı sık, nefes ver. Bir tarafı bitir, sonra diğer taraf.', 12, 'tekrar', 'her taraf'),
  m('squat', 'Squat', 'Ön bacak & kalça',
    'Bacak ve kalçayı güçlendirir; büyük kaslar çalıştığı için evdeki en çok kalori yakan hareket.',
    'Bodyweight_Squat', ['quads', 'glutes'], 'press',
    'Ayaklar omuz genişliğinde, kollar önde. Kalçayı geriye iterek uyluk yere paralel olana kadar in; dizler ayak uçlarıyla aynı yönde, topuklar yerde.', 15),
  m('superman', 'Superman', 'Bel (alt sırt)',
    'Bel ve sırt kaslarını güçlendirir; dik duruşu düzeltir, her gün karın çalışırken dengeyi sağlar.',
    'Superman', ['midback'], 'hold',
    'Yüzüstü, kollar önde uzanmış. Kolları, göğsü ve bacakları birlikte yerden birkaç cm kaldır, 2 sn tut, yavaşça indir. Boyun düz, yere bak.'),
  m('bridge', 'Köprü', 'Kalça & bel',
    'Kalça ve beli güçlendirir; bel ağrısını önler, kalçayı sıkılaştırır.',
    'Butt_Lift_Bridge', ['glutes', 'midback'], 'press',
    'Sırtüstü, dizler bükülü, ayaklar kalçaya yakın. Kalçayı sıkarak omuzdan dize düz çizgi olana kadar kaldır, tepede 2 sn tut, yavaş indir.', 15),
]

/** Karın rutini 3 spor gününe bölünür; her gün bir alt karın, bir mekik, bir yan karın ve bir bel/bacak hareketi */
export const ABS_DAYS = [
  { id: 'A', name: '1. Gün', ids: ['lying-leg-raise', 'situp', 'side-plank', 'superman'] },
  { id: 'B', name: '2. Gün', ids: ['scissor', 'reverse-crunch', 'standing-oblique', 'bridge'] },
  { id: 'C', name: '3. Gün', ids: ['toe-touch', 'dead-bug', 'squat'] },
] as const
export type AbsDayId = (typeof ABS_DAYS)[number]['id']
export const absDayMoves = (id: AbsDayId) => ABS_ROUTINE.filter((x) => (ABS_DAYS.find((d) => d.id === id)!.ids as readonly string[]).includes(x.id))

/** Hedef birimi: "12 tekrar", "20 sn · her taraf" */
export const repLabel = (mv: AbsMove, n: number | string) => `${n} ${mv.unit}${mv.side ? ` · ${mv.side}` : ''}`
