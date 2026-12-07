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

// Evde her gün yapılan karın + bel + bacak rutini (mat üstünde, ekipmansız).
// Set × tekrar düzeninde; kullanıcı katalogdan kendi hareketlerini seçer.
export type AbsGroup = 'Üst karın' | 'Alt karın' | 'Yan karın' | 'Core' | 'Bel' | 'Bacak'

export interface AbsMove {
  id: string
  name: string
  group: AbsGroup
  target: string
  reps: number
  unit: 'tekrar' | 'sn'
  side?: 'toplam' | 'her taraf'
  note: string
  dbId: string
  muscles: Muscle[]
  motion: Motion
}

export const ABS_SET_REST = 45
export const ABS_GROUPS: AbsGroup[] = ['Üst karın', 'Alt karın', 'Yan karın', 'Core', 'Bel', 'Bacak']

const m = (id: string, name: string, group: AbsGroup, target: string, dbId: string, muscles: Muscle[], motion: Motion, note: string,
  reps = 12, unit: AbsMove['unit'] = 'tekrar', side?: AbsMove['side']): AbsMove =>
  ({ id, name, group, target, dbId, muscles, motion, note, reps, unit, side })

export const ABS_CATALOG: AbsMove[] = [
  // Üst karın
  m('crunch', 'Crunch', 'Üst karın', 'Üst karın', 'Crunches', ['abs'], 'crunch',
    'Bel yere yapışık, çene ile göğüs arasında yumruk kadar boşluk. Kürek kemiklerini kaldır, tepede 1 sn sık, yavaş in.'),
  m('situp', 'Tam Mekik (Sit-Up)', 'Üst karın', 'Üst karın', 'Sit-Up', ['abs'], 'crunch',
    'Dizler bükülü, ayaklar yerde. Gövdeyi dizlere kadar kaldır, omur omur yavaş in. Ellerinle başını çekme.'),
  m('toe-touch', 'Ayağa Uzanma', 'Üst karın', 'Üst karın', 'Toe_Touchers', ['abs'], 'crunch',
    'Bacaklar dik havada (dizler hafif bükülü olabilir). Elleri ayak uçlarına uzatırken kürek kemiklerini yerden kaldır, yavaş in.'),
  m('v-up', 'V-Up (Çakı)', 'Üst karın', 'Tüm karın', 'Jackknife_Sit-Up', ['abs', 'lowerabs'], 'legraise',
    'Sırtüstü, kollar başın üstünde. Kolları ve düz bacakları aynı anda kaldırıp ortada buluştur, kontrollü in. Zor gelirse dizleri bük.', 10),
  // Alt karın
  m('reverse-crunch', 'Ters Mekik', 'Alt karın', 'Alt karın', 'Reverse_Crunch', ['lowerabs'], 'legraise',
    'Dizler 90°, eller yanda yerde. Kalçayı yerden hafifçe kaldırıp dizleri göğse kıvır, savurmadan in.'),
  m('seated-tuck', 'Oturarak Diz Çekme', 'Alt karın', 'Alt karın', 'Seated_Leg_Tucks', ['lowerabs', 'abs'], 'legraise',
    'Eller arkada yerde, gövde hafif geride. Dizleri göğse çek, sonra bacakları yere değdirmeden uzat.'),
  m('leg-pull-in', 'Yatarak Diz Çekme', 'Alt karın', 'Alt karın', 'Leg_Pull-In', ['lowerabs'], 'legraise',
    'Sırtüstü, eller kalçanın yanında. Dizleri göğse çek, sonra bacakları yere değdirmeden uzat.'),
  m('lying-leg-raise', 'Yatarak Bacak Kaldırma', 'Alt karın', 'Alt karın', 'Flat_Bench_Lying_Leg_Raise', ['lowerabs'], 'legraise',
    'Bel yere bastırılmış, bacaklar düz. Bacakları dik konuma kaldır, yere değdirmeden yavaşça indir. Bel kalkarsa dizleri bük.', 10),
  m('flutter', 'Makas', 'Alt karın', 'Alt karın', 'Flutter_Kicks', ['lowerabs'], 'legraise',
    'Eller kalçanın altında, bel yere bastırılmış. Bacaklar yerden 15-20 cm yukarıda, küçük hareketlerle aşağı-yukarı değiştir. Her vuruş 1 sayılır.', 20, 'tekrar', 'toplam'),
  m('scissor', 'Çapraz Makas', 'Alt karın', 'Alt karın', 'Scissor_Kick', ['lowerabs'], 'legraise',
    'Bel yerde, bacaklar havada düz. Bacakları yana açıp kapatarak üst üste çaprazla. Her çapraz 1 sayılır.', 20, 'tekrar', 'toplam'),
  m('hip-raise', 'Dizler Bükülü Kalça Kaldırma', 'Alt karın', 'Alt karın', 'Bent-Knee_Hip_Raise', ['lowerabs'], 'legraise',
    'Dizler bükülü havada. Alt karnı sıkarak kalçayı yerden birkaç cm kaldır, yavaşça indir.'),
  // Yan karın
  m('bicycle', 'Bisiklet Mekik', 'Yan karın', 'Yan karın (bel)', 'Air_Bike', ['abs', 'core'], 'crunch',
    'Dirseği karşı dizine döndür, diğer bacağı uzat. Hızlı değil, her tarafta omzu iyice çevirerek. Sağ + sol = 2 tekrar.', 20, 'tekrar', 'toplam'),
  m('heel-touch', 'Topuk Dokunma', 'Yan karın', 'Yan karın (bel)', 'Alternate_Heel_Touchers', ['abs', 'core'], 'crunch',
    'Dizler bükülü, ayaklar yerde, omuzlar hafif havada. Yana eğilerek aynı taraftaki topuğa dokun. Sağ + sol = 2 tekrar.', 20, 'tekrar', 'toplam'),
  m('cross-crunch', 'Çapraz Crunch', 'Yan karın', 'Yan karın (bel)', 'Cross-Body_Crunch', ['abs', 'core'], 'crunch',
    'Eller başın yanında, dizler bükülü. Sağ dirseği sol dizine çaprazlayarak kalk, sonra diğer taraf.', 10, 'tekrar', 'her taraf'),
  m('oblique-crunch', 'Yan Crunch', 'Yan karın', 'Yan karın (bel)', 'Oblique_Crunches_-_On_The_Floor', ['abs', 'core'], 'crunch',
    'Dizleri bir yana yatır, omuzlar yerde düz. Bu pozisyonda crunch yap; sonra dizleri öbür yana yatır.', 10, 'tekrar', 'her taraf'),
  m('russian-twist', 'Rus Dönüşü', 'Yan karın', 'Yan karın (bel)', 'Russian_Twist', ['abs', 'core'], 'crunch',
    'Otur, gövdeyi hafif geriye yasla. Ellerle birlikte gövdeyi yavaşça sağa-sola çevir; kalça sabit. Sağ + sol = 2 tekrar.', 20, 'tekrar', 'toplam'),
  m('side-plank', 'Yan Plank', 'Yan karın', 'Yan karın (bel)', 'Side_Bridge', ['core'], 'hold',
    'Dirsek omzun altında, vücut düz bir çizgi. Kalçayı düşürme.', 20, 'sn', 'her taraf'),
  // Daha kolay ve hissedilmesi kolay yan karın seçenekleri
  m('side-bend', 'Ayakta Yana Eğilme', 'Yan karın', 'Yan karın (bel) · en kolay hissedilen', 'Dumbbell_Side_Bend', ['abs', 'core'], 'raise',
    'Ayakta, bir elinde ağırlık (dolu su şişesi, kitaplı çanta ya da dambıl). Sadece yana eğil, sonra karşı taraftaki yan karnını sıkarak doğrul. Öne-arkaya eğilme. Bir tarafı bitir, sonra elleri değiştir.', 12, 'tekrar', 'her taraf'),
  m('standing-oblique', 'Ayakta Dirsek-Diz', 'Yan karın', 'Yan karın (bel) · kolay', 'Standing_Oblique_Crunch', ['abs', 'core'], 'crunch',
    'Ayakta, eller başın yanında. Dizi yandan yukarı kaldırırken aynı taraftaki dirseği dizine indir; yan karnı sık, nefes ver. Bir tarafı bitir, sonra diğer taraf.', 12, 'tekrar', 'her taraf'),
  m('side-jackknife', 'Yan Yatış Kıvrılma', 'Yan karın', 'Yan karın (bel)', 'Side_Jackknife', ['abs', 'core'], 'crunch',
    'Yan yat, alttaki kol yerde destek. Üstteki eli başının arkasına koy; gövdeyi ve bacakları aynı anda birkaç cm kaldırıp dirseği kalçaya yaklaştır, yavaş in.', 10, 'tekrar', 'her taraf'),
  m('knee-side-plank', 'Dizler Yerde Yan Plank', 'Yan karın', 'Yan karın (bel) · kolay', 'Side_Bridge', ['core'], 'hold',
    'Yan plankın kolay hali: dizler bükülü ve yerde, dirsek omzun altında. Kalçayı yerden kaldırıp omuz-kalça-diz düz çizgide tut.', 20, 'sn', 'her taraf'),
  m('side-plank-dip', 'Yan Plank Kalça İndirme', 'Yan karın', 'Yan karın (bel)', 'Side_Bridge', ['core'], 'press',
    'Yan plank pozisyonunda kalçayı yavaşça yere yaklaştır, sonra yan karnını sıkarak yukarı kaldır. Zor gelirse dizler yerde yap.', 10, 'tekrar', 'her taraf'),
  // Core
  m('dead-bug', 'Ölü Böcek', 'Core', 'Derin karın, bel dostu', 'Dead_Bug', ['core', 'abs'], 'hold',
    'Sırtüstü, kollar tavana, dizler 90°. Karşı kol ve bacağı yavaşça uzat, bel yerden kalkmadan geri getir, taraf değiştir.', 10, 'tekrar', 'her taraf'),
  m('plank', 'Plank', 'Core', 'Tüm core', 'Plank', ['core', 'abs'], 'hold',
    'Dirsekler omuz altında, vücut başından topuğa düz. Karın ve kalçayı sık, beli çukurlaştırma.', 30, 'sn'),
  m('plank-knee', 'Plank Diz Çekme (yavaş)', 'Core', 'Tüm core', 'Mountain_Climbers', ['core', 'abs'], 'hold',
    'Plank pozisyonu, kalça omuz hizasında. Dizleri sırayla göğse yavaşça çek; zıplama yok.', 16, 'tekrar', 'toplam'),
  m('vacuum', 'Karın Vakumu', 'Core', 'İç korse (bel çevresi)', 'Stomach_Vacuum', ['core'], 'hold',
    'Diz üstü, eller dizlerde. Nefesi tamamen ver, göbeği içe ve yukarı çek, süre boyunca tut. Her set 1 tutuş.', 15, 'sn'),
  // Bel (sırt tarafı) — her gün karın çalışırken dengeyi ve duruşu sağlar
  m('superman', 'Superman', 'Bel', 'Bel (alt sırt)', 'Superman', ['midback'], 'hold',
    'Yüzüstü, kollar önde uzanmış. Kolları, göğsü ve bacakları birlikte yerden birkaç cm kaldır, 2 sn tut, yavaşça indir. Boyun düz, yere bak.'),
  m('bridge', 'Köprü', 'Bel', 'Kalça & bel', 'Butt_Lift_Bridge', ['glutes', 'midback'], 'press',
    'Sırtüstü, dizler bükülü, ayaklar kalçaya yakın. Kalçayı sıkarak omuzdan dize düz çizgi olana kadar kaldır, tepede 2 sn tut, yavaş indir.', 15),
  m('single-bridge', 'Tek Bacak Köprü', 'Bel', 'Kalça & bel', 'Single_Leg_Glute_Bridge', ['glutes', 'midback'], 'press',
    'Köprü pozisyonunda bir bacağı düz uzat. Diğer bacağın topuğuyla yere basarak kalçayı kaldır, yavaş indir.', 10, 'tekrar', 'her taraf'),
  m('back-extension', 'Yerde Sırt Kaldırma', 'Bel', 'Bel (alt sırt)', 'Hyperextensions_With_No_Hyperextension_Bench', ['midback'], 'hold',
    'Yüzüstü, eller şakaklarda. Göğsü yerden birkaç cm kaldır, 1-2 sn tut, yavaşça in. Bacaklar yerde kalsın, boyun düz.'),
  m('bird-dog', 'Kuş-Köpek', 'Bel', 'Bel & denge', 'Bird_Dog', ['midback', 'core'], 'hold',
    'Dört ayak üstünde, sırt düz. Sağ kolu ve sol bacağı aynı anda düz uzat, 2 sn tut, geri getir; sonra diğer taraf. Bel çukurlaşmasın.', 10, 'tekrar', 'her taraf'),
  m('kickback', 'Dört Ayak Geri Tekme', 'Bel', 'Kalça & bel', 'Glute_Kickback', ['glutes'], 'press',
    'Dört ayak üstünde, dizi bükülü bacağı tavana doğru kaldır, kalçayı sık, yavaş indir. Bel düz kalsın.', 12, 'tekrar', 'her taraf'),
  m('cat-camel', 'Kedi-Deve', 'Bel', 'Bel esnekliği (ısınma)', 'Cat_Stretch', ['midback'], 'hold',
    'Dört ayak üstünde. Nefes verirken sırtı yukarı kamburlaştır, nefes alırken göğsü öne verip beli hafifçe çukurlaştır. Yavaş ve rahat.', 10),
  // Bacak
  m('squat', 'Squat', 'Bacak', 'Ön bacak & kalça', 'Bodyweight_Squat', ['quads', 'glutes'], 'press',
    'Ayaklar omuz genişliğinde, kollar önde. Kalçayı geriye iterek uyluk yere paralel olana kadar in; dizler ayak uçlarıyla aynı yönde, topuklar yerde.', 15),
]

export const absMove = (id: string) => ABS_CATALOG.find((x) => x.id === id)

/** Hedef birimi: "12 tekrar", "20 sn · her taraf" */
export const repLabel = (mv: AbsMove, n: number) => `${n} ${mv.unit}${mv.side ? ` · ${mv.side}` : ''}`

/** Her gün yapılan rutin (kullanıcının katalogdan seçtiği 10 hareket) */
export const DEFAULT_ABS = ['squat', 'situp', 'toe-touch', 'reverse-crunch', 'lying-leg-raise', 'scissor', 'side-plank', 'dead-bug', 'superman', 'bridge']
/** Rutin sürümü: artırılınca cihazlardaki kayıtlı seçim bir kez DEFAULT_ABS ile değiştirilir */
export const ABS_PLAN_VERSION = 1

/** Seçili hareketleri rutin sırasına koyar: kedi-deve ısınma, squat başta, bel hareketleri ve vakum sonda, gerisi katalog sırasında */
export function routineMoves(ids: string[]) {
  const rank = (x: AbsMove) =>
    x.id === 'cat-camel' ? -2 : x.id === 'squat' ? -1 : x.id === 'vacuum' ? 999 : x.group === 'Bel' ? 900 + ABS_CATALOG.indexOf(x) : ABS_CATALOG.indexOf(x)
  return ABS_CATALOG.filter((x) => ids.includes(x.id)).sort((a, b) => rank(a) - rank(b))
}
