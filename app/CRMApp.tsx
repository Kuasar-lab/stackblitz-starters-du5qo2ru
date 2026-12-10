'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

const ADMIN_USER_ID = 'b19ac15c-41b3-4e40-8340-302a69464134';
const ADMIN_EMAIL = 'zmosmanbey@gmail.com';

// SKY Sigorta amblemi (başlıkta kullanılan şeffaf PNG).
const SKY_BIRD_LOGO =
  'data:image/png;base64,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';
const BRANCHES = [
  'Trafik',
  'Kasko',
  'İMM',
  'Yol Yardım / Asistans',
  'Motorlu Araç Hukuksal Koruma',
  'Hukuksal Koruma',
  'Mesleki Sorumluluk',
  'DASK',
  'Konut',
  'İşyeri',
  'TSS',
  'ÖSS',
  'Hayat',
  'Ferdi Kaza',
  'Seyahat Sağlık',
  'TARSİM',
  'Diğer',
];

// SKY Teklif Merkezi'nde sunulan ürün branşları. Trafiğim Tamam,
// poliçe yönetimindeki genel branş listesini değiştirmeden burada yer alır.
const QUOTE_BRANCHES = [
  ...BRANCHES.slice(0, 2),
  'Trafiğim Tamam Sigortası',
  ...BRANCHES.slice(2),
];

// Excel/legacy imports may contain branch labels that do not exactly match
// the current select options (e.g. OTO-KAZA). Normalize them before editing.
function normalizePolicyBranch(value: unknown, policyType?: unknown): string {
  const raw = String(value || '').trim();
  const candidate = raw || String(policyType || '').trim();
  if (!candidate) return '';
  const normalized = candidate
    .toLocaleUpperCase('tr-TR')
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'I')
    .replace(/[_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const aliases: Record<string, string> = {
    'OTO-KAZA': 'Trafik',
    'OTO KAZA': 'Trafik',
    TRAFIK: 'Trafik',
    'TRAFIK SIGORTASI': 'Trafik',
    'ZORUNLU TRAFIK': 'Trafik',
    'ZORUNLU TRAFIK SIGORTASI': 'Trafik',
    'KASKO SIGORTASI': 'Kasko',
    'IMM SIGORTASI': 'İMM',
    'TAMAMLAYICI SAGLIK': 'TSS',
    'TAMAMLAYICI SAGLIK SIGORTASI': 'TSS',
    'OZEL SAGLIK': 'ÖSS',
    'OZEL SAGLIK SIGORTASI': 'ÖSS',
    'ISYERI SIGORTASI': 'İşyeri',
    'KONUT SIGORTASI': 'Konut',
    'DASK SIGORTASI': 'DASK',
    'SEYAHAT SAGLIK SIGORTASI': 'Seyahat Sağlık',
  };
  if (aliases[normalized]) return aliases[normalized];
  return (
    BRANCHES.find(
      (branch) =>
        branch.toLocaleUpperCase('tr-TR').replace(/İ/g, 'I') === normalized
    ) || candidate
  );
}

const INSURANCE_COMPANIES = [
  'AcnTurk Sigorta',
  'Aksigorta',
  'Allianz',
  'Ana Sigorta',
  'Anadolu Sigorta',
  'Ankara Sigorta',
  'Arex Sigorta',
  'Atlas Mutuel',
  'Aveon Global',
  'Bereket Sigorta',
  'Corpus Sigorta',
  'Doğa Sigorta',
  'Ege Sigorta',
  'Emaa Sigorta',
  'Ethica Sigorta',
  'Eureko Sigorta',
  'Fiba Sigorta',
  'Generali Sigorta',
  'Gri Sigorta',
  'Groupama',
  'Gulf Sigorta',
  'HDI Sigorta',
  'Hepiyi Sigorta',
  'Katılım Sigorta',
  'Koru Sigorta',
  'Magdeburger Sigorta',
  'Mapfre Sigorta',
  'Neova Sigorta',
  'Orient Sigorta',
  'Prive Sigorta',
  'Quick Sigorta',
  'Ray Sigorta',
  'Referans Sigorta',
  'Sompo Sigorta',
  'Şeker Sigorta',
  'Türk Nippon Sigorta',
  'Türkiye Sigorta',
  'Unico Sigorta',
  'Zurich Sigorta',
  'AXA Sigorta',
].sort((a, b) => a.localeCompare(b, 'tr'));

const QUOTE_CROSS_SELL: Record<
  string,
  {
    title: string;
    eyebrow: string;
    body: string;
    benefit: string;
    note: string;
  }
> = {
  traffic_assistance: {
    title: 'Yolda kaldığınızda yalnız değilsiniz',
    eyebrow: 'TRAFİK ASİSTANS DESTEĞİ',
    body: 'Aracınızla yolda kaldığınızda ihtiyaç duyabileceğiniz destek hizmetlerini içeren asistans seçeneklerini değerlendirebiliriz.',
    benefit: 'Yolculuğunuzda beklenmedik durumlara karşı ek destek imkânı.',
    note: 'Hizmetler, limitler ve kullanım koşulları seçilecek asistans paketine göre değişir.',
  },
  casco: {
    title: 'Aracınızı daha geniş kapsamla koruyun',
    eyebrow: 'KASKO GÜVENCESİ',
    body: 'Zorunlu trafik sigortası karşı tarafın zararlarına yönelik teminat sunar. Kendi aracınız için kasko seçeneklerini de karşılaştırabiliriz.',
    benefit:
      'Kendi aracınız için ayrıca güvence seçeneklerini değerlendirme fırsatı.',
    note: 'Teminat kapsamı, muafiyetler ve istisnalar poliçe özel şartlarına bağlıdır.',
  },
  imm: {
    title: 'Daha yüksek mali sorumluluk güvencesi',
    eyebrow: 'İHTİYARİ MALİ MESULİYET (İMM)',
    body: 'Olası bir kazada zorunlu trafik limitlerini aşabilecek sorumluluklar için ek mali mesuliyet teminatı seçeneklerini inceleyebilirsiniz.',
    benefit: 'Mevcut trafik limitlerinin üzerinde ek koruma seçeneği.',
    note: 'Limit ve kapsam, seçilecek ürünün özel şartlarına göre belirlenir.',
  },
  glass_no_claim_protection: {
    title: 'Cam hasarında hasarsızlık indiriminizi koruyun',
    eyebrow: 'CAM HASARSIZLIK KORUMA',
    body: 'Poliçede belirtilen şartlar ve anlaşmalı cam servisleri kapsamında gerçekleşen cam hasarlarının hasarsızlık indiriminize etkisini azaltmaya veya korumaya yönelik ek güvence seçeneği.',
    benefit:
      'Cam değişimi veya onarımı sonrasında hasarsızlık indiriminin korunmasına yönelik ek güvence.',
    note: 'Uygulama; cam hasar adedi, servis ağı, cam türü, muafiyet ve hasarsızlık basamağı koşullarına göre sigorta şirketinin poliçe özel şartlarından teyit edilmelidir.',
  },
  mini_repair: {
    title: 'Küçük hasarlarda pratik çözüm',
    eyebrow: 'MİNİ ONARIM',
    body: 'Poliçeye göre belirlenen küçük ölçekli hasarlar için mini onarım hizmetlerini değerlendirebilirsiniz.',
    benefit: 'Belirli küçük hasarlarda servis kolaylığı.',
    note: 'İşlem türleri, adet ve limitler sigorta şirketine göre değişir.',
  },
  replacement: {
    title: 'Aracınız servisteyken hareket özgürlüğünüz sürsün',
    eyebrow: 'İKAME ARAÇ',
    body: 'Kasko kapsamında aracınızın onarımda kaldığı durumlar için ikame araç teminatı seçeneklerini karşılaştırabiliriz.',
    benefit: 'Uygun şartlarda geçici araç desteği.',
    note: 'Gün sayısı, araç sınıfı ve kullanım koşulları poliçeye göre değişir.',
  },
  home_contents: {
    title: 'Evinizin içindeki değerleri de koruyun',
    eyebrow: 'KONUT EŞYA TEMİNATI',
    body: 'Bina güvencesinin yanında evinizdeki mobilya, elektronik ve kişisel eşyalar için de teminat seçeneklerini değerlendirebilirsiniz.',
    benefit: 'Bina dışındaki ev içi değerler için ek güvence.',
    note: 'Eşya kapsamı ve limitleri poliçe şartlarına göre belirlenir.',
  },
  personal_accident: {
    title: 'Aileniz için ek güvence seçenekleri',
    eyebrow: 'FERDİ KAZA',
    body: 'Günlük yaşamda karşılaşılabilecek kazalara karşı kendiniz ve aileniz için ferdi kaza çözümlerini inceleyebilirsiniz.',
    benefit: 'Seçilen teminatlara göre kişisel güvence.',
    note: 'Teminatlar, limitler ve istisnalar ürün özel şartlarına bağlıdır.',
  },
  legal_protection: {
    title: 'Haklarınız için hukuksal destek',
    eyebrow: 'HUKUKSAL KORUMA',
    body: 'Sigorta kapsamına giren uyuşmazlıklarda hukuksal koruma seçeneklerini değerlendirebilirsiniz.',
    benefit: 'Poliçe şartları dâhilinde hukuksal destek.',
    note: 'Kapsam, limitler, bekleme süreleri ve istisnalar ürün özel şartlarına göre değişir.',
  },
  electronic: {
    title: 'Elektronik eşyalarınızı da güvenceye alın',
    eyebrow: 'ELEKTRONİK CİHAZ',
    body: 'Konutunuzdaki belirli elektronik cihazlar için ek koruma seçeneklerini değerlendirebilirsiniz.',
    benefit: 'Seçilen ürün kapsamındaki cihazlar için ek güvence.',
    note: 'Cihaz türleri, yaş sınırları ve limitler poliçeye göre değişir.',
  },
  ray_traffic_supplementary: {
    title: 'Trafiğim Tamam Sigortası',
    eyebrow: 'RAY SİGORTA TRAFİK TAMAMLAYICI SORUMLULUK',
    body: 'Sigortalının kusurlu olduğu kazalarda karşı tarafa ilişkin İMM tazminat yükümlülüğünü ve buna bağlı çekici, ikame araç ve ticari araç kazanç kaybı giderlerini poliçe limit ve şartları dâhilinde karşılayan tamamlayıcı sorumluluk ürünüdür.',
    benefit:
      'Karşı tarafın maddi zararı ile kaza sonrası çekici, ikame araç ve ticari araç kazanç kaybı giderleri için ek güvence.',
    note: 'Bu ürün kendi aracınızın hasarını karşılamaz. Dört teminatın limitleri ve uygulama koşulları Ray Sigorta teklif/poliçe dokümanından teyit edilmelidir.',
  },
  traffic_imm: {
    title: 'Trafik poliçenize ek İMM güvencesi',
    eyebrow: 'İHTİYARİ MALİ MESULİYET',
    body: 'Zorunlu trafik sigortası limitlerini aşan üçüncü şahıs sorumlulukları için ek limit seçeneği.',
    benefit: 'Seçilen limite göre ek mali sorumluluk koruması.',
    note: 'Limit ve kapsam poliçe özel şartlarına tabidir.',
  },
  motor_legal: {
    title: 'Araç kullanımınız için hukuksal koruma',
    eyebrow: 'MOTORLU KARA TAŞITI HUKUKSAL KORUMA',
    body: 'Araç kullanımı ve trafik kazalarıyla bağlantılı hukuki süreçler için ürün şartlarına bağlı koruma.',
    benefit: 'Uygun uyuşmazlıklarda hukuki gider desteği.',
    note: 'Kapsam, limit ve istisnalar ürün özel şartlarına göre belirlenir.',
  },
  driver_accident: {
    title: 'Sürücü ve yolcular için ferdi kaza',
    eyebrow: 'SÜRÜCÜ / YOLCU FERDİ KAZA',
    body: 'Araçta bulunan sürücü ve yolcular için kaza kaynaklı kişisel güvence seçenekleri.',
    benefit: 'Seçilen kişi ve teminat limitlerine göre kişisel güvence.',
    note: 'Kişi sayısı, limitler ve istisnalar poliçede teyit edilir.',
  },
  custom: {
    title: 'Özel ek güvence',
    eyebrow: 'ÖZEL EK GÜVENCE',
    body: 'Müşteri ihtiyacına göre acente tarafından eklenen özel teminat veya hizmet.',
    benefit: 'İhtiyaca göre düzenlenebilir ek güvence.',
    note: 'Teklif öncesinde ilgili şirketten yazılı kapsam ve limit teyidi alınmalıdır.',
  },
};

// Hazır çapraz satış / asistans katalogları. Bu liste öneri amaçlıdır;
// gerçek kapsam ve limitler ilgili şirketin ürün/poliçe özel şartlarından teyit edilir.
const QUOTE_CROSS_SELL_CATALOG: Record<string, string[]> = {
  traffic_assistance: [
    'Çekici hizmeti',
    'Araç kurtarma',
    'Lastik değişimi',
    'Akü takviye',
    'Yakıt bitmesi halinde yakıt ulaştırma',
    'Anahtar kaybı / kapı kilit hizmeti',
    'Konaklama desteği',
    'Yolculuğa devam / ikametgâha dönüş',
    'Yedek parça ulaştırılması',
    'Profesyonel sürücü hizmeti',
    'İkame araç organizasyonu',
  ],
  casco: [
    'Çarpışma ve çarpma',
    'Yanma',
    'Çalınma',
    'Cam kırılması',
    'Mini onarım',
    'İkame araç',
    'Anahtar kaybı / kilit değişimi',
    'Yanlış akaryakıt dolumu',
    'Kemirgen kaynaklı zararlar',
    'Sel ve su baskını',
    'Dolu ve fırtına',
    'Deprem ve doğal afetler',
    'Aksesuar / ses ve görüntü sistemi',
    'Kişisel eşya teminatı',
    'Hukuksal koruma',
    'Ferdi kaza',
  ],
  imm: [
    'İMM – 100.000 TL',
    'İMM – 250.000 TL',
    'İMM – 500.000 TL',
    'İMM – 1.000.000 TL',
    'İMM – 2.500.000 TL',
    'İMM – 5.000.000 TL',
    'Maddi zarar limiti',
    'Bedeni zarar limiti',
    'Manevi tazminat limiti',
    'Kaza başına limit',
    'Poliçe süresince toplam limit',
  ],
  mini_repair: [
    'Boya onarımı',
    'Göçük düzeltme',
    'Plastik tampon onarımı',
    'İç döşeme / kumaş onarımı',
    'Ön cam onarımı',
  ],
  replacement: [
    '7 gün ikame araç',
    '15 gün ikame araç',
    '30 gün ikame araç',
    'Ekonomik sınıf araç',
    'Orta sınıf araç',
    'Üst sınıf araç',
  ],
  home_contents: [
    'Mobilya ve ev eşyası',
    'Elektronik cihazlar',
    'Hırsızlık',
    'Dahili su',
    'Yangın ve duman',
    'Cam kırılması',
    'Enkaz kaldırma masrafları',
  ],
  personal_accident: [
    'Kaza sonucu vefat',
    'Kaza sonucu sürekli sakatlık',
    'Tedavi masrafları',
    'Gündelik hastane tazminatı',
  ],
  legal_protection: [
    'Avukatlık ücretleri',
    'Yargılama giderleri',
    'Hukuki danışmanlık',
  ],
  electronic: [
    'Ani ve beklenmedik arıza',
    'Elektrik kaynaklı hasar',
    'Düşme / kırılma',
    'Sıvı teması',
    'Taşınabilir cihaz teminatı',
  ],
  ray_traffic_supplementary: [
    'İMM – 100.000 TL',
    'İMM – 1.000.000 TL',
    'İMM – 2.500.000 TL',
    'İMM – 5.000.000 TL',
    'Çekici – karşı taraf aracı',
    'İkame araç – karşı taraf aracı',
    'Kazanç kaybı – ticari karşı araç',
    'Yol yardım – sigortalı araç (15 yaş ve altı)',
    'Yol yardım – arıza: yılda 2 kullanım',
    'Yol yardım – kaza: yılda 2 kullanım',
  ],
  traffic_imm: [
    'İMM – 100.000 TL',
    'İMM – 250.000 TL',
    'İMM – 500.000 TL',
    'İMM – 1.000.000 TL',
    'İMM – 2.500.000 TL',
    'İMM – 5.000.000 TL',
    'Maddi zarar limiti',
    'Bedeni zarar limiti',
    'Manevi tazminat limiti',
  ],
  motor_legal: [
    'Hukuki danışmanlık',
    'Avukatlık ücretleri',
    'Yargılama giderleri',
    'İcra takip giderleri',
  ],
  driver_accident: [
    'Sürücü vefat',
    'Sürücü sürekli sakatlık',
    'Yolcu vefat',
    'Yolcu sürekli sakatlık',
    'Tedavi masrafları',
  ],
  custom: [],
};

const SKY_LOGO_DATA_URI =
  'data:image/png;base64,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';

const TRACKING = ['active', 'competitor', 'short_term', 'archived'] as const;
type Tracking = (typeof TRACKING)[number];

type Customer = {
  id: string;
  full_name: string;
  phone: string | null;
  tc_number: string | null;
  email?: string | null;
  birth_date?: string | null;
  occupation?: string | null;
  address?: string | null;
  province?: string | null;
  district?: string | null;
  notes?: string | null;
  customer_status?: string | null;
  interested_branch?: string | null;
  lead_source?: string | null;
};
type Policy = {
  id: string;
  customer_id: string | null;
  branch: string | null;
  policy_number: string | null;
  company: string | null;
  plate: string | null;
  start_date: string | null;
  end_date: string | null;
  issue_date?: string | null;
  premium: number | null;
  payment_status?: 'unknown' | 'unpaid' | 'partial' | 'paid' | null;
  premium_confirmed?: boolean | null;
  tracking_status: Tracking;
  archived_at: string | null;
  tracking_note: string | null;
  policy_type?: string | null;
  parent_policy_id?: string | null;
  pdf_path?: string | null;
  details?: any;
};
type Offer = {
  id: string;
  customer_id: string;
  branch: string | null;
  plate: string | null;
  offer_amount: number | null;
  offer_date: string | null;
  next_follow_up: string | null;
  status: string;
  notes: string | null;
  company?: string | null;
  offer_number?: string | null;
};
type Note = {
  id: string;
  customer_id: string;
  note_type: string;
  content: string;
  follow_up_at: string | null;
  created_at: string;
};
type Payment = {
  id: string;
  policy_id: string;
  amount: number;
  payment_date: string;
  payment_method: string | null;
  notes: string | null;
};
type Reminder = {
  id: string;
  customer_id: string | null;
  policy_id: string | null;
  reminder_type: string;
  title: string;
  reminder_date: string;
  message: string | null;
  is_completed: boolean;
};
type Task = {
  id: string;
  customer_id: string | null;
  title: string;
  description: string | null;
  due_at: string | null;
  priority: string;
  status: string;
};

const input =
  'w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm outline-none focus:border-blue-600';
const btn = 'rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50';
const today = () => new Date().toISOString().slice(0, 10);
const money = (v: number | null | undefined) =>
  v == null
    ? '—'
    : new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
      }).format(v);

// Teklif girişlerinde 10200 -> 10.200 biçiminde göster; veritabanına sayısal değer kaydet.
const formatThousandsInput = (raw: string) => {
  const cleaned = String(raw ?? '').replace(/[^0-9,]/g, '');
  const [integerPart = '', ...decimalParts] = cleaned.split(',');
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decimalParts.length
    ? `${grouped},${decimalParts.join('').slice(0, 2)}`
    : grouped;
};
const parseTurkishAmount = (raw: unknown) => {
  const normalized = String(raw ?? '')
    .replace(/\./g, '')
    .replace(',', '.')
    .trim();
  return normalized === '' ? null : Number(normalized);
};

const splitInstallments = (netAmount: number, count: number): number[] => {
  const safeCount = Math.max(0, Math.min(24, Math.floor(count || 0)));
  if (!safeCount) return [];
  const totalCents = Math.max(0, Math.round((netAmount || 0) * 100));
  const baseCents = Math.floor(totalCents / safeCount);
  const remainder = totalCents - baseCents * safeCount;
  return Array.from(
    { length: safeCount },
    (_, index) => (baseCents + (index < remainder ? 1 : 0)) / 100
  );
};
const dateTR = (v?: string | null) =>
  v ? new Date(`${v.slice(0, 10)}T00:00:00`).toLocaleDateString('tr-TR') : '—';
const daysLeft = (v?: string | null) =>
  v
    ? Math.ceil(
        (new Date(`${v.slice(0, 10)}T00:00:00`).getTime() -
          new Date(`${today()}T00:00:00`).getTime()) /
          86400000
      )
    : null;
function whatsappNumber(phone?: string | null) {
  if (!phone) return null;

  const raw = phone.trim();
  let digits = raw.replace(/\D/g, '');

  // +90 veya 0090 ile başlayan Türkiye numarası
  if (raw.startsWith('+') || digits.startsWith('00')) {
    if (digits.startsWith('00')) {
      digits = digits.slice(2);
    }
    return digits.length >= 10 ? digits : null;
  }

  // 05xx xxx xx xx
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = '90' + digits.slice(1);
  }
  // 5xx xxx xx xx
  else if (digits.length === 10 && digits.startsWith('5')) {
    digits = '90' + digits;
  }
  // 90 5xx xxx xx xx
  else if (digits.length === 12 && digits.startsWith('90')) {
    // Olduğu gibi bırak
  } else {
    return null;
  }

  return digits;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3">
      <div className="my-6 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            className="rounded-lg bg-slate-100 px-3 py-1"
            onClick={onClose}
          >
            Kapat ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

type CRMView =
  | 'home'
  | 'musteriler'
  | 'policeler'
  | 'tahsilat'
  | 'teklifler'
  | 'teklif-merkezi'
  | 'ajanda'
  | 'arsiv'
  | 'evraklar'
  | 'raporlar'
  | 'saglik-network';

function SearchableCustomerSelect({
  customers,
  value,
  onChange,
  className,
}: {
  customers: Customer[];
  value: string;
  onChange: (id: string) => void;
  className: string;
}) {
  const listId = useId();
  const selected = customers.find((customer) => customer.id === value);
  // Telefon aramada kullanılabilir; ancak müşteri adı alanında isimle
  // birleşik gösterilmez. Telefon ayrı poliçe iletişim alanında tutulur.
  const labelFor = (customer: Customer) => customer.full_name;
  const [query, setQuery] = useState(selected ? labelFor(selected) : '');
  useEffect(() => {
    setQuery(selected ? labelFor(selected) : '');
  }, [value, customers]);
  return (
    <>
      <input
        required
        list={listId}
        className={className}
        value={query}
        placeholder="Müşteri adını veya telefonunu yazıp ara..."
        onChange={(event) => {
          const next = event.target.value;
          setQuery(next);
          const match = customers.find(
            (customer) =>
              labelFor(customer).toLocaleLowerCase('tr-TR') ===
                next.trim().toLocaleLowerCase('tr-TR') ||
              customer.full_name.toLocaleLowerCase('tr-TR') ===
                next.trim().toLocaleLowerCase('tr-TR') ||
              String(customer.phone || '').replace(/\s+/g, '') ===
                next.trim().replace(/\s+/g, '')
          );
          if (match) onChange(match.id);
          else onChange('');
        }}
        onBlur={() => {
          const match = customers.find(
            (customer) =>
              labelFor(customer).toLocaleLowerCase('tr-TR') ===
                query.trim().toLocaleLowerCase('tr-TR') ||
              customer.full_name.toLocaleLowerCase('tr-TR') ===
                query.trim().toLocaleLowerCase('tr-TR') ||
              String(customer.phone || '').replace(/\s+/g, '') ===
                query.trim().replace(/\s+/g, '')
          );
          if (match) {
            onChange(match.id);
            setQuery(labelFor(match));
          }
        }}
      />
      <datalist id={listId}>
        {customers.map((customer) => (
          <option key={customer.id} value={labelFor(customer)} />
        ))}
      </datalist>
    </>
  );
}

function HealthNetworkCenter() {
  const [company, setCompany] = useState('Allianz');
  const [product, setProduct] = useState('TSS');
  const [network, setNetwork] = useState('Turkuaz');
  const [province, setProvince] = useState('Konya');
  const [district, setDistrict] = useState('');
  const [institutionType, setInstitutionType] = useState('Hastane');
  const [institutionName, setInstitutionName] = useState('');

  const companySources: Record<
    string,
    { url: string; label: string; mode: string; note: string }
  > = {
    Allianz: {
      url: 'https://www.allianz.com.tr/tr_TR/anlasmali-kurumlar/anlasmali-saglik-kurumlari.html',
      label: 'Allianz resmî sağlık kurumu sorgusunu aç',
      mode: 'Resmî kurum sorgulama ekranı',
      note: 'Ürün ve network seçimini resmî ekranda doğrula. Poliçeye özel ağlar farklı olabilir.',
    },
    'AXA Sigorta': {
      url: 'https://www.axasigorta.com.tr/anlasmali-kurumlar',
      label: 'AXA resmî sağlık kurumu sorgusunu aç',
      mode: 'Ürün, network, il ve ilçe filtreli resmî sorgu',
      note: 'AXA, sorgulamada poliçe türü, ürün tipi, network, kurum tipi, il ve ilçe alanları sunuyor. Poliçeye özel liste için AXAFit veya acente kanalından teyit gerekebilir.',
    },
    'Ray Sigorta': {
      url: 'https://www.raysigorta.com.tr/hizmet-noktalari/en-yakin-saglik-kurulusu',
      label: 'Ray Sigorta resmî sağlık kurumu sorgusunu aç',
      mode: 'Ürün tipi, network tipi, il, ilçe ve kurum tipi filtreli resmî sorgu',
      note: 'Ray sorgusu ürün ve network tipine göre çalışır. Sağlığım Rayında ürününde Gümüş, Altın ve Platin kurum ağı ayrımları bulunur; seçilen poliçeye göre teyit et.',
    },
    'Anadolu Sigorta': {
      url: 'https://www.anadolusigorta.com.tr/',
      label: 'Anadolu Sigorta Sağlık Merkezi’ni aç',
      mode: 'Resmî site / Sağlık Merkezi ve Sigortam Cepte',
      note: 'Anadolu Sigorta, geçerli networkteki kurumların Sağlık Merkezi veya Sağlığım Cepte üzerinden kontrol edilmesini belirtiyor. Ana sitede Sağlık Merkezi adımına geç.',
    },
    Aksigorta: {
      url: 'https://www.aksigorta.com.tr/anlasmali-kurumlar/saglik-kuruluslari',
      label: 'Aksigorta resmî sağlık kurumu sorgusunu aç',
      mode: 'Kurum tipi, ürün, şehir ve ilçe filtreli resmî sorgu',
      note: 'Aksigorta, poliçede geçerli medikal hizmet ağının Online İşlemler’den kontrol edilmesini istiyor. Genel liste poliçeye özel networkü tek başına doğrulamaz.',
    },
    'Sompo Sigorta': {
      url: 'https://www.somposigorta.com.tr/anlasmali-saglik-kuruluslari',
      label: 'Sompo resmî sağlık kurumu sorgusunu aç',
      mode: 'Kurum tipi, kurum türü, il ve ilçe filtreli resmî sorgu',
      note: 'Sompo sorgu ekranında kurum tipi, kurum türü, il ve ilçe seçilir. Elit Özel Sağlık / Acil Sağlık ürünlerinde Standart Network seçeneği ayrıca belirtiliyor.',
    },
  };

  const source = companySources[company] || companySources.Allianz;
  const networkOptions =
    company === 'Allianz' && product === 'TSS'
      ? ['Turkuaz', 'Turuncu', 'Kırmızı']
      : company === 'AXA Sigorta' && product === 'ÖSS'
      ? ['Network 1', 'Network 2', 'Network 3']
      : company === 'AXA Sigorta' && product === 'TSS'
      ? ['Ürün ağı resmî ekranda seçilecek']
      : company === 'Ray Sigorta' && product === 'ÖSS'
      ? ['Gümüş', 'Altın', 'Platin', 'Diğer / poliçeye özel']
      : ['Resmî ekranda / poliçede seçilecek'];

  useEffect(() => {
    setNetwork(networkOptions[0]);
    // Reset the network whenever company or product changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company, product]);

  const summary = `${company} · ${product} · ${
    network || 'Network seçilmedi'
  } · ${province}${district ? ` / ${district}` : ''} · ${institutionType}${
    institutionName ? ` · ${institutionName}` : ''
  }`;
  const openOfficialSearch = () =>
    window.open(source.url, '_blank', 'noopener,noreferrer');

  return (
    <section className="mb-4 space-y-4">
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Sağlık Network Merkezi
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              TSS ve ÖSS için sigorta şirketlerinin resmî anlaşmalı sağlık
              kurumu sorgularına tek noktadan erişim
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            6 şirket bağlantısı
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <Field label="Sigorta şirketi">
            <select
              className={input}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            >
              {[
                'Allianz',
                'AXA Sigorta',
                'Ray Sigorta',
                'Anadolu Sigorta',
                'Aksigorta',
                'Sompo Sigorta',
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Ürün tipi">
            <select
              className={input}
              value={product}
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="TSS">Tamamlayıcı Sağlık (TSS)</option>
              <option value="ÖSS">Özel Sağlık (ÖSS)</option>
            </select>
          </Field>
          <Field label="Network / ürün ağı">
            <select
              className={input}
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
            >
              {networkOptions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field label="İl">
            <input
              className={input}
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Örn. Konya"
            />
          </Field>
          <Field label="İlçe">
            <select
              className={input}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="">Tüm ilçeler</option>
              {[
                'Selçuklu',
                'Meram',
                'Karatay',
                'Ereğli',
                'Akşehir',
                'Beyşehir',
                'Cihanbeyli',
                'Ilgın',
                'Seydişehir',
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Kurum türü">
            <select
              className={input}
              value={institutionType}
              onChange={(e) => setInstitutionType(e.target.value)}
            >
              {[
                'Hastane',
                'Tıp Merkezi',
                'Poliklinik',
                'Laboratuvar',
                'Tüm kurumlar',
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-3">
            <Field label="Kurum adı (isteğe bağlı)">
              <input
                className={input}
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                placeholder="Hastane veya sağlık kuruluşu ara..."
              />
            </Field>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-950">
          <div className="font-bold">{source.mode}</div>
          <p className="mt-1">{source.note}</p>
          <p className="mt-2 text-xs text-blue-800">
            Seçtiğin il, ilçe, kurum türü ve kurum adı CRM'de sorgu özeti olarak
            tutulur; resmî sayfada filtreleri yeniden seçmen gerekebilir.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">Sorgu kriteri: {summary}</div>
          <button
            type="button"
            onClick={openOfficialSearch}
            className={`${btn} inline-flex items-center bg-blue-700 px-4 py-3 text-white hover:bg-blue-800`}
          >
            {source.label} ↗
          </button>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-4 shadow-sm">
        <h3 className="font-bold text-slate-900">
          Sorgulama ve teyit adımları
        </h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600">
          <li>
            CRM'de sigorta şirketini, TSS/ÖSS ürününü ve bilinen networkü seç.
          </li>
          <li>
            Resmî sorgu ekranını açıp il, ilçe, kurum tipi ve kurum adını orada
            da uygula.
          </li>
          <li>
            Hastane adı çıksa bile ilgili branşın, doktorun ve poliçe
            networkünün kapsamda olduğunu doğrula.
          </li>
          <li>
            Teklif vermeden önce gerekiyorsa şirketten veya provizyon kanalından
            teyit al.
          </li>
        </ol>
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <b>Veri doğruluğu:</b> Bu modül şirketlerin resmî sorgu ekranlarına
          yönlendirir. Şirketlerin herkese açık ve CRM tarafından doğrudan
          kullanılabildiği doğrulanmış ortak bir API'si bulunmadığından, burada
          otomatik hastane listesi veya kesin anlaşma durumu üretilmez. Poliçe,
          network, branş, doktor ve sözleşme koşulları değişebilir.
        </div>
      </div>
    </section>
  );
}

function CRM({ view }: { view: CRMView }) {
  const [activeView, setActiveView] = useState<CRMView>(view);
  const [showReminderPopup, setShowReminderPopup] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [expiredPolicySearch, setExpiredPolicySearch] = useState('');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [skyQuotes, setSkyQuotes] = useState<any[]>([]);
  const [skyQuoteStatusFilter, setSkyQuoteStatusFilter] = useState<
    'all' | 'accepted' | 'rejected' | 'pending'
  >('all');
  const [detailSkyQuote, setDetailSkyQuote] = useState<any>(null);
  const [editingSkyQuoteId, setEditingSkyQuoteId] = useState<string | null>(
    null
  );
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [quickCustomer, setQuickCustomer] = useState({
    full_name: '',
    phone: '',
    tc_number: '',
    email: '',
  });
  const [quickCustomerSaving, setQuickCustomerSaving] = useState(false);
  const [quoteDraft, setQuoteDraft] = useState<any>({
    branch: 'Trafik',
    quote_date: today(),
    status: 'draft',
    company_offers: [
      {
        company: '',
        amount: '',
        payment_plan: 'cash',
        installment_count: '1',
        authorization: 'approved',
        coverage_note: '',
      },
    ],
    cross_sell: [],
  });
  const [quoteSaving, setQuoteSaving] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [endorsementRecords, setEndorsementRecords] = useState<any[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [customerDocuments, setCustomerDocuments] = useState<any[]>([]);
  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({});
  const [editDocument, setEditDocument] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [documentSearch, setDocumentSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('Tümü');
  const [productionMonth, setProductionMonth] = useState(today().slice(0, 7));
  const [selected, setSelected] = useState<string | null>(null);
  const [detailPolicy, setDetailPolicy] = useState<Policy | null>(null);
  const [modal, setModal] = useState<
    | 'customer'
    | 'policy'
    | 'offer'
    | 'note'
    | 'payment'
    | 'endorsement'
    | 'reminder'
    | 'task'
    | 'document'
    | null
  >(null);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [editPolicy, setEditPolicy] = useState<Policy | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [policyPdf, setPolicyPdf] = useState<File | null>(null);
  const [customerFiles, setCustomerFiles] = useState<File[]>([]);
  const [policyImageFiles, setPolicyImageFiles] = useState<File[]>([]);

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  useEffect(() => {
    let cancelled = false;
    const allDocs = [...documents, ...customerDocuments];
    (async () => {
      const entries = await Promise.all(
        allDocs.map(async (doc) => {
          if (
            !doc?.id ||
            !doc?.storage_path ||
            !doc?.mime_type?.startsWith('image/')
          )
            return null;
          const { data, error } = await supabase.storage
            .from('sky-private-documents')
            .createSignedUrl(doc.storage_path, 3600);
          return !error && data?.signedUrl
            ? ([doc.id, data.signedUrl] as const)
            : null;
        })
      );
      if (!cancelled) {
        setDocumentUrls(
          Object.fromEntries(entries.filter(Boolean) as [string, string][])
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [documents, customerDocuments]);

  const set = (key: string, value: string) =>
    setForm((old) => ({ ...old, [key]: value }));
  const resetForm = () => {
    setForm({});
    setPolicyPdf(null);
    setCustomerFiles([]);
    setPolicyImageFiles([]);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const results = await Promise.all([
      supabase.from('customers').select('*').order('full_name').limit(3000),
      supabase
        .from('policies')
        .select('*')
        .order('end_date', { ascending: true })
        .limit(5000),
      supabase
        .from('offers')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3000),
      supabase
        .from('customer_notes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5000),
      supabase
        .from('policy_payments')
        .select('*')
        .order('payment_date', { ascending: false })
        .limit(5000),
      supabase
        .from('policy_endorsements')
        .select('*')
        .order('endorsement_date', { ascending: false })
        .limit(5000),
      supabase
        .from('customer_reminders')
        .select('*')
        .order('reminder_date')
        .limit(3000),
      supabase.from('tasks').select('*').order('due_at').limit(3000),
      supabase
        .from('policy_documents')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5000),
      supabase
        .from('customer_documents')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5000),
      supabase
        .from('sky_quote_comparisons')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3000),
    ]);
    const labels = [
      'Müşteriler',
      'Poliçeler',
      'Teklifler',
      'Müşteri notları',
      'Tahsilatlar',
      'Zeyiller',
      'Hatırlatmalar',
      'Ajanda',
      'Belgeler',
      'Müşteri evrakları',
      'SKY Teklif Merkezi',
    ];
    const failed = results.findIndex((r) => r.error);
    if (failed >= 0)
      setError(
        `${labels[failed]} yüklenemedi: ${results[failed].error?.message}`
      );
    else {
      setCustomers(results[0].data || []);
      setPolicies(results[1].data || []);
      setOffers(results[2].data || []);
      setNotes(results[3].data || []);
      setPayments(results[4].data || []);
      setEndorsementRecords(results[5].data || []);
      setReminders(results[6].data || []);
      setTasks(results[7].data || []);
      setDocuments(results[8].data || []);
      setCustomerDocuments(results[9].data || []);
      setSkyQuotes(results[10].data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const customerMap = useMemo(
    () =>
      Object.fromEntries(customers.map((c) => [c.id, c])) as Record<
        string,
        Customer
      >,
    [customers]
  );
  const selectedCustomer = selected ? customerMap[selected] : null;
  const customerPolicies = selected
    ? policies.filter((p) => p.customer_id === selected)
    : [];
  const customerOffers = selected
    ? offers.filter((o) => o.customer_id === selected)
    : [];
  const customerNotes = selected
    ? notes.filter((n) => n.customer_id === selected)
    : [];

  const policyTotalPremium = (p: Policy) =>
    Number(p.premium || 0) +
    endorsementRecords
      .filter((e) => e.policy_id === p.id)
      .reduce((sum, e) => sum + Number(e.premium_difference || 0), 0);
  const policyCollectionTotal = (p: Policy) =>
    Math.max(
      0,
      Number(p.premium || 0) +
        endorsementRecords
          .filter((e) => e.policy_id === p.id)
          .reduce((sum, e) => sum + Number(e.premium_difference || 0), 0) -
        Number(p.details?.commission_discount || 0)
    );

  const visibleCustomers = customers.filter((c) => {
    const related = policies.filter((p) => p.customer_id === c.id);
    const q = search.trim().toLocaleLowerCase('tr-TR');
    const branchOk =
      branchFilter === 'Tümü' || related.some((p) => p.branch === branchFilter);
    if (!branchOk) return false;
    if (!q) return true;
    const haystack = [
      c.full_name,
      c.phone,
      c.tc_number,
      c.email,
      c.occupation,
      c.province,
      c.district,
      c.customer_status,
      c.interested_branch,
      ...related.flatMap((p) => [
        p.plate,
        p.policy_number,
        p.company,
        p.branch,
        p.policy_type,
      ]),
    ]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    return haystack.includes(q);
  });

  const globalSearchResults = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    if (!q) return [];
    const customerHits = customers
      .filter((c) => {
        const related = policies.filter((p) => p.customer_id === c.id);
        const haystack = [
          c.full_name,
          c.phone,
          c.tc_number,
          c.email,
          c.occupation,
          c.province,
          c.district,
          ...related.flatMap((p) => [
            p.policy_number,
            p.plate,
            p.company,
            p.branch,
            p.policy_type,
            p.details?.chassis_number,
            p.details?.engine_number,
          ]),
        ]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        return haystack.includes(q);
      })
      .slice(0, 8)
      .map((customer) => ({ kind: 'customer' as const, customer }));
    const policyHits = policies
      .filter((p) => {
        const c = customers.find((x) => x.id === p.customer_id);
        const haystack = [
          p.policy_number,
          p.plate,
          p.company,
          p.branch,
          p.policy_type,
          p.details?.chassis_number,
          p.details?.engine_number,
          c?.full_name,
          c?.phone,
          c?.tc_number,
        ]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        return haystack.includes(q);
      })
      .slice(0, 12)
      .map((policy) => ({ kind: 'policy' as const, policy }));
    const offerHits = offers
      .filter((o) => {
        const c = customers.find((x) => x.id === o.customer_id);
        const haystack = [
          o.offer_number,
          o.plate,
          o.company,
          o.branch,
          c?.full_name,
          c?.phone,
          c?.tc_number,
        ]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        return haystack.includes(q);
      })
      .slice(0, 5)
      .map((offer) => ({ kind: 'offer' as const, offer }));
    return [...policyHits, ...offerHits, ...customerHits].slice(0, 15);
  }, [search, customers, policies, offers]);

  const openDocument = async (doc: any) => {
    // Sekmeyi tıklama anında aç; imzalı URL beklenirken tarayıcı açılır pencereyi engellemesin.
    const previewWindow = window.open('about:blank', '_blank');
    const { data, error } = await supabase.storage
      .from('sky-private-documents')
      .createSignedUrl(doc.storage_path, 300);
    if (error || !data?.signedUrl) {
      if (previewWindow) previewWindow.close();
      setError(
        'Dosya açılamadı: ' +
          (error?.message ||
            'Bağlantı oluşturulamadı. Supabase erişim izinlerini kontrol et.')
      );
      return;
    }
    if (previewWindow) {
      previewWindow.location.href = data.signedUrl;
    } else {
      setError(
        'Tarayıcı yeni sekmeyi engelledi. Açılır pencere izni verip tekrar dene.'
      );
    }
  };
  async function saveDocumentReplacement(e: React.FormEvent) {
    e.preventDefault();

    if (!editDocument) return;

    const fileInput = document.getElementById(
      'sky-replace-pdf-file'
    ) as HTMLInputElement | null;

    const file = fileInput?.files?.[0];

    if (!file) {
      setError('Yeni PDF dosyasını seçmelisin.');
      return;
    }

    if (file.type !== 'application/pdf') {
      setError('Yalnızca PDF dosyası yüklenebilir.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('PDF dosyası en fazla 20 MB olabilir.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    const newPath = `${
      editDocument.policy_id
    }/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    const uploaded = await supabase.storage
      .from('sky-private-documents')
      .upload(newPath, file, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploaded.error) {
      setBusy(false);
      setError('Yeni PDF yüklenemedi: ' + uploaded.error.message);
      return;
    }

    const updated = await supabase
      .from('policy_documents')
      .update({
        storage_path: newPath,
        file_name: file.name,
        mime_type: file.type,
        file_size: file.size,
      })
      .eq('id', editDocument.id);

    if (updated.error) {
      await supabase.storage.from('sky-private-documents').remove([newPath]);

      setBusy(false);
      setError('PDF kaydı güncellenemedi: ' + updated.error.message);
      return;
    }

    if (editDocument.storage_path) {
      await supabase.storage
        .from('sky-private-documents')
        .remove([editDocument.storage_path]);
    }

    setBusy(false);
    setEditDocument(null);
    setNotice('PDF başarıyla değiştirildi.');
    await load();
  }

  async function deleteDocument(doc: any) {
    const approved = window.confirm(
      `"${doc.file_name}" adlı PDF kalıcı olarak silinsin mi?`
    );

    if (!approved) return;

    setBusy(true);
    setError('');
    setNotice('');

    const deleted = await supabase
      .from('policy_documents')
      .delete()
      .eq('id', doc.id);

    if (deleted.error) {
      setBusy(false);
      setError('PDF kaydı silinemedi: ' + deleted.error.message);
      return;
    }

    if (doc.storage_path) {
      const removed = await supabase.storage
        .from('sky-private-documents')
        .remove([doc.storage_path]);

      if (removed.error) {
        setBusy(false);
        setError(
          'Arşiv kaydı silindi ancak depodaki dosya silinemedi: ' +
            removed.error.message
        );
        await load();
        return;
      }
    }

    setBusy(false);
    setNotice('PDF arşivden silindi.');
    await load();
  }

  const activePolicies = policies.filter(
    (p) => p.tracking_status === 'active' || p.tracking_status === 'competitor'
  );
  const upcoming = activePolicies
    .filter((p) => {
      const d = daysLeft(p.end_date);
      return d !== null && d >= 0 && d <= 14;
    })
    .sort(
      (a, b) => (daysLeft(a.end_date) ?? 999) - (daysLeft(b.end_date) ?? 999)
    );
  const expired = activePolicies.filter((p) => {
    const d = daysLeft(p.end_date);
    return d !== null && d < 0;
  });
  const normalizedExpiredSearch = expiredPolicySearch
    .trim()
    .toLocaleLowerCase('tr-TR');
  const filteredExpired = expired.filter((p) => {
    if (!normalizedExpiredSearch) return true;
    const customer = customerMap[p.customer_id || ''];
    const searchable = [
      customer?.full_name,
      customer?.phone,
      p.plate,
      p.policy_number,
      p.company,
      p.branch,
    ]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    return searchable.includes(normalizedExpiredSearch);
  });
  const archivedAlerts = policies.filter(
    (p) =>
      p.tracking_status === 'archived' &&
      (daysLeft(p.end_date) ?? 99) >= 0 &&
      (daysLeft(p.end_date) ?? 99) <= 14
  );
  const upcomingBirthdays = customers
    .filter((c) => c.birth_date)
    .map((c) => {
      const birth = new Date(`${c.birth_date!.slice(0, 10)}T00:00:00`);
      const now = new Date();
      const todayDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );

      let nextBirthday = new Date(
        todayDate.getFullYear(),
        birth.getMonth(),
        birth.getDate()
      );

      if (nextBirthday < todayDate) {
        nextBirthday = new Date(
          todayDate.getFullYear() + 1,
          birth.getMonth(),
          birth.getDate()
        );
      }

      const days = Math.round(
        (nextBirthday.getTime() - todayDate.getTime()) / 86400000
      );

      return { customer: c, nextBirthday, days };
    })
    .filter((x) => x.days <= 7)
    .sort((a, b) => a.days - b.days);

  const occupationSpecialDays = [
    { keywords: ['öğretmen'], title: 'Öğretmenler Günü', month: 10, day: 24 },
    { keywords: ['doktor', 'hekim'], title: 'Tıp Bayramı', month: 2, day: 14 },
    { keywords: ['avukat'], title: 'Avukatlar Günü', month: 3, day: 5 },
    { keywords: ['polis'], title: 'Polis Günü', month: 3, day: 10 },
    {
      keywords: ['veteriner'],
      title: 'Veteriner Hekimler Günü',
      month: 3,
      day: 24,
    },
    { keywords: ['hemşire'], title: 'Hemşireler Günü', month: 4, day: 12 },
    {
      keywords: ['eczacı', 'eczacılık'],
      title: 'Eczacılık Günü',
      month: 4,
      day: 14,
    },
  ];

  const upcomingOccupationDays = customers
    .flatMap((customer) => {
      const occupation = (customer.occupation || '').toLocaleLowerCase('tr-TR');

      if (!occupation) return [];

      return occupationSpecialDays
        .filter((special) =>
          special.keywords.some((keyword) => occupation.includes(keyword))
        )
        .map((special) => {
          const now = new Date();
          const todayDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
          );

          let nextDate = new Date(
            todayDate.getFullYear(),
            special.month,
            special.day
          );

          if (nextDate < todayDate) {
            nextDate = new Date(
              todayDate.getFullYear() + 1,
              special.month,
              special.day
            );
          }

          const days = Math.round(
            (nextDate.getTime() - todayDate.getTime()) / 86400000
          );

          return {
            customer,
            title: special.title,
            days,
          };
        });
    })
    .filter((item) => item.days <= 7)
    .sort((a, b) => a.days - b.days);

  const customerReminders = [
    ...upcomingBirthdays
      .filter((x) => [7, 3, 0].includes(x.days))
      .map((x) => ({
        kind: 'customer' as const,
        customer: x.customer,
        title: 'Doğum Günü',
        days: x.days,
        message: `Merhaba ${x.customer.full_name}, doğum gününüzü kutlar, sağlıklı ve mutlu yıllar dileriz.`,
      })),
    ...upcomingOccupationDays
      .filter((x) => [7, 3, 0].includes(x.days))
      .map((x) => ({
        kind: 'customer' as const,
        customer: x.customer,
        title: x.title,
        days: x.days,
        message: `Merhaba ${x.customer.full_name}, ${x.title} kutlu olsun. Emekleriniz ve çalışmalarınız için teşekkür ederiz.`,
      })),
  ];

  // Aktif ve rakipteki poliçeler için bitiş tarihine 14, 7, 3 ve 0 gün kala uyarı üret.
  // Arşivlenmiş veya yenileme takibinden çıkarılmış poliçeler bu listeye girmez.
  const policyReminders = activePolicies
    .map((policy) => {
      const days = daysLeft(policy.end_date);
      if (days === null || ![14, 7, 3, 0].includes(days)) return null;

      const customer = customerMap[policy.customer_id || ''];
      const customerName = customer?.full_name || 'Müşteri eşleşmedi';
      const policyLabel = [
        policy.branch || 'Poliçe',
        policy.policy_number ? `No: ${policy.policy_number}` : '',
        policy.plate ? `Plaka: ${policy.plate}` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      return {
        kind: 'policy' as const,
        customer: {
          full_name: customerName,
          phone: customer?.phone || '',
        },
        policy,
        title: `Poliçe yenileme · ${policyLabel}`,
        days,
        message: `Merhaba ${customerName}, ${
          policy.branch || 'sigorta'
        } poliçenizin yenileme tarihi yaklaşıyor. Size yardımcı olmaktan memnuniyet duyarız.`,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a.days - b.days);

  const allReminders = [...policyReminders, ...customerReminders].sort(
    (a, b) => a.days - b.days
  );

  useEffect(() => {
    if (activeView !== 'home' || allReminders.length === 0) return;

    // Hatırlatmaları aynı tarayıcı sekmesinde günde bir kez göster.
    // Ana sayfadan başka sekmeye geçip geri dönmek popup'ı tekrar açmaz.
    const reminderKey = `sky-crm-reminders-shown-${today()}`;
    try {
      if (window.sessionStorage.getItem(reminderKey) === '1') return;
      window.sessionStorage.setItem(reminderKey, '1');
    } catch {
      // Depolama kapalıysa uygulamanın geri kalanını etkilemeden göster.
    }
    setShowReminderPopup(true);
  }, [activeView, allReminders.length]);

  // Eski Excel kayıtları varsayılan olarak unknown/ doğrulanmamış kabul edilir.
  // Yalnızca kullanıcı tarafından primi doğrulanmış ve açıkça ödenecek/kısmi seçilmiş kayıtlar borç üretir.
  const unpaid = policies.reduce((sum, p) => {
    if (
      p.premium_confirmed !== true ||
      !['unpaid', 'partial'].includes(String(p.payment_status))
    )
      return sum;
    const paid = payments
      .filter((x) => x.policy_id === p.id)
      .reduce((s, x) => s + Number(x.amount || 0), 0);
    return sum + Math.max(0, policyCollectionTotal(p) - paid);
  }, 0);

  // Üretim, poliçenin başlangıç/kesim tarihi üzerinden seçilen aya yazılır.
  // Yalnızca prim tutarı doğrulanmış poliçeler hesaba katılır.
  const productionPolicies = policies.filter(
    (p) =>
      p.premium_confirmed === true &&
      (p.issue_date || '').slice(0, 7) === productionMonth &&
      !p.parent_policy_id
  );
  const productionEndorsements = endorsementRecords.filter((e) => {
    const parent = policies.find((p) => p.id === e.policy_id);
    return (
      (e.endorsement_date || '').slice(0, 7) === productionMonth &&
      parent?.premium_confirmed === true
    );
  });
  const monthlyProduction =
    productionPolicies.reduce((sum, p) => sum + Number(p.premium || 0), 0) +
    productionEndorsements.reduce(
      (sum, e) => sum + Number(e.premium_difference || 0),
      0
    );
  const productionByBranch = BRANCHES.map((branch) => {
    const policyTotal = productionPolicies
      .filter((p) => p.branch === branch)
      .reduce((sum, p) => sum + Number(p.premium || 0), 0);
    const endorsementTotal = productionEndorsements
      .filter((e) => {
        const parent = policies.find((p) => p.id === e.policy_id);
        return parent?.branch === branch;
      })
      .reduce((sum, e) => sum + Number(e.premium_difference || 0), 0);
    return { branch, total: policyTotal + endorsementTotal };
  }).filter((x) => Math.abs(x.total) > 0.009);
  const customerBalances = customers
    .map((c) => {
      const customerPolicyRows = policies.filter((p) => p.customer_id === c.id);
      const balance = customerPolicyRows.reduce((sum, p) => {
        if (
          p.premium_confirmed !== true ||
          !['unpaid', 'partial'].includes(String(p.payment_status))
        )
          return sum;
        const paid = payments
          .filter((x) => x.policy_id === p.id)
          .reduce((v, x) => v + Number(x.amount || 0), 0);
        return sum + Math.max(0, policyCollectionTotal(p) - paid);
      }, 0);
      return {
        customer: c,
        balance,
        policies: customerPolicyRows.filter((p) => {
          if (
            p.premium_confirmed !== true ||
            !['unpaid', 'partial'].includes(String(p.payment_status))
          )
            return false;
          const paid = payments
            .filter((x) => x.policy_id === p.id)
            .reduce((v, x) => v + Number(x.amount || 0), 0);
          return policyCollectionTotal(p) - paid > 0.009;
        }),
      };
    })
    .filter((x) => x.balance > 0.009)
    .sort((a, b) => b.balance - a.balance);

  async function run(action: () => Promise<{ error: any }>, success: string) {
    setBusy(true);
    setError('');
    setNotice('');
    const result = await action();
    setBusy(false);
    if (result.error) setError(result.error.message || 'İşlem tamamlanamadı.');
    else {
      setNotice(success);
      setModal(null);
      resetForm();
      await load();
    }
  }
  function openCustomer(c?: Customer) {
    setEditCustomer(c || null);
    setCustomerFiles([]);
    setForm(
      c
        ? {
            full_name: c.full_name || '',
            phone: c.phone || '',
            tc_number: c.tc_number || '',
            email: c.email || '',
            birth_date: c.birth_date || '',
            occupation: c.occupation || '',
            address: c.address || '',
            province: c.province || '',
            district: c.district || '',
            notes: c.notes || '',
            customer_status: c.customer_status || 'customer',
            interested_branch: c.interested_branch || '',
            lead_source: c.lead_source || '',
          }
        : {}
    );
    setModal('customer');
  }

  function openPolicy(p?: Policy) {
    setEditPolicy(p || null);
    setPolicyPdf(null);
    setPolicyImageFiles([]);

    setForm(
      p
        ? {
            customer_id: p.customer_id || selected || '',
            insured_phone:
              p.details?.insured_phone ||
              customers.find(
                (customer) => customer.id === (p.customer_id || selected)
              )?.phone ||
              '',
            insured_tc_number:
              p.details?.insured_tc_number ||
              customers.find(
                (customer) => customer.id === (p.customer_id || selected)
              )?.tc_number ||
              '',
            // Eski Excel kayıtlarında branş "OTO-KAZA" gibi farklı
            // etiketlerle gelebilir; select'in boş kalmasını önle.
            branch: normalizePolicyBranch(p.branch, p.policy_type),
            policy_number: p.policy_number || '',
            company: p.company || '',
            plate: p.plate || '',
            start_date: p.start_date || '',
            end_date: p.end_date || '',
            issue_date: p.issue_date || '',
            premium: String(p.premium ?? ''),
            payment_status: p.payment_status || 'unknown',
            tracking_status: p.tracking_status || 'active',
            policy_type: p.policy_type || '',
            parent_policy_id: p.parent_policy_id || '',
            tracking_note: p.tracking_note || '',

            // Bazı eski içe aktarımlarda alanlar details yerine doğrudan
            // poliçe satırında bulunabiliyor. Önce doğrudan alanları,
            // sonra details içeriğini yükle; details öncelikli olsun.
            ...Object.fromEntries(
              Object.entries(p as any)
                .filter(
                  ([key, value]) =>
                    ![
                      'id',
                      'details',
                      'customer_id',
                      'branch',
                      'policy_number',
                      'company',
                    ].includes(key) &&
                    (typeof value === 'string' ||
                      typeof value === 'number' ||
                      typeof value === 'boolean')
                )
                .map(([key, value]) => [
                  key,
                  value == null ? '' : String(value),
                ])
            ),
            ...Object.fromEntries(
              Object.entries((p as any).details || (p as any).branch_data || {})
                .filter(
                  ([, value]) =>
                    value == null ||
                    ['string', 'number', 'boolean'].includes(typeof value)
                )
                .map(([key, value]) => [
                  key,
                  value == null ? '' : String(value),
                ])
            ),
          }
        : {
            customer_id: selected || '',
            insured_phone:
              customers.find((customer) => customer.id === selected)?.phone ||
              '',
            insured_tc_number:
              customers.find((customer) => customer.id === selected)
                ?.tc_number || '',
            tracking_status: 'active',
            payment_status: 'unpaid',
            issue_date: today(),
          }
    );

    setModal('policy');
  }

  async function saveCustomer(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      full_name: form.full_name?.trim(),
      phone: form.phone || null,
      tc_number: form.tc_number || null,
      email: form.email || null,
      birth_date: form.birth_date || null,
      occupation: form.occupation || null,
      address: form.address || null,
      province: form.province || null,
      district: form.district || null,
      notes: form.notes || null,
      customer_status: form.customer_status || 'customer',
      interested_branch: form.interested_branch || null,
      lead_source: form.lead_source || null,
    };
    if (!payload.full_name) {
      setError('Müşteri adı zorunludur.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    const saved = editCustomer
      ? await supabase
          .from('customers')
          .update(payload)
          .eq('id', editCustomer.id)
          .select('id')
          .single()
      : await supabase.from('customers').insert(payload).select('id').single();
    if (saved.error || !saved.data) {
      setBusy(false);
      setError(
        'Müşteri kaydedilemedi: ' +
          (saved.error?.message || 'Kayıt kimliği alınamadı.')
      );
      return;
    }
    const customerId = saved.data.id;
    const selectedFiles = customerFiles;
    let uploadErrors: string[] = [];
    for (const file of selectedFiles) {
      const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowed.includes(file.type)) {
        uploadErrors.push(`${file.name}: JPG, PNG veya PDF olmalı.`);
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        uploadErrors.push(`${file.name}: 15 MB sınırını aşıyor.`);
        continue;
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `customers/${customerId}/${Date.now()}-${safeName}`;
      const uploaded = await supabase.storage
        .from('sky-private-documents')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploaded.error) {
        uploadErrors.push(`${file.name}: ${uploaded.error.message}`);
        continue;
      }
      const inserted = await supabase.from('customer_documents').insert({
        customer_id: customerId,
        document_type: form.customer_document_type || 'other',
        file_name: file.name,
        storage_path: path,
        mime_type: file.type,
        file_size: file.size,
      });
      if (inserted.error) {
        await supabase.storage.from('sky-private-documents').remove([path]);
        uploadErrors.push(
          `${file.name}: arşiv kaydı oluşturulamadı (${inserted.error.message})`
        );
      }
    }
    setBusy(false);
    setModal(null);
    resetForm();
    setEditCustomer(null);
    if (uploadErrors.length)
      setError(
        'Müşteri kaydedildi ancak bazı dosyalar yüklenemedi: ' +
          uploadErrors.join(' | ')
      );
    else
      setNotice(
        editCustomer
          ? 'Müşteri ve evrakları güncellendi.'
          : 'Müşteri ve evrakları kaydedildi.'
      );
    await load();
  }
  async function savePolicy(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customer_id || !form.branch) {
      setError('Müşteri ve branş zorunludur.');
      return;
    }
    const premium = form.premium ? parseTurkishAmount(form.premium) ?? 0 : 0;
    if (form.premium && (!Number.isFinite(premium) || premium < 0)) {
      setError('Geçerli bir poliçe primi gir.');
      return;
    }
    const commissionDiscount = form.commission_discount
      ? parseTurkishAmount(form.commission_discount) ?? 0
      : 0;
    if (
      !Number.isFinite(commissionDiscount) ||
      commissionDiscount < 0 ||
      commissionDiscount > premium
    ) {
      setError('Komisyon indirimi geçerli olmalı ve prim tutarını aşmamalı.');
      return;
    }
    if (form.payment_plan === 'installment') {
      const count = Number(form.installment_count || 0);
      if (!Number.isInteger(count) || count < 1 || count > 24) {
        setError('Taksit sayısı 1 ile 24 arasında olmalı.');
        return;
      }
    }
    const payload: any = {
      customer_id: form.customer_id,
      branch: form.branch,
      policy_number: form.policy_number || null,
      company: form.company || null,
      plate: form.plate ? form.plate.toLocaleUpperCase('tr-TR') : null,
      issue_date: form.issue_date || today(),
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      premium: form.premium ? premium : null,
      premium_confirmed: Boolean(form.premium && Number.isFinite(premium)),
      payment_status: form.premium
        ? form.payment_status || 'unpaid'
        : 'unknown',
      tracking_status: form.tracking_status || 'active',
      policy_type: form.policy_type || form.branch,
      parent_policy_id: form.parent_policy_id || null,
      tracking_note: form.tracking_note || null,

      // Branşa özel bilgiler, mevcut details alanında saklanır.
      details: {
        insured_tc_number: form.insured_tc_number || null,
        insured_name: form.insured_name || null,
        insured_phone: form.insured_phone || null,
        commission_discount: form.commission_discount
          ? parseTurkishAmount(form.commission_discount) ?? 0
          : 0,
        payment_plan: form.payment_plan || 'cash',
        installment_count:
          form.payment_plan === 'installment'
            ? Number(form.installment_count || 0)
            : 0,
        installment_amounts:
          form.payment_plan === 'installment'
            ? splitInstallments(
                Math.max(0, premium - commissionDiscount),
                Number(form.installment_count || 0)
              )
            : [],

        // Araç bilgileri
        plate: form.plate || null,
        vehicle_brand: form.vehicle_brand || null,
        vehicle_model: form.vehicle_model || null,
        model_year: form.model_year || null,
        engine_number: form.engine_number || null,
        chassis_number: form.chassis_number || null,
        registration_serial: form.registration_serial || null,
        vehicle_usage: form.vehicle_usage || null,
        vehicle_value: form.vehicle_value ? Number(form.vehicle_value) : null,

        // Kasko teminat bilgileri
        casco_deductible: form.casco_deductible || null,
        replacement_vehicle: form.replacement_vehicle || null,
        service_preference: form.service_preference || null,

        // DASK / Konut / İşyeri bilgileri
        address_code: form.address_code || null,
        building_value: form.building_value
          ? Number(form.building_value)
          : null,
        contents_value: form.contents_value
          ? Number(form.contents_value)
          : null,
        property_address: form.property_address || null,
        building_type: form.building_type || null,
        building_age: form.building_age || null,
        floor_number: form.floor_number || null,
        usage_type: form.usage_type || null,

        // Sağlık ve diğer branşlar
        insured_identity: form.insured_identity || null,
        birth_date: form.birth_date || null,
        occupation: form.occupation || null,
        health_plan: form.health_plan || null,
        hospital_network: form.hospital_network || null,
        travel_country: form.travel_country || null,
        travel_start_date: form.travel_start_date || null,
        travel_end_date: form.travel_end_date || null,

        // TARSİM / Tarım
        province_district: form.province_district || null,
        village_neighborhood: form.village_neighborhood || null,
        parcel_information: form.parcel_information || null,
        animal_count: form.animal_count || null,
        product_type: form.product_type || null,

        // Genel açıklama
        branch_notes: form.branch_notes || null,
      },
    };

    setBusy(true);
    setError('');
    setNotice('');
    const savedPolicy = editPolicy
      ? await supabase
          .from('policies')
          .update(payload)
          .eq('id', editPolicy.id)
          .select('id')
          .single()
      : await supabase.from('policies').insert(payload).select('id').single();

    if (savedPolicy.error || !savedPolicy.data) {
      setBusy(false);
      setError(
        'Poliçe kaydedilemedi: ' +
          (savedPolicy.error?.message || 'Kayıt kimliği alınamadı.')
      );
      return;
    }

    const policyId = savedPolicy.data.id;
    let pdfUploadError = '';

    if (policyPdf) {
      if (policyPdf.type !== 'application/pdf') {
        pdfUploadError = 'Yalnızca PDF dosyası yükleyebilirsin.';
      } else if (policyPdf.size > 20 * 1024 * 1024) {
        pdfUploadError = 'PDF dosyası 20 MB sınırını aşıyor.';
      } else {
        const safeName = policyPdf.name.replace(/[^a-zA-Z0-9._-]/g, '_');

        const path = `${policyId}/${Date.now()}-${safeName}`;

        const uploaded = await supabase.storage
          .from('sky-private-documents')
          .upload(path, policyPdf, {
            contentType: 'application/pdf',
            upsert: false,
          });

        if (uploaded.error) {
          pdfUploadError = 'PDF yüklenemedi: ' + uploaded.error.message;
        } else {
          const documentResult = await supabase
            .from('policy_documents')
            .insert({
              policy_id: policyId,
              customer_id: form.customer_id,
              document_type: 'policy',
              file_name: policyPdf.name,
              storage_path: path,
              mime_type: 'application/pdf',
              file_size: policyPdf.size,
              notes: 'Poliçe oluşturma ekranından yüklendi.',
            });

          if (documentResult.error) {
            await supabase.storage.from('sky-private-documents').remove([path]);

            pdfUploadError =
              'PDF arşiv kaydı oluşturulamadı: ' + documentResult.error.message;
          }
        }
      }
    }
    // Poliçeye bağlı araç fotoğrafları (özellikle kasko) özel depoya yüklenir.
    const selectedImages = policyImageFiles;
    let imageUploadErrors: string[] = [];
    for (const file of selectedImages) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        imageUploadErrors.push(
          `${file.name}: yalnızca JPG/JPEG veya PNG kabul edilir.`
        );
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        imageUploadErrors.push(`${file.name}: 15 MB sınırını aşıyor.`);
        continue;
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${policyId}/images/${Date.now()}-${safeName}`;
      const uploaded = await supabase.storage
        .from('sky-private-documents')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploaded.error) {
        imageUploadErrors.push(`${file.name}: ${uploaded.error.message}`);
        continue;
      }
      const documentResult = await supabase.from('policy_documents').insert({
        policy_id: policyId,
        customer_id: form.customer_id,
        document_type: 'other',
        file_name: file.name,
        storage_path: path,
        mime_type: file.type,
        file_size: file.size,
        notes: 'Poliçe ekranından yüklenen araç fotoğrafı.',
      });
      if (documentResult.error) {
        await supabase.storage.from('sky-private-documents').remove([path]);
        imageUploadErrors.push(
          `${file.name}: arşiv kaydı oluşturulamadı (${documentResult.error.message})`
        );
      }
    }
    const paidNow = form.payment_status === 'paid';
    if (paidNow && premium > 0) {
      const alreadyPaid = payments
        .filter((x) => x.policy_id === policyId)
        .reduce((sum, x) => sum + Number(x.amount || 0), 0);
      const editedZeyilFarki = editPolicy
        ? endorsementRecords
            .filter((x) => x.policy_id === policyId)
            .reduce((sum, x) => sum + Number(x.premium_difference || 0), 0)
        : 0;
      const remaining = Math.max(0, premium + editedZeyilFarki - alreadyPaid);
      if (remaining > 0) {
        const paymentResult = await supabase.from('policy_payments').insert({
          policy_id: policyId,
          customer_id: form.customer_id,
          amount: remaining,
          payment_date: today(),
          payment_method: 'Poliçe kaydında ödendi',
          notes: 'Poliçe formunda ödendi olarak işaretlendi.',
        });
        if (paymentResult.error) {
          setBusy(false);
          setError(
            'Poliçe kaydedildi ancak tahsilat kaydı eklenemedi: ' +
              paymentResult.error.message
          );
          await load();
          return;
        }
      }
    }
    setBusy(false);

    const allUploadErrors = [pdfUploadError, ...imageUploadErrors].filter(
      Boolean
    );
    if (allUploadErrors.length) {
      setError(
        'Poliçe kaydedildi ancak bazı dosyalar yüklenemedi: ' +
          allUploadErrors.join(' | ')
      );
    } else {
      setNotice(
        editPolicy
          ? 'Poliçe ve seçilen belgeler/fotoğraflar güncellendi.'
          : 'Yeni poliçe ve seçilen belgeler/fotoğraflar kaydedildi.'
      );
    }

    setModal(null);
    resetForm();
    await load();
  }

  async function collectPolicyBalance(p: Policy) {
    const alreadyPaid = payments
      .filter((x) => x.policy_id === p.id)
      .reduce((sum, x) => sum + Number(x.amount || 0), 0);
    const remaining = Math.max(0, policyCollectionTotal(p) - alreadyPaid);
    if (remaining <= 0) {
      setNotice('Bu poliçenin tahsil edilecek bakiyesi bulunmuyor.');
      return;
    }
    const confirmed = window.confirm(
      `${p.policy_number || p.plate || 'Bu poliçe'} için ${money(
        remaining
      )} tutarındaki kalan bakiye tahsil edildi olarak işaretlenecek. Onaylıyor musunuz?`
    );
    if (!confirmed) return;
    await run(async () => {
      const paymentResult = await supabase.from('policy_payments').insert({
        policy_id: p.id,
        customer_id: p.customer_id,
        amount: remaining,
        payment_date: today(),
        payment_method: 'Tam tahsilat',
        notes: 'Poliçe bakiyesi tamamen tahsil edildi olarak işaretlendi.',
      });
      if (paymentResult.error) return paymentResult;
      return await supabase
        .from('policies')
        .update({ payment_status: 'paid' })
        .eq('id', p.id);
    }, 'Poliçenin kalan bakiyesi tahsil edildi.');
  }
  async function saveOffer(e: React.FormEvent) {
    e.preventDefault();
    const payload: any = {
      customer_id: form.customer_id || selected,
      branch: form.branch,
      company: form.company || null,
      offer_number: form.offer_number || null,
      plate: form.plate || null,
      offer_amount: form.offer_amount
        ? parseTurkishAmount(form.offer_amount) ?? 0
        : null,
      offer_date: form.offer_date || today(),
      next_follow_up: form.next_follow_up || null,
      notes: form.notes || null,
      status: form.status || 'pending',
    };
    if (!payload.customer_id || !payload.branch) {
      setError('Müşteri ve branş zorunludur.');
      return;
    }
    await run(
      () => supabase.from('offers').insert(payload),
      'Teklif takibe alındı.'
    );
  }
  function updateQuoteDraft(key: string, value: any) {
    setQuoteDraft((old: any) => ({ ...old, [key]: value }));
  }
  function updateQuoteBranchData(key: string, value: any) {
    setQuoteDraft((old: any) => ({
      ...old,
      branch_data: { ...(old.branch_data || {}), [key]: value },
    }));
  }
  function updateQuoteCompany(index: number, key: string, value: string) {
    setQuoteDraft((old: any) => ({
      ...old,
      company_offers: old.company_offers.map((item: any, i: number) =>
        i === index ? { ...item, [key]: value } : item
      ),
    }));
  }
  function addQuoteCompany() {
    setQuoteDraft((old: any) => ({
      ...old,
      company_offers: [
        ...old.company_offers,
        {
          company: '',
          amount: '',
          payment_plan: 'cash',
          installment_count: '1',
          authorization: 'approved',
          coverage_note: '',
        },
      ],
    }));
  }
  function removeQuoteCompany(index: number) {
    setQuoteDraft((old: any) => ({
      ...old,
      company_offers: old.company_offers.filter(
        (_: any, i: number) => i !== index
      ),
    }));
  }
  async function saveSkyQuote(e: React.FormEvent) {
    e.preventDefault();
    const companies = (quoteDraft.company_offers || [])
      .map((x: any) => ({
        ...x,
        company:
          x.company === '__custom__'
            ? (x.custom_company || '').trim()
            : (x.company || '').trim(),
      }))
      .filter((x: any) => x.company);
    if (!quoteDraft.customer_id || !quoteDraft.branch) {
      setError('Teklif için müşteri ve branş seçmelisin.');
      return;
    }
    if (!companies.length) {
      setError('En az bir sigorta şirketi teklifi girmelisin.');
      return;
    }
    for (const item of companies) {
      if (
        item.amount &&
        (!Number.isFinite(parseTurkishAmount(item.amount) ?? NaN) ||
          (parseTurkishAmount(item.amount) ?? -1) < 0)
      ) {
        setError(`${item.company}: geçerli bir prim tutarı gir.`);
        return;
      }
    }
    setQuoteSaving(true);
    setError('');
    const payload = {
      customer_id: quoteDraft.customer_id,
      branch: quoteDraft.branch,
      plate: quoteDraft.plate || null,
      quote_date: quoteDraft.quote_date || today(),
      status: quoteDraft.status || 'draft',
      branch_data: {
        ...(quoteDraft.branch_data || {}),
        hide_company_names: Boolean(quoteDraft.branch_data?.hide_company_names),
      },
      company_offers: companies.map((x: any) => ({
        ...x,
        custom_company: undefined,
        amount: parseTurkishAmount(x.amount),
        installment_count:
          x.payment_plan === 'installment'
            ? Number(x.installment_count || 1)
            : 1,
      })),
      cross_sell: quoteDraft.cross_sell || [],
      internal_notes: quoteDraft.internal_notes || null,
      customer_note: quoteDraft.customer_note || null,
    };
    const result = editingSkyQuoteId
      ? await supabase
          .from('sky_quote_comparisons')
          .update(payload)
          .eq('id', editingSkyQuoteId)
      : await supabase.from('sky_quote_comparisons').insert(payload);
    setQuoteSaving(false);
    if (result.error) {
      setError('Teklif kaydedilemedi: ' + result.error.message);
      return;
    }
    setNotice(
      editingSkyQuoteId
        ? 'SKY teklifi güncellendi.'
        : 'SKY Teklif Merkezi kaydı oluşturuldu.'
    );
    setEditingSkyQuoteId(null);
    setQuoteDraft({
      branch: 'Trafik',
      quote_date: today(),
      status: 'draft',
      company_offers: [
        {
          company: '',
          amount: '',
          payment_plan: 'cash',
          installment_count: '1',
          authorization: 'approved',
          coverage_note: '',
        },
      ],
      cross_sell: [],
    });
    await load();
  }
  function editSkyQuote(q: any) {
    setEditingSkyQuoteId(q.id);
    setQuoteDraft({
      customer_id: q.customer_id || '',
      branch: q.branch || 'Trafik',
      plate: q.plate || '',
      quote_date: q.quote_date || today(),
      status: q.status || 'draft',
      branch_data: q.branch_data || {},
      company_offers: (q.company_offers || []).map((x: any) => ({
        ...x,
        amount: x.amount == null ? '' : String(x.amount).replace('.', ','),
        installment_count: String(x.installment_count || 1),
      })),
      cross_sell: q.cross_sell || [],
      internal_notes: q.internal_notes || '',
      customer_note: q.customer_note || '',
    });
    setNotice(
      'Teklif düzenleme için forma yüklendi. Değişiklikleri kaydettiğinizde mevcut kayıt güncellenecek.'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function updateSkyQuoteStatus(q: any, status: string) {
    const result = await supabase
      .from('sky_quote_comparisons')
      .update({ status })
      .eq('id', q.id);
    if (result.error) {
      setError('Teklif takip durumu güncellenemedi: ' + result.error.message);
      return;
    }
    setSkyQuotes((current: any[]) =>
      current.map((item) => (item.id === q.id ? { ...item, status } : item))
    );
    setNotice('Teklif takip durumu güncellendi.');
  }

  async function deleteSkyQuote(q: any) {
    const customerName = customerMap[q.customer_id]?.full_name || 'bu müşteri';
    if (
      !window.confirm(
        `${customerName} için ${q.branch} teklifini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`
      )
    )
      return;
    const result = await supabase
      .from('sky_quote_comparisons')
      .delete()
      .eq('id', q.id);
    if (result.error) {
      setError('Teklif silinemedi: ' + result.error.message);
      return;
    }
    if (editingSkyQuoteId === q.id) {
      setEditingSkyQuoteId(null);
      setQuoteDraft({
        branch: 'Trafik',
        quote_date: today(),
        status: 'draft',
        company_offers: [
          {
            company: '',
            amount: '',
            payment_plan: 'cash',
            installment_count: '1',
            authorization: 'approved',
            coverage_note: '',
          },
        ],
        cross_sell: [],
      });
    }
    setNotice('Teklif kaydı silindi.');
    await load();
  }

  async function addQuickCustomer() {
    const name = quickCustomer.full_name.trim();
    if (!name) {
      setError('Yeni müşteri için ad / unvan zorunludur.');
      return;
    }
    const phoneDigits = quickCustomer.phone.replace(/\D/g, '');
    const identityDigits = quickCustomer.tc_number.replace(/\D/g, '');
    const duplicate = customers.find(
      (c) =>
        (identityDigits &&
          String(c.tc_number || '').replace(/\D/g, '') === identityDigits) ||
        (phoneDigits &&
          String(c.phone || '').replace(/\D/g, '') === phoneDigits)
    );
    if (duplicate) {
      updateQuoteDraft('customer_id', duplicate.id);
      setShowQuickCustomer(false);
      setQuickCustomer({ full_name: '', phone: '', tc_number: '', email: '' });
      setNotice(
        `Bu müşteri zaten kayıtlı: ${duplicate.full_name}. Mevcut kayıt teklife bağlandı.`
      );
      return;
    }
    setQuickCustomerSaving(true);
    setError('');
    const result = await supabase
      .from('customers')
      .insert({
        full_name: name,
        phone: quickCustomer.phone.trim() || null,
        tc_number: quickCustomer.tc_number.trim() || null,
        email: quickCustomer.email.trim() || null,
        customer_status: 'customer',
      })
      .select('*')
      .single();
    setQuickCustomerSaving(false);
    if (result.error || !result.data) {
      setError(
        'Müşteri eklenemedi: ' +
          (result.error?.message || 'Kayıt bilgisi alınamadı.')
      );
      return;
    }
    setCustomers((old) =>
      [...old, result.data as Customer].sort((a, b) =>
        a.full_name.localeCompare(b.full_name, 'tr')
      )
    );
    updateQuoteDraft('customer_id', result.data.id);
    setShowQuickCustomer(false);
    setQuickCustomer({ full_name: '', phone: '', tc_number: '', email: '' });
    setNotice(
      'Yeni müşteri Müşteriler bölümüne kaydedildi ve açık teklife bağlandı.'
    );
  }

  function sendSkyQuoteWhatsApp(q: any) {
    const customer = customerMap[q.customer_id];
    const phone = whatsappNumber(customer?.phone);
    if (!phone) {
      setError(
        'Bu müşterinin geçerli WhatsApp numarası kayıtlı değil. Önce müşteri kartındaki telefon numarasını kontrol et.'
      );
      return;
    }
    const firstName = String(
      customer?.full_name || 'Değerli müşterimiz'
    ).trim();
    const message = `Sayın ${firstName}, SKY Sigorta Aracılık Hizmetleri olarak ${q.branch} sigortası için hazırladığımız teklif karşılaştırmasını bilgilerinize sunuyoruz. Teklif PDF dosyasını bu sohbete ekleyerek inceleyebilirsiniz. Sorularınız ve poliçeleştirme işlemleri için yanınızdayız.\n\nDoğru Sigorta, Doğru Rehberlik.\nSKY Sigorta Aracılık Hizmetleri`;
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  }

  async function printSkyQuote(q: any) {
    const customer = customerMap[q.customer_id];
    const safeText = (value: any) => String(value ?? '—');
    const approved = (q.company_offers || []).filter(
      (x: any) => x.authorization === 'approved'
    );
    const priced = approved.filter(
      (x: any) => x.amount != null && Number.isFinite(Number(x.amount))
    );
    const lowest = priced.length
      ? Math.min(...priced.map((x: any) => Number(x.amount)))
      : null;
    const branchData = q.branch_data || {};
    const detailLabels: Record<string, string> = {
      renewal_date: 'Sigorta yenileme tarihi',
      tax_number: 'T.C. kimlik / Vergi no',
      profession: 'Meslek',
      renewal_policy_number: 'Yenilenecek poliçe no',
      previous_company: 'Önceki poliçenin sigorta şirketi',
      vehicle: 'Araç markası / modeli',
      model_year: 'Model yılı',
      vehicle_usage: 'Kullanım şekli',
      chassis_number: 'Şasi numarası',
      engine_number: 'Motor numarası',
      registration_serial: 'Ruhsat seri / belge no',
      insured_name: 'Araç sahibi / sigortalı',
      vehicle_value: 'Araç değeri',
      imm_limit: 'İMM limiti',
      replacement_vehicle: 'İkame araç',
      service_preference: 'Servis tercihi',
      parts_preference: 'Yedek parça',
      deductible: 'Muafiyet',
      address_code: 'UAVT / adres kodu',
      property_address: 'Açık adres',
      building_type: 'Yapı türü',
      building_age: 'Bina yaşı',
      floor_count: 'Bina kat sayısı',
      construction_year: 'İnşaat yılı',
      floor_number: 'Bulunduğu kat',
      gross_area: 'Brüt alan (m²)',
      net_area: 'Net alan (m²)',
      building_value: 'Bina bedeli',
      contents_value: 'Eşya bedeli',
      usage_type: 'Kullanım şekli',
      property_owner_first_name: 'Mal sahibi adı',
      property_owner_last_name: 'Mal sahibi soyadı',
      property_owner_tc: 'Mal sahibi T.C. kimlik numarası',
      property_owner_phone: 'Mal sahibi iletişim telefonu',
      property_owner_birth_date: 'Mal sahibi doğum tarihi',
      province_district: 'İl / İlçe',
      village: 'Köy / Mahalle',
      parcel: 'Ada / Parsel',
      quantity: 'Hayvan / ürün sayısı',
      product_type: 'Ürün / hayvan türü',
      insured_count: 'Sigortalı sayısı',
      plan: 'Plan / ürün',
      network: 'Network / özel bilgi',
      country: 'Seyahat ülkesi',
      start_date: 'Başlangıç tarihi',
      end_date: 'Bitiş tarihi',
      description: 'Risk / ihtiyaç açıklaması',
      coverage_limit: 'Teminat limiti',
      insured_profession: 'Sigortalı meslek / faaliyet',
      business_activity: 'Faaliyet konusu',
      annual_turnover: 'Yıllık ciro (₺)',
      employee_count: 'Çalışan sayısı',
      retroactive_date: 'Ger retroaktif tarih',
      claims_history: 'Hasar / talep geçmişi',
      jurisdiction: 'Yetki alanı',
      vehicle_count: 'Araç sayısı',
      assistance_scope: 'Asistans kapsamı',
      assistance_limit: 'Asistans hizmet limiti',
      legal_limit: 'Hukuksal koruma limiti',
      legal_scope: 'Hukuki koruma kapsamı',
      insured_birth_date: 'Doğum tarihi',
      insured_age: 'Sigortalı yaşı',
      gender: 'Cinsiyet',
      smoker: 'Sigara kullanımı',
      premium_frequency: 'Prim ödeme sıklığı',
      monthly_premium: 'Aylık prim (₺)',
      annual_premium: 'Yıllık prim (₺)',
      policy_term: 'Poliçe süresi',
      death_benefit: 'Vefat teminatı (₺)',
      disability_benefit: 'Maluliyet teminatı (₺)',
      accident_death: 'Kaza sonucu vefat teminatı (₺)',
      accident_disability: 'Sürekli sakatlık teminatı (₺)',
      hospital_daily: 'Günlük hastane teminatı (₺)',
      outpatient_visit_count: 'Ayakta tedavi hakkı (adet)',
      inpatient_treatment_count: 'Yatarak tedavi hakkı (adet)',
      maternity_coverage: 'Doğum teminatı',
      family_package: 'Aile paketi',
      preexisting_conditions: 'Mevcut rahatsızlık / beyan',
      family_members: 'Aile bireyleri',
      travel_purpose: 'Seyahat amacı',
      travel_region: 'Teminat bölgesi',
    };
    const selectedKeys = Array.isArray(branchData.pdf_visible_fields)
      ? branchData.pdf_visible_fields
      : [];
    const details: [string, any][] = selectedKeys
      .filter(
        (key: string) =>
          detailLabels[key] &&
          branchData[key] != null &&
          String(branchData[key]).trim() !== ''
      )
      .map((key: string) => [detailLabels[key], branchData[key]]);
    const manualCoverages = Array.isArray(branchData.manual_coverages)
      ? branchData.manual_coverages.filter(
          (item: any) => item && (item.name || item.limit || item.note)
        )
      : [];
    const trafficSupplementaryCoverages =
      q.branch === 'Trafiğim Tamam Sigortası'
        ? [
            [
              'İMM teminatı',
              branchData.tts_imm_limit,
              'Zorunlu trafik limitlerini aşan karşı tarafa ait maddi zararlar',
            ],
            [
              'Karşı taraf çekici gideri',
              branchData.tts_tow_limit,
              'Kaza sonrası karşı taraf aracının çekilme giderleri',
            ],
            [
              'Karşı taraf ikame araç gideri',
              branchData.tts_replacement_limit,
              'Karşı taraf aracının onarım süresindeki ikame araç ihtiyacı',
            ],
            [
              'Ticari araç kazanç kaybı',
              branchData.tts_income_loss_limit,
              'Karşı araç ticari ise kullanılamadığı süreye bağlı kazanç kaybı',
            ],
          ]
        : [];
    const selectedCross = (q.cross_sell || []).map((item: any) => {
      const id = typeof item === 'string' ? item : item.id;
      const legacy = typeof item === 'string' ? item : item.title;
      const keyByLegacy: Record<string, string> = {
        'Trafik asistans': 'traffic_assistance',
        'Kasko teklifi': 'casco',
        'İMM ek teminatı': 'imm',
        'İMM limitinin artırılması': 'imm',
        'Mini onarım': 'mini_repair',
        'İkame araç teminatı': 'replacement',
        'Konut eşya teminatı': 'home_contents',
        'Aile / ferdi kaza': 'personal_accident',
        'Ferdi kaza': 'personal_accident',
        'Elektronik cihaz': 'electronic',
      };
      const infoBase = QUOTE_CROSS_SELL[id] ||
        QUOTE_CROSS_SELL[keyByLegacy[legacy]] ||
        (item.kind === 'custom' ? QUOTE_CROSS_SELL.custom : null) || {
          title: legacy,
          eyebrow: 'EK GÜVENCE',
          body: 'İhtiyacınıza uygun ek güvence seçeneği.',
          benefit: 'Ek koruma seçeneği.',
          note: 'Kapsam ve koşullar ürün özel şartlarına göre değişir.',
        };
      const info =
        item.kind === 'custom'
          ? {
              ...infoBase,
              title: item.title || 'Özel ek güvence',
              eyebrow: 'ÖZEL EK GÜVENCE',
            }
          : infoBase;
      const coverages = Array.isArray(item.coverages) ? item.coverages : [];
      const listPrice = Number(item.list_price);
      const salePrice = Number(item.sale_price);
      const hasPrice =
        item.list_price !== '' &&
        item.list_price != null &&
        item.sale_price !== '' &&
        item.sale_price != null &&
        Number.isFinite(listPrice) &&
        Number.isFinite(salePrice) &&
        listPrice > 0 &&
        salePrice >= 0 &&
        salePrice <= listPrice;
      return {
        info,
        coverages,
        description: item.description || '',
        hasPrice,
        listPrice,
        salePrice,
      };
    });

    setBusy(true);
    setError('');
    setNotice('');
    try {
      const browserWindow = window as any;
      const loadPdfEngine = () =>
        new Promise<void>((resolve, reject) => {
          const getJsPDF = () =>
            browserWindow.jspdf?.jsPDF || browserWindow.jsPDF;
          if (getJsPDF()) {
            resolve();
            return;
          }

          // Önceki sürüm html2pdf betiğini sayfaya eklemiş olabilir. Onun
          // load olayı geçmişse tekrar dinlemek sonsuza kadar bekletebilir.
          // Bu sürüm bağımsız jsPDF UMD dosyasını ayrı bir işaretle yükler.
          let script = document.querySelector(
            'script[data-sky-jspdf="1"]'
          ) as HTMLScriptElement | null;
          if (script?.dataset.loaded === '1') {
            if (getJsPDF()) resolve();
            else
              reject(
                new Error(
                  'jsPDF betiği yüklendi ancak PDF motoru başlatılamadı.'
                )
              );
            return;
          }
          if (script) {
            script.addEventListener(
              'load',
              () => {
                script!.dataset.loaded = '1';
                getJsPDF()
                  ? resolve()
                  : reject(
                      new Error('PDF motoru yüklendi ancak jsPDF bulunamadı.')
                    );
              },
              { once: true }
            );
            script.addEventListener(
              'error',
              () => reject(new Error('PDF motoru yüklenemedi.')),
              { once: true }
            );
            return;
          }
          script = document.createElement('script');
          script.dataset.skyJspdf = '1';
          script.src =
            'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
          script.onload = () => {
            script!.dataset.loaded = '1';
            getJsPDF()
              ? resolve()
              : reject(
                  new Error('jsPDF yüklendi ancak global nesne bulunamadı.')
                );
          };
          script.onerror = () =>
            reject(
              new Error(
                'PDF motoru internetten yüklenemedi. İnternet bağlantısını kontrol edip tekrar deneyin.'
              )
            );
          document.head.appendChild(script);
        });
      await loadPdfEngine();
      const JsPDF = browserWindow.jspdf?.jsPDF || browserWindow.jsPDF;
      if (!JsPDF) throw new Error('PDF motoru başlatılamadı.');
      const doc = new JsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });
      // Embed DejaVu Sans fonts so Turkish characters render correctly in every PDF reader.
      const skyFontRegular =
        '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KysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKwArKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrHQE1ALgAywDLAMEAqgCcAaYAuABmAAAAcQDLAKACsgCFAHUAuADDAcsBiQItAMsApgDwANMAqgCHAMsDqgQAAUoAMwDLAAAA2QUCAPQBVAC0AJwBOQEUATkHBgQABE4EtARSBLgE5wTNADcEcwTNBGAEcwEzA6IFVgWmBVYFOQPFAhIAyQAfALgB3wBzALoD6QMzA7wERAQOAN8DzQOqAOUDqgQEAAAAywCPAKQAewC4ABQBbwB/AnsCUgCPAMcFzQCaAJoAbwDLAM0BngHTAPAAugGDANUAmAMEAkgAngHVAMEAywD2AIMDVAJ/AAADMwJmANMAxwCkAM0AjwCaAHMEAAXVAQoA/gIrAKQAtACcAAAAYgCcAAAAHQMtBdUF1QXVBfAAfwB7AFQApAa4BhQHIwHTALgAywCmAcMB7AaTAKAA0wNcA3ED2wGFBCMEqARIAI8BOQEUATkDYACPBdUBmgYUByMGZgF5BGAEYARgBHsAnAAAAncEYAGqAOkEYAdiAHsAxQB/AnsAAAC0AlIFzQBmALwAZgB3BhAAzQE7AYUDiQCPAHsAAAAdAM0HSgQvAJwAnAAAB30AbwAAAG8DNQBqAG8AewCuALIALQOWAI8CewD2AIMDVAY3BfYAjwCcBOECZgCPAY0C9gDNA0QAKQBmBO4AcwAAFAAAlgAAAAAAIgAiACIAIgBTAIgA9AGfAjIDZgOPA8cD8gQ/BGkEhQSbBK8E1AUWBU0FzAZABp0G/AdnB6wIFQh/CJ4IxgkCCSMJXgnJCokLBgteC6kL6AwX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AAUAGBUKAAMAAQQJAAYAFBUiAAMAAQQJAAgAIhU2AAMAAQQJAAsAOhVYAAMAAQQJAA0lOhWSAAMAAQQJAA4AaDrMAAMAAQQJABAAFhTsAAMAAQQJABEACBUCQ29weXJpZ2h0IChjKSAyMDAzIGJ5IEJpdHN0cmVhbSwgSW5jLiBBbGwgUmlnaHRzIFJlc2VydmVkLgpDb3B5cmlnaHQgKGMpIDIwMDYgYnkgVGF2bWpvbmcgQmFoLiBBbGwgUmlnaHRzIFJlc2VydmVkLgpEZWphVnUgY2hhbmdlcyBhcmUgaW4gcHVibGljIGRvbWFpbgpEZWphVnUgU2Fuc0Jvb2tWZXJzaW9uIDIuMzdEZWphVnVTYW5zRGVqYVZ1IGZvbnRzIHRlYW1odHRwOi8vZGVqYXZ1LnNvdXJjZWZvcmdlLm5ldEZvbnRzIGFyZSAoYykgQml0c3RyZWFtIChzZWUgYmVsb3cpLiBEZWphVnUgY2hhbmdlcyBhcmUgaW4gcHVibGljIGRvbWFpbi4gR2x5cGhzIGltcG9ydGVkIGZyb20gQXJldiBmb250cyBhcmUgKGMpIFRhdm1qdW5nIEJhaCAoc2VlIGJlbG93KQoKQml0c3RyZWFtIFZlcmEgRm9udHMgQ29weXJpZ2h0Ci0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLQoKQ29weXJpZ2h0IChjKSAyMDAzIGJ5IEJpdHN0cmVhbSwgSW5jLiBBbGwgUmlnaHRzIFJlc2VydmVkLiBCaXRzdHJlYW0gVmVyYSBpcwphIHRyYWRlbWFyayBvZiBCaXRzdHJlYW0sIEluYy4KClBlcm1pc3Npb24gaXMgaGVyZWJ5IGdyYW50ZWQsIGZyZWUgb2YgY2hhcmdlLCB0byBhbnkgcGVyc29uIG9idGFpbmluZyBhIGNvcHkKb2YgdGhlIGZvbnRzIGFjY29tcGFueWluZyB0aGlzIGxpY2Vuc2UgKCJGb250cyIpIGFuZCBhc3NvY2lhdGVkCmRvY3VtZW50YXRpb24gZmlsZXMgKHRoZSAiRm9udCBTb2Z0d2FyZSIpLCB0byByZXByb2R1Y2UgYW5kIGRpc3RyaWJ1dGUgdGhlCkZvbnQgU29mdHdhcmUsIGluY2x1ZGluZyB3aXRob3V0IGxpbWl0YXRpb24gdGhlIHJpZ2h0cyB0byB1c2UsIGNvcHksIG1lcmdlLApwdWJsaXNoLCBkaXN0cmlidXRlLCBhbmQvb3Igc2VsbCBjb3BpZXMgb2YgdGhlIEZvbnQgU29mdHdhcmUsIGFuZCB0byBwZXJtaXQKcGVyc29ucyB0byB3aG9tIHRoZSBGb250IFNvZnR3YXJlIGlzIGZ1cm5pc2hlZCB0byBkbyBzbywgc3ViamVjdCB0byB0aGUKZm9sbG93aW5nIGNvbmRpdGlvbnM6CgpUaGUgYWJvdmUgY29weXJpZ2h0IGFuZCB0cmFkZW1hcmsgbm90aWNlcyBhbmQgdGhpcyBwZXJtaXNzaW9uIG5vdGljZSBzaGFsbApiZSBpbmNsdWRlZCBpbiBhbGwgY29waWVzIG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlIHR5cGVmYWNlcy4KClRoZSBGb250IFNvZnR3YXJlIG1heSBiZSBtb2RpZmllZCwgYWx0ZXJlZCwgb3IgYWRkZWQgdG8sIGFuZCBpbiBwYXJ0aWN1bGFyCnRoZSBkZXNpZ25zIG9mIGdseXBocyBvciBjaGFyYWN0ZXJzIGluIHRoZSBGb250cyBtYXkgYmUgbW9kaWZpZWQgYW5kCmFkZGl0aW9uYWwgZ2x5cGhzIG9yIGNoYXJhY3RlcnMgbWF5IGJlIGFkZGVkIHRvIHRoZSBGb250cywgb25seSBpZiB0aGUgZm9udHMKYXJlIHJlbmFtZWQgdG8gbmFtZXMgbm90IGNvbnRhaW5pbmcgZWl0aGVyIHRoZSB3b3JkcyAiQml0c3RyZWFtIiBvciB0aGUgd29yZAoiVmVyYSIuCgpUaGlzIExpY2Vuc2UgYmVjb21lcyBudWxsIGFuZCB2b2lkIHRvIHRoZSBleHRlbnQgYXBwbGljYWJsZSB0byBGb250cyBvciBGb250ClNvZnR3YXJlIHRoYXQgaGFzIGJlZW4gbW9kaWZpZWQgYW5kIGlzIGRpc3RyaWJ1dGVkIHVuZGVyIHRoZSAiQml0c3RyZWFtClZlcmEiIG5hbWVzLgoKVGhlIEZvbnQgU29mdHdhcmUgbWF5IGJlIHNvbGQgYXMgcGFydCBvZiBhIGxhcmdlciBzb2Z0d2FyZSBwYWNrYWdlIGJ1dCBubwpjb3B5IG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlIHR5cGVmYWNlcyBtYXkgYmUgc29sZCBieSBpdHNlbGYuCgpUSEUgRk9OVCBTT0ZUV0FSRSBJUyBQUk9WSURFRCAiQVMgSVMiLCBXSVRIT1VUIFdBUlJBTlRZIE9GIEFOWSBLSU5ELCBFWFBSRVNTCk9SIElNUExJRUQsIElOQ0xVRElORyBCVVQgTk9UIExJTUlURUQgVE8gQU5ZIFdBUlJBTlRJRVMgT0YgTUVSQ0hBTlRBQklMSVRZLApGSVRORVNTIEZPUiBBIFBBUlRJQ1VMQVIgUFVSUE9TRSBBTkQgTk9OSU5GUklOR0VNRU5UIE9GIENPUFlSSUdIVCwgUEFURU5ULApUUkFERU1BUkssIE9SIE9USEVSIFJJR0hULiBJTiBOTyBFVkVOVCBTSEFMTCBCSVRTVFJFQU0gT1IgVEhFIEdOT01FCkZPVU5EQVRJT04gQkUgTElBQkxFIEZPUiBBTlkgQ0xBSU0sIERBTUFHRVMgT1IgT1RIRVIgTElBQklMSVRZLCBJTkNMVURJTkcKQU5ZIEdFTkVSQUwsIFNQRUNJQUwsIElORElSRUNULCBJTkNJREVOVEFMLCBPUiBDT05TRVFVRU5USUFMIERBTUFHRVMsCldIRVRIRVIgSU4gQU4gQUNUSU9OIE9GIENPTlRSQUNULCBUT1JUIE9SIE9USEVSV0lTRSwgQVJJU0lORyBGUk9NLCBPVVQgT0YKVEhFIFVTRSBPUiBJTkFCSUxJVFkgVE8gVVNFIFRIRSBGT05UIFNPRlRXQVJFIE9SIEZST00gT1RIRVIgREVBTElOR1MgSU4gVEhFCkZPTlQgU09GVFdBUkUuCgpFeGNlcHQgYXMgY29udGFpbmVkIGluIHRoaXMgbm90aWNlLCB0aGUgbmFtZXMgb2YgR25vbWUsIHRoZSBHbm9tZQpGb3VuZGF0aW9uLCBhbmQgQml0c3RyZWFtIEluYy4sIHNoYWxsIG5vdCBiZSB1c2VkIGluIGFkdmVydGlzaW5nIG9yCm90aGVyd2lzZSB0byBwcm9tb3RlIHRoZSBzYWxlLCB1c2Ugb3Igb3RoZXIgZGVhbGluZ3MgaW4gdGhpcyBGb250IFNvZnR3YXJlCndpdGhvdXQgcHJpb3Igd3JpdHRlbiBhdXRob3JpemF0aW9uIGZyb20gdGhlIEdub21lIEZvdW5kYXRpb24gb3IgQml0c3RyZWFtCkluYy4sIHJlc3BlY3RpdmVseS4gRm9yIGZ1cnRoZXIgaW5mb3JtYXRpb24sIGNvbnRhY3Q6IGZvbnRzIGF0IGdub21lIGRvdApvcmcuIAoKQXJldiBGb250cyBDb3B5cmlnaHQKLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tCgpDb3B5cmlnaHQgKGMpIDIwMDYgYnkgVGF2bWpvbmcgQmFoLiBBbGwgUmlnaHRzIFJlc2VydmVkLgoKUGVybWlzc2lvbiBpcyBoZXJlYnkgZ3JhbnRlZCwgZnJlZSBvZiBjaGFyZ2UsIHRvIGFueSBwZXJzb24gb2J0YWluaW5nCmEgY29weSBvZiB0aGUgZm9udHMgYWNjb21wYW55aW5nIHRoaXMgbGljZW5zZSAoIkZvbnRzIikgYW5kCmFzc29jaWF0ZWQgZG9jdW1lbnRhdGlvbiBmaWxlcyAodGhlICJGb250IFNvZnR3YXJlIiksIHRvIHJlcHJvZHVjZQphbmQgZGlzdHJpYnV0ZSB0aGUgbW9kaWZpY2F0aW9ucyB0byB0aGUgQml0c3RyZWFtIFZlcmEgRm9udCBTb2Z0d2FyZSwKaW5jbHVkaW5nIHdpdGhvdXQgbGltaXRhdGlvbiB0aGUgcmlnaHRzIHRvIHVzZSwgY29weSwgbWVyZ2UsIHB1Ymxpc2gsCmRpc3RyaWJ1dGUsIGFuZC9vciBzZWxsIGNvcGllcyBvZiB0aGUgRm9udCBTb2Z0d2FyZSwgYW5kIHRvIHBlcm1pdApwZXJzb25zIHRvIHdob20gdGhlIEZvbnQgU29mdHdhcmUgaXMgZnVybmlzaGVkIHRvIGRvIHNvLCBzdWJqZWN0IHRvCnRoZSBmb2xsb3dpbmcgY29uZGl0aW9uczoKClRoZSBhYm92ZSBjb3B5cmlnaHQgYW5kIHRyYWRlbWFyayBub3RpY2VzIGFuZCB0aGlzIHBlcm1pc3Npb24gbm90aWNlCnNoYWxsIGJlIGluY2x1ZGVkIGluIGFsbCBjb3BpZXMgb2Ygb25lIG9yIG1vcmUgb2YgdGhlIEZvbnQgU29mdHdhcmUKdHlwZWZhY2VzLgoKVGhlIEZvbnQgU29mdHdhcmUgbWF5IGJlIG1vZGlmaWVkLCBhbHRlcmVkLCBvciBhZGRlZCB0bywgYW5kIGluCnBhcnRpY3VsYXIgdGhlIGRlc2lnbnMgb2YgZ2x5cGhzIG9yIGNoYXJhY3RlcnMgaW4gdGhlIEZvbnRzIG1heSBiZQptb2RpZmllZCBhbmQgYWRkaXRpb25hbCBnbHlwaHMgb3IgY2hhcmFjdGVycyBtYXkgYmUgYWRkZWQgdG8gdGhlCkZvbnRzLCBvbmx5IGlmIHRoZSBmb250cyBhcmUgcmVuYW1lZCB0byBuYW1lcyBub3QgY29udGFpbmluZyBlaXRoZXIKdGhlIHdvcmRzICJUYXZtam9uZyBCYWgiIG9yIHRoZSB3b3JkICJBcmV2Ii4KClRoaXMgTGljZW5zZSBiZWNvbWVzIG51bGwgYW5kIHZvaWQgdG8gdGhlIGV4dGVudCBhcHBsaWNhYmxlIHRvIEZvbnRzCm9yIEZvbnQgU29mdHdhcmUgdGhhdCBoYXMgYmVlbiBtb2RpZmllZCBhbmQgaXMgZGlzdHJpYnV0ZWQgdW5kZXIgdGhlIAoiVGF2bWpvbmcgQmFoIEFyZXYiIG5hbWVzLgoKVGhlIEZvbnQgU29mdHdhcmUgbWF5IGJlIHNvbGQgYXMgcGFydCBvZiBhIGxhcmdlciBzb2Z0d2FyZSBwYWNrYWdlIGJ1dApubyBjb3B5IG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlIHR5cGVmYWNlcyBtYXkgYmUgc29sZCBieQppdHNlbGYuCgpUSEUgRk9OVCBTT0ZUV0FSRSBJUyBQUk9WSURFRCAiQVMgSVMiLCBXSVRIT1VUIFdBUlJBTlRZIE9GIEFOWSBLSU5ELApFWFBSRVNTIE9SIElNUExJRUQsIElOQ0xVRElORyBCVVQgTk9UIExJTUlURUQgVE8gQU5ZIFdBUlJBTlRJRVMgT0YKTUVSQ0hBTlRBQklMSVRZLCBGSVRORVNTIEZPUiBBIFBBUlRJQ1VMQVIgUFVSUE9TRSBBTkQgTk9OSU5GUklOR0VNRU5UCk9GIENPUFlSSUdIVCwgUEFURU5ULCBUUkFERU1BUkssIE9SIE9USEVSIFJJR0hULiBJTiBOTyBFVkVOVCBTSEFMTApUQVZNSk9ORyBCQUggQkUgTElBQkxFIEZPUiBBTlkgQ0xBSU0sIERBTUFHRVMgT1IgT1RIRVIgTElBQklMSVRZLApJTkNMVURJTkcgQU5ZIEdFTkVSQUwsIFNQRUNJQUwsIElORElSRUNULCBJTkNJREVOVEFMLCBPUiBDT05TRVFVRU5USUFMCkRBTUFHRVMsIFdIRVRIRVIgSU4gQU4gQUNUSU9OIE9GIENPTlRSQUNULCBUT1JUIE9SIE9USEVSV0lTRSwgQVJJU0lORwpGUk9NLCBPVVQgT0YgVEhFIFVTRSBPUiBJTkFCSUxJVFkgVE8gVVNFIFRIRSBGT05UIFNPRlRXQVJFIE9SIEZST00KT1RIRVIgREVBTElOR1MgSU4gVEhFIEZPTlQgU09GVFdBUkUuCgpFeGNlcHQgYXMgY29udGFpbmVkIGluIHRoaXMgbm90aWNlLCB0aGUgbmFtZSBvZiBUYXZtam9uZyBCYWggc2hhbGwgbm90CmJlIHVzZWQgaW4gYWR2ZXJ0aXNpbmcgb3Igb3RoZXJ3aXNlIHRvIHByb21vdGUgdGhlIHNhbGUsIHVzZSBvciBvdGhlcgpkZWFsaW5ncyBpbiB0aGlzIEZvbnQgU29mdHdhcmUgd2l0aG91dCBwcmlvciB3cml0dGVuIGF1dGhvcml6YXRpb24KZnJvbSBUYXZtam9uZyBCYWguIEZvciBmdXJ0aGVyIGluZm9ybWF0aW9uLCBjb250YWN0OiB0YXZtam9uZyBAIGZyZWUKLiBmci5odHRwOi8vZGVqYXZ1LnNvdXJjZWZvcmdlLm5ldC93aWtpL2luZGV4LnBocC9MaWNlbnNlAEMAbwBwAHkAcgBpAGcAaAB0ACAAKABjACkAIAAyADAAMAAzACAAYgB5ACAAQgBpAHQAcwB0AHIAZQBhAG0ALAAgAEkAbgBjAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4ACgBDAG8AcAB5AHIAaQBnAGgAdAAgACgAYwApACAAMgAwADAANgAgAGIAeQAgAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4ACgBEAGUAagBhAFYAdQAgAGMAaABhAG4AZwBlAHMAIABhAHIAZQAgAGkAbgAgAHAAdQBiAGwAaQBjACAAZABvAG0AYQBpAG4ACgBEAGUAagBhAFYAdQAgAFMAYQBuAHMAQgBvAG8AawBWAGUAcgBzAGkAbwBuACAAMgAuADMANwBEAGUAagBhAFYAdQBTAGEAbgBzAEQAZQBqAGEAVgB1ACAAZgBvAG4AdABzACAAdABlAGEAbQBoAHQAdABwADoALwAvAGQAZQBqAGEAdgB1AC4AcwBvAHUAcgBjAGUAZgBvAHIAZwBlAC4AbgBlAHQARgBvAG4AdABzACAAYQByAGUAIAAoAGMAKQAgAEIAaQB0AHMAdAByAGUAYQBtACAAKABzAGUAZQAgAGIAZQBsAG8AdwApAC4AIABEAGUAagBhAFYAdQAgAGMAaABhAG4AZwBlAHMAIABhAHIAZQAgAGkAbgAgAHAAdQBiAGwAaQBjACAAZABvAG0AYQBpAG4ALgAgAEcAbAB5AHAAaABzACAAaQBtAHAAbwByAHQAZQBkACAAZgByAG8AbQAgAEEAcgBlAHYAIABmAG8AbgB0AHMAIABhAHIAZQAgACgAYwApACAAVABhAHYAbQBqAHUAbgBnACAAQgBhAGgAIAAoAHMAZQBlACAAYgBlAGwAbwB3ACkACgAKAEIAaQB0AHMAdAByAGUAYQBtACAAVgBlAHIAYQAgAEYAbwBuAHQAcwAgAEMAbwBwAHkAcgBpAGcAaAB0AAoALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ACgAKAEMAbwBwAHkAcgBpAGcAaAB0ACAAKABjACkAIAAyADAAMAAzACAAYgB5ACAAQgBpAHQAcwB0AHIAZQBhAG0ALAAgAEkAbgBjAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4AIABCAGkAdABzAHQAcgBlAGEAbQAgAFYAZQByAGEAIABpAHMACgBhACAAdAByAGEAZABlAG0AYQByAGsAIABvAGYAIABCAGkAdABzAHQAcgBlAGEAbQAsACAASQBuAGMALgAKAAoAUABlAHIAbQBpAHMAcwBpAG8AbgAgAGkAcwAgAGgAZQByAGUAYgB5ACAAZwByAGEAbgB0AGUAZAAsACAAZgByAGUAZQAgAG8AZgAgAGMAaABhAHIAZwBlACwAIAB0AG8AIABhAG4AeQAgAHAAZQByAHMAbwBuACAAbwBiAHQAYQBpAG4AaQBuAGcAIABhACAAYwBvAHAAeQAKAG8AZgAgAHQAaABlACAAZgBvAG4AdABzACAAYQBjAGMAbwBtAHAAYQBuAHkAaQBuAGcAIAB0AGgAaQBzACAAbABpAGMAZQBuAHMAZQAgACgAIgBGAG8AbgB0AHMAIgApACAAYQBuAGQAIABhAHMAcwBvAGMAaQBhAHQAZQBkAAoAZABvAGMAdQBtAGUAbgB0AGEAdABpAG8AbgAgAGYAaQBsAGUAcwAgACgAdABoAGUAIAAiAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIgApACwAIAB0AG8AIAByAGUAcAByAG8AZAB1AGMAZQAgAGEAbgBkACAAZABpAHMAdAByAGkAYgB1AHQAZQAgAHQAaABlAAoARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAsACAAaQBuAGMAbAB1AGQAaQBuAGcAIAB3AGkAdABoAG8AdQB0ACAAbABpAG0AaQB0AGEAdABpAG8AbgAgAHQAaABlACAAcgBpAGcAaAB0AHMAIAB0AG8AIAB1AHMAZQAsACAAYwBvAHAAeQAsACAAbQBlAHIAZwBlACwACgBwAHUAYgBsAGkAcwBoACwAIABkAGkAcwB0AHIAaQBiAHUAdABlACwAIABhAG4AZAAvAG8AcgAgAHMAZQBsAGwAIABjAG8AcABpAGUAcwAgAG8AZgAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAsACAAYQBuAGQAIAB0AG8AIABwAGUAcgBtAGkAdAAKAHAAZQByAHMAbwBuAHMAIAB0AG8AIAB3AGgAbwBtACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAaQBzACAAZgB1AHIAbgBpAHMAaABlAGQAIAB0AG8AIABkAG8AIABzAG8ALAAgAHMAdQBiAGoAZQBjAHQAIAB0AG8AIAB0AGgAZQAKAGYAbwBsAGwAbwB3AGkAbgBnACAAYwBvAG4AZABpAHQAaQBvAG4AcwA6AAoACgBUAGgAZQAgAGEAYgBvAHYAZQAgAGMAbwBwAHkAcgBpAGcAaAB0ACAAYQBuAGQAIAB0AHIAYQBkAGUAbQBhAHIAawAgAG4AbwB0AGkAYwBlAHMAIABhAG4AZAAgAHQAaABpAHMAIABwAGUAcgBtAGkAcwBzAGkAbwBuACAAbgBvAHQAaQBjAGUAIABzAGgAYQBsAGwACgBiAGUAIABpAG4AYwBsAHUAZABlAGQAIABpAG4AIABhAGwAbAAgAGMAbwBwAGkAZQBzACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdAB5AHAAZQBmAGEAYwBlAHMALgAKAAoAVABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAbQBhAHkAIABiAGUAIABtAG8AZABpAGYAaQBlAGQALAAgAGEAbAB0AGUAcgBlAGQALAAgAG8AcgAgAGEAZABkAGUAZAAgAHQAbwAsACAAYQBuAGQAIABpAG4AIABwAGEAcgB0AGkAYwB1AGwAYQByAAoAdABoAGUAIABkAGUAcwBpAGcAbgBzACAAbwBmACAAZwBsAHkAcABoAHMAIABvAHIAIABjAGgAYQByAGEAYwB0AGUAcgBzACAAaQBuACAAdABoAGUAIABGAG8AbgB0AHMAIABtAGEAeQAgAGIAZQAgAG0AbwBkAGkAZgBpAGUAZAAgAGEAbgBkAAoAYQBkAGQAaQB0AGkAbwBuAGEAbAAgAGcAbAB5AHAAaABzACAAbwByACAAYwBoAGEAcgBhAGMAdABlAHIAcwAgAG0AYQB5ACAAYgBlACAAYQBkAGQAZQBkACAAdABvACAAdABoAGUAIABGAG8AbgB0AHMALAAgAG8AbgBsAHkAIABpAGYAIAB0AGgAZQAgAGYAbwBuAHQAcwAKAGEAcgBlACAAcgBlAG4AYQBtAGUAZAAgAHQAbwAgAG4AYQBtAGUAcwAgAG4AbwB0ACAAYwBvAG4AdABhAGkAbgBpAG4AZwAgAGUAaQB0AGgAZQByACAAdABoAGUAIAB3AG8AcgBkAHMAIAAiAEIAaQB0AHMAdAByAGUAYQBtACIAIABvAHIAIAB0AGgAZQAgAHcAbwByAGQACgAiAFYAZQByAGEAIgAuAAoACgBUAGgAaQBzACAATABpAGMAZQBuAHMAZQAgAGIAZQBjAG8AbQBlAHMAIABuAHUAbABsACAAYQBuAGQAIAB2AG8AaQBkACAAdABvACAAdABoAGUAIABlAHgAdABlAG4AdAAgAGEAcABwAGwAaQBjAGEAYgBsAGUAIAB0AG8AIABGAG8AbgB0AHMAIABvAHIAIABGAG8AbgB0AAoAUwBvAGYAdAB3AGEAcgBlACAAdABoAGEAdAAgAGgAYQBzACAAYgBlAGUAbgAgAG0AbwBkAGkAZgBpAGUAZAAgAGEAbgBkACAAaQBzACAAZABpAHMAdAByAGkAYgB1AHQAZQBkACAAdQBuAGQAZQByACAAdABoAGUAIAAiAEIAaQB0AHMAdAByAGUAYQBtAAoAVgBlAHIAYQAiACAAbgBhAG0AZQBzAC4ACgAKAFQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAG0AYQB5ACAAYgBlACAAcwBvAGwAZAAgAGEAcwAgAHAAYQByAHQAIABvAGYAIABhACAAbABhAHIAZwBlAHIAIABzAG8AZgB0AHcAYQByAGUAIABwAGEAYwBrAGEAZwBlACAAYgB1AHQAIABuAG8ACgBjAG8AcAB5ACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdAB5AHAAZQBmAGEAYwBlAHMAIABtAGEAeQAgAGIAZQAgAHMAbwBsAGQAIABiAHkAIABpAHQAcwBlAGwAZgAuAAoACgBUAEgARQAgAEYATwBOAFQAIABTAE8ARgBUAFcAQQBSAEUAIABJAFMAIABQAFIATwBWAEkARABFAEQAIAAiAEEAUwAgAEkAUwAiACwAIABXAEkAVABIAE8AVQBUACAAVwBBAFIAUgBBAE4AVABZACAATwBGACAAQQBOAFkAIABLAEkATgBEACwAIABFAFgAUABSAEUAUwBTAAoATwBSACAASQBNAFAATABJAEUARAAsACAASQBOAEMATABVAEQASQBOAEcAIABCAFUAVAAgAE4ATwBUACAATABJAE0ASQBUAEUARAAgAFQATwAgAEEATgBZACAAVwBBAFIAUgBBAE4AVABJAEUAUwAgAE8ARgAgAE0ARQBSAEMASABBAE4AVABBAEIASQBMAEkAVABZACwACgBGAEkAVABOAEUAUwBTACAARgBPAFIAIABBACAAUABBAFIAVABJAEMAVQBMAEEAUgAgAFAAVQBSAFAATwBTAEUAIABBAE4ARAAgAE4ATwBOAEkATgBGAFIASQBOAEcARQBNAEUATgBUACAATwBGACAAQwBPAFAAWQBSAEkARwBIAFQALAAgAFAAQQBUAEUATgBUACwACgBUAFIAQQBEAEUATQBBAFIASwAsACAATwBSACAATwBUAEgARQBSACAAUgBJAEcASABUAC4AIABJAE4AIABOAE8AIABFAFYARQBOAFQAIABTAEgAQQBMAEwAIABCAEkAVABTAFQAUgBFAEEATQAgAE8AUgAgAFQASABFACAARwBOAE8ATQBFAAoARgBPAFUATgBEAEEAVABJAE8ATgAgAEIARQAgAEwASQBBAEIATABFACAARgBPAFIAIABBAE4AWQAgAEMATABBAEkATQAsACAARABBAE0AQQBHAEUAUwAgAE8AUgAgAE8AVABIAEUAUgAgAEwASQBBAEIASQBMAEkAVABZACwAIABJAE4AQwBMAFUARABJAE4ARwAKAEEATgBZACAARwBFAE4ARQBSAEEATAAsACAAUwBQAEUAQwBJAEEATAAsACAASQBOAEQASQBSAEUAQwBUACwAIABJAE4AQwBJAEQARQBOAFQAQQBMACwAIABPAFIAIABDAE8ATgBTAEUAUQBVAEUATgBUAEkAQQBMACAARABBAE0AQQBHAEUAUwAsAAoAVwBIAEUAVABIAEUAUgAgAEkATgAgAEEATgAgAEEAQwBUAEkATwBOACAATwBGACAAQwBPAE4AVABSAEEAQwBUACwAIABUAE8AUgBUACAATwBSACAATwBUAEgARQBSAFcASQBTAEUALAAgAEEAUgBJAFMASQBOAEcAIABGAFIATwBNACwAIABPAFUAVAAgAE8ARgAKAFQASABFACAAVQBTAEUAIABPAFIAIABJAE4AQQBCAEkATABJAFQAWQAgAFQATwAgAFUAUwBFACAAVABIAEUAIABGAE8ATgBUACAAUwBPAEYAVABXAEEAUgBFACAATwBSACAARgBSAE8ATQAgAE8AVABIAEUAUgAgAEQARQBBAEwASQBOAEcAUwAgAEkATgAgAFQASABFAAoARgBPAE4AVAAgAFMATwBGAFQAVwBBAFIARQAuAAoACgBFAHgAYwBlAHAAdAAgAGEAcwAgAGMAbwBuAHQAYQBpAG4AZQBkACAAaQBuACAAdABoAGkAcwAgAG4AbwB0AGkAYwBlACwAIAB0AGgAZQAgAG4AYQBtAGUAcwAgAG8AZgAgAEcAbgBvAG0AZQAsACAAdABoAGUAIABHAG4AbwBtAGUACgBGAG8AdQBuAGQAYQB0AGkAbwBuACwAIABhAG4AZAAgAEIAaQB0AHMAdAByAGUAYQBtACAASQBuAGMALgAsACAAcwBoAGEAbABsACAAbgBvAHQAIABiAGUAIAB1AHMAZQBkACAAaQBuACAAYQBkAHYAZQByAHQAaQBzAGkAbgBnACAAbwByAAoAbwB0AGgAZQByAHcAaQBzAGUAIAB0AG8AIABwAHIAbwBtAG8AdABlACAAdABoAGUAIABzAGEAbABlACwAIAB1AHMAZQAgAG8AcgAgAG8AdABoAGUAcgAgAGQAZQBhAGwAaQBuAGcAcwAgAGkAbgAgAHQAaABpAHMAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlAAoAdwBpAHQAaABvAHUAdAAgAHAAcgBpAG8AcgAgAHcAcgBpAHQAdABlAG4AIABhAHUAdABoAG8AcgBpAHoAYQB0AGkAbwBuACAAZgByAG8AbQAgAHQAaABlACAARwBuAG8AbQBlACAARgBvAHUAbgBkAGEAdABpAG8AbgAgAG8AcgAgAEIAaQB0AHMAdAByAGUAYQBtAAoASQBuAGMALgAsACAAcgBlAHMAcABlAGMAdABpAHYAZQBsAHkALgAgAEYAbwByACAAZgB1AHIAdABoAGUAcgAgAGkAbgBmAG8AcgBtAGEAdABpAG8AbgAsACAAYwBvAG4AdABhAGMAdAA6ACAAZgBvAG4AdABzACAAYQB0ACAAZwBuAG8AbQBlACAAZABvAHQACgBvAHIAZwAuACAACgAKAEEAcgBlAHYAIABGAG8AbgB0AHMAIABDAG8AcAB5AHIAaQBnAGgAdAAKAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAAoACgBDAG8AcAB5AHIAaQBnAGgAdAAgACgAYwApACAAMgAwADAANgAgAGIAeQAgAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4ACgAKAFAAZQByAG0AaQBzAHMAaQBvAG4AIABpAHMAIABoAGUAcgBlAGIAeQAgAGcAcgBhAG4AdABlAGQALAAgAGYAcgBlAGUAIABvAGYAIABjAGgAYQByAGcAZQAsACAAdABvACAAYQBuAHkAIABwAGUAcgBzAG8AbgAgAG8AYgB0AGEAaQBuAGkAbgBnAAoAYQAgAGMAbwBwAHkAIABvAGYAIAB0AGgAZQAgAGYAbwBuAHQAcwAgAGEAYwBjAG8AbQBwAGEAbgB5AGkAbgBnACAAdABoAGkAcwAgAGwAaQBjAGUAbgBzAGUAIAAoACIARgBvAG4AdABzACIAKQAgAGEAbgBkAAoAYQBzAHMAbwBjAGkAYQB0AGUAZAAgAGQAbwBjAHUAbQBlAG4AdABhAHQAaQBvAG4AIABmAGkAbABlAHMAIAAoAHQAaABlACAAIgBGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACIAKQAsACAAdABvACAAcgBlAHAAcgBvAGQAdQBjAGUACgBhAG4AZAAgAGQAaQBzAHQAcgBpAGIAdQB0AGUAIAB0AGgAZQAgAG0AbwBkAGkAZgBpAGMAYQB0AGkAbwBuAHMAIAB0AG8AIAB0AGgAZQAgAEIAaQB0AHMAdAByAGUAYQBtACAAVgBlAHIAYQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUALAAKAGkAbgBjAGwAdQBkAGkAbgBnACAAdwBpAHQAaABvAHUAdAAgAGwAaQBtAGkAdABhAHQAaQBvAG4AIAB0AGgAZQAgAHIAaQBnAGgAdABzACAAdABvACAAdQBzAGUALAAgAGMAbwBwAHkALAAgAG0AZQByAGcAZQAsACAAcAB1AGIAbABpAHMAaAAsAAoAZABpAHMAdAByAGkAYgB1AHQAZQAsACAAYQBuAGQALwBvAHIAIABzAGUAbABsACAAYwBvAHAAaQBlAHMAIABvAGYAIAB0AGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUALAAgAGEAbgBkACAAdABvACAAcABlAHIAbQBpAHQACgBwAGUAcgBzAG8AbgBzACAAdABvACAAdwBoAG8AbQAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAGkAcwAgAGYAdQByAG4AaQBzAGgAZQBkACAAdABvACAAZABvACAAcwBvACwAIABzAHUAYgBqAGUAYwB0ACAAdABvAAoAdABoAGUAIABmAG8AbABsAG8AdwBpAG4AZwAgAGMAbwBuAGQAaQB0AGkAbwBuAHMAOgAKAAoAVABoAGUAIABhAGIAbwB2AGUAIABjAG8AcAB5AHIAaQBnAGgAdAAgAGEAbgBkACAAdAByAGEAZABlAG0AYQByAGsAIABuAG8AdABpAGMAZQBzACAAYQBuAGQAIAB0AGgAaQBzACAAcABlAHIAbQBpAHMAcwBpAG8AbgAgAG4AbwB0AGkAYwBlAAoAcwBoAGEAbABsACAAYgBlACAAaQBuAGMAbAB1AGQAZQBkACAAaQBuACAAYQBsAGwAIABjAG8AcABpAGUAcwAgAG8AZgAgAG8AbgBlACAAbwByACAAbQBvAHIAZQAgAG8AZgAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAKAHQAeQBwAGUAZgBhAGMAZQBzAC4ACgAKAFQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAG0AYQB5ACAAYgBlACAAbQBvAGQAaQBmAGkAZQBkACwAIABhAGwAdABlAHIAZQBkACwAIABvAHIAIABhAGQAZABlAGQAIAB0AG8ALAAgAGEAbgBkACAAaQBuAAoAcABhAHIAdABpAGMAdQBsAGEAcgAgAHQAaABlACAAZABlAHMAaQBnAG4AcwAgAG8AZgAgAGcAbAB5AHAAaABzACAAbwByACAAYwBoAGEAcgBhAGMAdABlAHIAcwAgAGkAbgAgAHQAaABlACAARgBvAG4AdABzACAAbQBhAHkAIABiAGUACgBtAG8AZABpAGYAaQBlAGQAIABhAG4AZAAgAGEAZABkAGkAdABpAG8AbgBhAGwAIABnAGwAeQBwAGgAcwAgAG8AcgAgAGMAaABhAHIAYQBjAHQAZQByAHMAIABtAGEAeQAgAGIAZQAgAGEAZABkAGUAZAAgAHQAbwAgAHQAaABlAAoARgBvAG4AdABzACwAIABvAG4AbAB5ACAAaQBmACAAdABoAGUAIABmAG8AbgB0AHMAIABhAHIAZQAgAHIAZQBuAGEAbQBlAGQAIAB0AG8AIABuAGEAbQBlAHMAIABuAG8AdAAgAGMAbwBuAHQAYQBpAG4AaQBuAGcAIABlAGkAdABoAGUAcgAKAHQAaABlACAAdwBvAHIAZABzACAAIgBUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAiACAAbwByACAAdABoAGUAIAB3AG8AcgBkACAAIgBBAHIAZQB2ACIALgAKAAoAVABoAGkAcwAgAEwAaQBjAGUAbgBzAGUAIABiAGUAYwBvAG0AZQBzACAAbgB1AGwAbAAgAGEAbgBkACAAdgBvAGkAZAAgAHQAbwAgAHQAaABlACAAZQB4AHQAZQBuAHQAIABhAHAAcABsAGkAYwBhAGIAbABlACAAdABvACAARgBvAG4AdABzAAoAbwByACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAHQAaABhAHQAIABoAGEAcwAgAGIAZQBlAG4AIABtAG8AZABpAGYAaQBlAGQAIABhAG4AZAAgAGkAcwAgAGQAaQBzAHQAcgBpAGIAdQB0AGUAZAAgAHUAbgBkAGUAcgAgAHQAaABlACAACgAiAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoACAAQQByAGUAdgAiACAAbgBhAG0AZQBzAC4ACgAKAFQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAG0AYQB5ACAAYgBlACAAcwBvAGwAZAAgAGEAcwAgAHAAYQByAHQAIABvAGYAIABhACAAbABhAHIAZwBlAHIAIABzAG8AZgB0AHcAYQByAGUAIABwAGEAYwBrAGEAZwBlACAAYgB1AHQACgBuAG8AIABjAG8AcAB5ACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdAB5AHAAZQBmAGEAYwBlAHMAIABtAGEAeQAgAGIAZQAgAHMAbwBsAGQAIABiAHkACgBpAHQAcwBlAGwAZgAuAAoACgBUAEgARQAgAEYATwBOAFQAIABTAE8ARgBUAFcAQQBSAEUAIABJAFMAIABQAFIATwBWAEkARABFAEQAIAAiAEEAUwAgAEkAUwAiACwAIABXAEkAVABIAE8AVQBUACAAVwBBAFIAUgBBAE4AVABZACAATwBGACAAQQBOAFkAIABLAEkATgBEACwACgBFAFgAUABSAEUAUwBTACAATwBSACAASQBNAFAATABJAEUARAAsACAASQBOAEMATABVAEQASQBOAEcAIABCAFUAVAAgAE4ATwBUACAATABJAE0ASQBUAEUARAAgAFQATwAgAEEATgBZACAAVwBBAFIAUgBBAE4AVABJAEUAUwAgAE8ARgAKAE0ARQBSAEMASABBAE4AVABBAEIASQBMAEkAVABZACwAIABGAEkAVABOAEUAUwBTACAARgBPAFIAIABBACAAUABBAFIAVABJAEMAVQBMAEEAUgAgAFAAVQBSAFAATwBTAEUAIABBAE4ARAAgAE4ATwBOAEkATgBGAFIASQBOAEcARQBNAEUATgBUAAoATwBGACAAQwBPAFAAWQBSAEkARwBIAFQALAAgAFAAQQBUAEUATgBUACwAIABUAFIAQQBEAEUATQBBAFIASwAsACAATwBSACAATwBUAEgARQBSACAAUgBJAEcASABUAC4AIABJAE4AIABOAE8AIABFAFYARQBOAFQAIABTAEgAQQBMAEwACgBUAEEAVgBNAEoATwBOAEcAIABCAEEASAAgAEIARQAgAEwASQBBAEIATABFACAARgBPAFIAIABBAE4AWQAgAEMATABBAEkATQAsACAARABBAE0AQQBHAEUAUwAgAE8AUgAgAE8AVABIAEUAUgAgAEwASQBBAEIASQBMAEkAVABZACwACgBJAE4AQwBMAFUARABJAE4ARwAgAEEATgBZACAARwBFAE4ARQBSAEEATAAsACAAUwBQAEUAQwBJAEEATAAsACAASQBOAEQASQBSAEUAQwBUACwAIABJAE4AQwBJAEQARQBOAFQAQQBMACwAIABPAFIAIABDAE8ATgBTAEUAUQBVAEUATgBUAEkAQQBMAAoARABBAE0AQQBHAEUAUwAsACAAVwBIAEUAVABIAEUAUgAgAEkATgAgAEEATgAgAEEAQwBUAEkATwBOACAATwBGACAAQwBPAE4AVABSAEEAQwBUACwAIABUAE8AUgBUACAATwBSACAATwBUAEgARQBSAFcASQBTAEUALAAgAEEAUgBJAFMASQBOAEcACgBGAFIATwBNACwAIABPAFUAVAAgAE8ARgAgAFQASABFACAAVQBTAEUAIABPAFIAIABJAE4AQQBCAEkATABJAFQAWQAgAFQATwAgAFUAUwBFACAAVABIAEUAIABGAE8ATgBUACAAUwBPAEYAVABXAEEAUgBFACAATwBSACAARgBSAE8ATQAKAE8AVABIAEUAUgAgAEQARQBBAEwASQBOAEcAUwAgAEkATgAgAFQASABFACAARgBPAE4AVAAgAFMATwBGAFQAVwBBAFIARQAuAAoACgBFAHgAYwBlAHAAdAAgAGEAcwAgAGMAbwBuAHQAYQBpAG4AZQBkACAAaQBuACAAdABoAGkAcwAgAG4AbwB0AGkAYwBlACwAIAB0AGgAZQAgAG4AYQBtAGUAIABvAGYAIABUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAgAHMAaABhAGwAbAAgAG4AbwB0AAoAYgBlACAAdQBzAGUAZAAgAGkAbgAgAGEAZAB2AGUAcgB0AGkAcwBpAG4AZwAgAG8AcgAgAG8AdABoAGUAcgB3AGkAcwBlACAAdABvACAAcAByAG8AbQBvAHQAZQAgAHQAaABlACAAcwBhAGwAZQAsACAAdQBzAGUAIABvAHIAIABvAHQAaABlAHIACgBkAGUAYQBsAGkAbgBnAHMAIABpAG4AIAB0AGgAaQBzACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAHcAaQB0AGgAbwB1AHQAIABwAHIAaQBvAHIAIAB3AHIAaQB0AHQAZQBuACAAYQB1AHQAaABvAHIAaQB6AGEAdABpAG8AbgAKAGYAcgBvAG0AIABUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAuACAARgBvAHIAIABmAHUAcgB0AGgAZQByACAAaQBuAGYAbwByAG0AYQB0AGkAbwBuACwAIABjAG8AbgB0AGEAYwB0ADoAIAB0AGEAdgBtAGoAbwBuAGcAIABAACAAZgByAGUAZQAKAC4AIABmAHIALgBoAHQAdABwADoALwAvAGQAZQBqAGEAdgB1AC4AcwBvAHUAcgBjAGUAZgBvAHIAZwBlAC4AbgBlAHQALwB3AGkAawBpAC8AaQBuAGQAZQB4AC4AcABoAHAALwBMAGkAYwBlAG4AcwBlAAAAAwAAAAAAAP/YAFoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIACAAC//8AAwABAAAADAAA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';
      const skyFontBold =
        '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BUQPA0MOA0JBJQVC+gNBAREFQSUDQD8PBUD+Az8+DgU/DwM+DgM9PA0FPRYDPA0DO2QDOv4DORQDOP4DNxMDNjUaBTYlAzU0FAU1GgM1wAQ0Cg0FNBQDNIAEMzIMBTMUAzNABDIMAzEwpgUx/gMwAREFMKYDLwwDLhMDLSw6BS36AywVJQUsOgMrZAMqZAMp/gMoFQMnFxEFJx4DJiADJR4DJCMRBUArJB4DIxEDIgANBSL6AyEPAyFABCAUAx8KAx4eAx0cGQUdJQMcDxMFHBkDHLgBAECRBBsNAxoZSwUafQMZAREFGUsDGP4DFxEDFhUlBRb6AxUBEQUVJQMUZAMTEQMS/gMRAREFEf4DEGQDDw4QBQ8TAw/ABA4QAw6ABA0BEQUN+gMMMgMLCg0FCxYDC4AECg0DCkAECf4DCP4DB/4DBgUKBQb+AwUKAwVABAT6AwNkAwIBEQUC/gMBAA0FAREDAA0DAbgBZIWNASsrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysAKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrHQABZgEzAWYAvADpAAABPQCiAPoDHwACAAIAZgFmAAIAAgCsAVQA7AC8AGIBZgGBBIUBVAFmAW0EpAACAWYAfwTNAAAAAgEzAGIAcQAAACUEpAG8ALoA5QBmAYEBjQVIBVoBZgFtAAAAAAACAAIA9gXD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AAMAIBUfAAMAAQQJAAQAIBUfAAMAAQQJAAUAGBU/AAMAAQQJAAYAHhVXAAMAAQQJAAgAIhV1AAMAAQQJAAsAOhWXAAMAAQQJAA0lOhXRAAMAAQQJAA4AaDsLAAMAAQQJABAAFhUBAAMAAQQJABEACBUXQ29weXJpZ2h0IChjKSAyMDAzIGJ5IEJpdHN0cmVhbSwgSW5jLiBBbGwgUmlnaHRzIFJlc2VydmVkLgpDb3B5cmlnaHQgKGMpIDIwMDYgYnkgVGF2bWpvbmcgQmFoLiBBbGwgUmlnaHRzIFJlc2VydmVkLgpEZWphVnUgY2hhbmdlcyBhcmUgaW4gcHVibGljIGRvbWFpbgpEZWphVnUgU2Fuc0JvbGREZWphVnUgU2FucyBCb2xkVmVyc2lvbiAyLjM3RGVqYVZ1U2Fucy1Cb2xkRGVqYVZ1IGZvbnRzIHRlYW1odHRwOi8vZGVqYXZ1LnNvdXJjZWZvcmdlLm5ldEZvbnRzIGFyZSAoYykgQml0c3RyZWFtIChzZWUgYmVsb3cpLiBEZWphVnUgY2hhbmdlcyBhcmUgaW4gcHVibGljIGRvbWFpbi4gR2x5cGhzIGltcG9ydGVkIGZyb20gQXJldiBmb250cyBhcmUgKGMpIFRhdm1qdW5nIEJhaCAoc2VlIGJlbG93KQoKQml0c3RyZWFtIFZlcmEgRm9udHMgQ29weXJpZ2h0Ci0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLQoKQ29weXJpZ2h0IChjKSAyMDAzIGJ5IEJpdHN0cmVhbSwgSW5jLiBBbGwgUmlnaHRzIFJlc2VydmVkLiBCaXRzdHJlYW0gVmVyYSBpcwphIHRyYWRlbWFyayBvZiBCaXRzdHJlYW0sIEluYy4KClBlcm1pc3Npb24gaXMgaGVyZWJ5IGdyYW50ZWQsIGZyZWUgb2YgY2hhcmdlLCB0byBhbnkgcGVyc29uIG9idGFpbmluZyBhIGNvcHkKb2YgdGhlIGZvbnRzIGFjY29tcGFueWluZyB0aGlzIGxpY2Vuc2UgKCJGb250cyIpIGFuZCBhc3NvY2lhdGVkCmRvY3VtZW50YXRpb24gZmlsZXMgKHRoZSAiRm9udCBTb2Z0d2FyZSIpLCB0byByZXByb2R1Y2UgYW5kIGRpc3RyaWJ1dGUgdGhlCkZvbnQgU29mdHdhcmUsIGluY2x1ZGluZyB3aXRob3V0IGxpbWl0YXRpb24gdGhlIHJpZ2h0cyB0byB1c2UsIGNvcHksIG1lcmdlLApwdWJsaXNoLCBkaXN0cmlidXRlLCBhbmQvb3Igc2VsbCBjb3BpZXMgb2YgdGhlIEZvbnQgU29mdHdhcmUsIGFuZCB0byBwZXJtaXQKcGVyc29ucyB0byB3aG9tIHRoZSBGb250IFNvZnR3YXJlIGlzIGZ1cm5pc2hlZCB0byBkbyBzbywgc3ViamVjdCB0byB0aGUKZm9sbG93aW5nIGNvbmRpdGlvbnM6CgpUaGUgYWJvdmUgY29weXJpZ2h0IGFuZCB0cmFkZW1hcmsgbm90aWNlcyBhbmQgdGhpcyBwZXJtaXNzaW9uIG5vdGljZSBzaGFsbApiZSBpbmNsdWRlZCBpbiBhbGwgY29waWVzIG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlIHR5cGVmYWNlcy4KClRoZSBGb250IFNvZnR3YXJlIG1heSBiZSBtb2RpZmllZCwgYWx0ZXJlZCwgb3IgYWRkZWQgdG8sIGFuZCBpbiBwYXJ0aWN1bGFyCnRoZSBkZXNpZ25zIG9mIGdseXBocyBvciBjaGFyYWN0ZXJzIGluIHRoZSBGb250cyBtYXkgYmUgbW9kaWZpZWQgYW5kCmFkZGl0aW9uYWwgZ2x5cGhzIG9yIGNoYXJhY3RlcnMgbWF5IGJlIGFkZGVkIHRvIHRoZSBGb250cywgb25seSBpZiB0aGUgZm9udHMKYXJlIHJlbmFtZWQgdG8gbmFtZXMgbm90IGNvbnRhaW5pbmcgZWl0aGVyIHRoZSB3b3JkcyAiQml0c3RyZWFtIiBvciB0aGUgd29yZAoiVmVyYSIuCgpUaGlzIExpY2Vuc2UgYmVjb21lcyBudWxsIGFuZCB2b2lkIHRvIHRoZSBleHRlbnQgYXBwbGljYWJsZSB0byBGb250cyBvciBGb250ClNvZnR3YXJlIHRoYXQgaGFzIGJlZW4gbW9kaWZpZWQgYW5kIGlzIGRpc3RyaWJ1dGVkIHVuZGVyIHRoZSAiQml0c3RyZWFtClZlcmEiIG5hbWVzLgoKVGhlIEZvbnQgU29mdHdhcmUgbWF5IGJlIHNvbGQgYXMgcGFydCBvZiBhIGxhcmdlciBzb2Z0d2FyZSBwYWNrYWdlIGJ1dCBubwpjb3B5IG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlIHR5cGVmYWNlcyBtYXkgYmUgc29sZCBieSBpdHNlbGYuCgpUSEUgRk9OVCBTT0ZUV0FSRSBJUyBQUk9WSURFRCAiQVMgSVMiLCBXSVRIT1VUIFdBUlJBTlRZIE9GIEFOWSBLSU5ELCBFWFBSRVNTCk9SIElNUExJRUQsIElOQ0xVRElORyBCVVQgTk9UIExJTUlURUQgVE8gQU5ZIFdBUlJBTlRJRVMgT0YgTUVSQ0hBTlRBQklMSVRZLApGSVRORVNTIEZPUiBBIFBBUlRJQ1VMQVIgUFVSUE9TRSBBTkQgTk9OSU5GUklOR0VNRU5UIE9GIENPUFlSSUdIVCwgUEFURU5ULApUUkFERU1BUkssIE9SIE9USEVSIFJJR0hULiBJTiBOTyBFVkVOVCBTSEFMTCBCSVRTVFJFQU0gT1IgVEhFIEdOT01FCkZPVU5EQVRJT04gQkUgTElBQkxFIEZPUiBBTlkgQ0xBSU0sIERBTUFHRVMgT1IgT1RIRVIgTElBQklMSVRZLCBJTkNMVURJTkcKQU5ZIEdFTkVSQUwsIFNQRUNJQUwsIElORElSRUNULCBJTkNJREVOVEFMLCBPUiBDT05TRVFVRU5USUFMIERBTUFHRVMsCldIRVRIRVIgSU4gQU4gQUNUSU9OIE9GIENPTlRSQUNULCBUT1JUIE9SIE9USEVSV0lTRSwgQVJJU0lORyBGUk9NLCBPVVQgT0YKVEhFIFVTRSBPUiBJTkFCSUxJVFkgVE8gVVNFIFRIRSBGT05UIFNPRlRXQVJFIE9SIEZST00gT1RIRVIgREVBTElOR1MgSU4gVEhFCkZPTlQgU09GVFdBUkUuCgpFeGNlcHQgYXMgY29udGFpbmVkIGluIHRoaXMgbm90aWNlLCB0aGUgbmFtZXMgb2YgR25vbWUsIHRoZSBHbm9tZQpGb3VuZGF0aW9uLCBhbmQgQml0c3RyZWFtIEluYy4sIHNoYWxsIG5vdCBiZSB1c2VkIGluIGFkdmVydGlzaW5nIG9yCm90aGVyd2lzZSB0byBwcm9tb3RlIHRoZSBzYWxlLCB1c2Ugb3Igb3RoZXIgZGVhbGluZ3MgaW4gdGhpcyBGb250IFNvZnR3YXJlCndpdGhvdXQgcHJpb3Igd3JpdHRlbiBhdXRob3JpemF0aW9uIGZyb20gdGhlIEdub21lIEZvdW5kYXRpb24gb3IgQml0c3RyZWFtCkluYy4sIHJlc3BlY3RpdmVseS4gRm9yIGZ1cnRoZXIgaW5mb3JtYXRpb24sIGNvbnRhY3Q6IGZvbnRzIGF0IGdub21lIGRvdApvcmcuIAoKQXJldiBGb250cyBDb3B5cmlnaHQKLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tCgpDb3B5cmlnaHQgKGMpIDIwMDYgYnkgVGF2bWpvbmcgQmFoLiBBbGwgUmlnaHRzIFJlc2VydmVkLgoKUGVybWlzc2lvbiBpcyBoZXJlYnkgZ3JhbnRlZCwgZnJlZSBvZiBjaGFyZ2UsIHRvIGFueSBwZXJzb24gb2J0YWluaW5nCmEgY29weSBvZiB0aGUgZm9udHMgYWNjb21wYW55aW5nIHRoaXMgbGljZW5zZSAoIkZvbnRzIikgYW5kCmFzc29jaWF0ZWQgZG9jdW1lbnRhdGlvbiBmaWxlcyAodGhlICJGb250IFNvZnR3YXJlIiksIHRvIHJlcHJvZHVjZQphbmQgZGlzdHJpYnV0ZSB0aGUgbW9kaWZpY2F0aW9ucyB0byB0aGUgQml0c3RyZWFtIFZlcmEgRm9udCBTb2Z0d2FyZSwKaW5jbHVkaW5nIHdpdGhvdXQgbGltaXRhdGlvbiB0aGUgcmlnaHRzIHRvIHVzZSwgY29weSwgbWVyZ2UsIHB1Ymxpc2gsCmRpc3RyaWJ1dGUsIGFuZC9vciBzZWxsIGNvcGllcyBvZiB0aGUgRm9udCBTb2Z0d2FyZSwgYW5kIHRvIHBlcm1pdApwZXJzb25zIHRvIHdob20gdGhlIEZvbnQgU29mdHdhcmUgaXMgZnVybmlzaGVkIHRvIGRvIHNvLCBzdWJqZWN0IHRvCnRoZSBmb2xsb3dpbmcgY29uZGl0aW9uczoKClRoZSBhYm92ZSBjb3B5cmlnaHQgYW5kIHRyYWRlbWFyayBub3RpY2VzIGFuZCB0aGlzIHBlcm1pc3Npb24gbm90aWNlCnNoYWxsIGJlIGluY2x1ZGVkIGluIGFsbCBjb3BpZXMgb2Ygb25lIG9yIG1vcmUgb2YgdGhlIEZvbnQgU29mdHdhcmUKdHlwZWZhY2VzLgoKVGhlIEZvbnQgU29mdHdhcmUgbWF5IGJlIG1vZGlmaWVkLCBhbHRlcmVkLCBvciBhZGRlZCB0bywgYW5kIGluCnBhcnRpY3VsYXIgdGhlIGRlc2lnbnMgb2YgZ2x5cGhzIG9yIGNoYXJhY3RlcnMgaW4gdGhlIEZvbnRzIG1heSBiZQptb2RpZmllZCBhbmQgYWRkaXRpb25hbCBnbHlwaHMgb3IgY2hhcmFjdGVycyBtYXkgYmUgYWRkZWQgdG8gdGhlCkZvbnRzLCBvbmx5IGlmIHRoZSBmb250cyBhcmUgcmVuYW1lZCB0byBuYW1lcyBub3QgY29udGFpbmluZyBlaXRoZXIKdGhlIHdvcmRzICJUYXZtam9uZyBCYWgiIG9yIHRoZSB3b3JkICJBcmV2Ii4KClRoaXMgTGljZW5zZSBiZWNvbWVzIG51bGwgYW5kIHZvaWQgdG8gdGhlIGV4dGVudCBhcHBsaWNhYmxlIHRvIEZvbnRzCm9yIEZvbnQgU29mdHdhcmUgdGhhdCBoYXMgYmVlbiBtb2RpZmllZCBhbmQgaXMgZGlzdHJpYnV0ZWQgdW5kZXIgdGhlIAoiVGF2bWpvbmcgQmFoIEFyZXYiIG5hbWVzLgoKVGhlIEZvbnQgU29mdHdhcmUgbWF5IGJlIHNvbGQgYXMgcGFydCBvZiBhIGxhcmdlciBzb2Z0d2FyZSBwYWNrYWdlIGJ1dApubyBjb3B5IG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlIHR5cGVmYWNlcyBtYXkgYmUgc29sZCBieQppdHNlbGYuCgpUSEUgRk9OVCBTT0ZUV0FSRSBJUyBQUk9WSURFRCAiQVMgSVMiLCBXSVRIT1VUIFdBUlJBTlRZIE9GIEFOWSBLSU5ELApFWFBSRVNTIE9SIElNUExJRUQsIElOQ0xVRElORyBCVVQgTk9UIExJTUlURUQgVE8gQU5ZIFdBUlJBTlRJRVMgT0YKTUVSQ0hBTlRBQklMSVRZLCBGSVRORVNTIEZPUiBBIFBBUlRJQ1VMQVIgUFVSUE9TRSBBTkQgTk9OSU5GUklOR0VNRU5UCk9GIENPUFlSSUdIVCwgUEFURU5ULCBUUkFERU1BUkssIE9SIE9USEVSIFJJR0hULiBJTiBOTyBFVkVOVCBTSEFMTApUQVZNSk9ORyBCQUggQkUgTElBQkxFIEZPUiBBTlkgQ0xBSU0sIERBTUFHRVMgT1IgT1RIRVIgTElBQklMSVRZLApJTkNMVURJTkcgQU5ZIEdFTkVSQUwsIFNQRUNJQUwsIElORElSRUNULCBJTkNJREVOVEFMLCBPUiBDT05TRVFVRU5USUFMCkRBTUFHRVMsIFdIRVRIRVIgSU4gQU4gQUNUSU9OIE9GIENPTlRSQUNULCBUT1JUIE9SIE9USEVSV0lTRSwgQVJJU0lORwpGUk9NLCBPVVQgT0YgVEhFIFVTRSBPUiBJTkFCSUxJVFkgVE8gVVNFIFRIRSBGT05UIFNPRlRXQVJFIE9SIEZST00KT1RIRVIgREVBTElOR1MgSU4gVEhFIEZPTlQgU09GVFdBUkUuCgpFeGNlcHQgYXMgY29udGFpbmVkIGluIHRoaXMgbm90aWNlLCB0aGUgbmFtZSBvZiBUYXZtam9uZyBCYWggc2hhbGwgbm90CmJlIHVzZWQgaW4gYWR2ZXJ0aXNpbmcgb3Igb3RoZXJ3aXNlIHRvIHByb21vdGUgdGhlIHNhbGUsIHVzZSBvciBvdGhlcgpkZWFsaW5ncyBpbiB0aGlzIEZvbnQgU29mdHdhcmUgd2l0aG91dCBwcmlvciB3cml0dGVuIGF1dGhvcml6YXRpb24KZnJvbSBUYXZtam9uZyBCYWguIEZvciBmdXJ0aGVyIGluZm9ybWF0aW9uLCBjb250YWN0OiB0YXZtam9uZyBAIGZyZWUKLiBmci5odHRwOi8vZGVqYXZ1LnNvdXJjZWZvcmdlLm5ldC93aWtpL2luZGV4LnBocC9MaWNlbnNlAEMAbwBwAHkAcgBpAGcAaAB0ACAAKABjACkAIAAyADAAMAAzACAAYgB5ACAAQgBpAHQAcwB0AHIAZQBhAG0ALAAgAEkAbgBjAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4ACgBDAG8AcAB5AHIAaQBnAGgAdAAgACgAYwApACAAMgAwADAANgAgAGIAeQAgAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4ACgBEAGUAagBhAFYAdQAgAGMAaABhAG4AZwBlAHMAIABhAHIAZQAgAGkAbgAgAHAAdQBiAGwAaQBjACAAZABvAG0AYQBpAG4ACgBEAGUAagBhAFYAdQAgAFMAYQBuAHMAQgBvAGwAZABEAGUAagBhAFYAdQAgAFMAYQBuAHMAIABCAG8AbABkAFYAZQByAHMAaQBvAG4AIAAyAC4AMwA3AEQAZQBqAGEAVgB1AFMAYQBuAHMALQBCAG8AbABkAEQAZQBqAGEAVgB1ACAAZgBvAG4AdABzACAAdABlAGEAbQBoAHQAdABwADoALwAvAGQAZQBqAGEAdgB1AC4AcwBvAHUAcgBjAGUAZgBvAHIAZwBlAC4AbgBlAHQARgBvAG4AdABzACAAYQByAGUAIAAoAGMAKQAgAEIAaQB0AHMAdAByAGUAYQBtACAAKABzAGUAZQAgAGIAZQBsAG8AdwApAC4AIABEAGUAagBhAFYAdQAgAGMAaABhAG4AZwBlAHMAIABhAHIAZQAgAGkAbgAgAHAAdQBiAGwAaQBjACAAZABvAG0AYQBpAG4ALgAgAEcAbAB5AHAAaABzACAAaQBtAHAAbwByAHQAZQBkACAAZgByAG8AbQAgAEEAcgBlAHYAIABmAG8AbgB0AHMAIABhAHIAZQAgACgAYwApACAAVABhAHYAbQBqAHUAbgBnACAAQgBhAGgAIAAoAHMAZQBlACAAYgBlAGwAbwB3ACkACgAKAEIAaQB0AHMAdAByAGUAYQBtACAAVgBlAHIAYQAgAEYAbwBuAHQAcwAgAEMAbwBwAHkAcgBpAGcAaAB0AAoALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ACgAKAEMAbwBwAHkAcgBpAGcAaAB0ACAAKABjACkAIAAyADAAMAAzACAAYgB5ACAAQgBpAHQAcwB0AHIAZQBhAG0ALAAgAEkAbgBjAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4AIABCAGkAdABzAHQAcgBlAGEAbQAgAFYAZQByAGEAIABpAHMACgBhACAAdAByAGEAZABlAG0AYQByAGsAIABvAGYAIABCAGkAdABzAHQAcgBlAGEAbQAsACAASQBuAGMALgAKAAoAUABlAHIAbQBpAHMAcwBpAG8AbgAgAGkAcwAgAGgAZQByAGUAYgB5ACAAZwByAGEAbgB0AGUAZAAsACAAZgByAGUAZQAgAG8AZgAgAGMAaABhAHIAZwBlACwAIAB0AG8AIABhAG4AeQAgAHAAZQByAHMAbwBuACAAbwBiAHQAYQBpAG4AaQBuAGcAIABhACAAYwBvAHAAeQAKAG8AZgAgAHQAaABlACAAZgBvAG4AdABzACAAYQBjAGMAbwBtAHAAYQBuAHkAaQBuAGcAIAB0AGgAaQBzACAAbABpAGMAZQBuAHMAZQAgACgAIgBGAG8AbgB0AHMAIgApACAAYQBuAGQAIABhAHMAcwBvAGMAaQBhAHQAZQBkAAoAZABvAGMAdQBtAGUAbgB0AGEAdABpAG8AbgAgAGYAaQBsAGUAcwAgACgAdABoAGUAIAAiAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIgApACwAIAB0AG8AIAByAGUAcAByAG8AZAB1AGMAZQAgAGEAbgBkACAAZABpAHMAdAByAGkAYgB1AHQAZQAgAHQAaABlAAoARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAsACAAaQBuAGMAbAB1AGQAaQBuAGcAIAB3AGkAdABoAG8AdQB0ACAAbABpAG0AaQB0AGEAdABpAG8AbgAgAHQAaABlACAAcgBpAGcAaAB0AHMAIAB0AG8AIAB1AHMAZQAsACAAYwBvAHAAeQAsACAAbQBlAHIAZwBlACwACgBwAHUAYgBsAGkAcwBoACwAIABkAGkAcwB0AHIAaQBiAHUAdABlACwAIABhAG4AZAAvAG8AcgAgAHMAZQBsAGwAIABjAG8AcABpAGUAcwAgAG8AZgAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAsACAAYQBuAGQAIAB0AG8AIABwAGUAcgBtAGkAdAAKAHAAZQByAHMAbwBuAHMAIAB0AG8AIAB3AGgAbwBtACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAaQBzACAAZgB1AHIAbgBpAHMAaABlAGQAIAB0AG8AIABkAG8AIABzAG8ALAAgAHMAdQBiAGoAZQBjAHQAIAB0AG8AIAB0AGgAZQAKAGYAbwBsAGwAbwB3AGkAbgBnACAAYwBvAG4AZABpAHQAaQBvAG4AcwA6AAoACgBUAGgAZQAgAGEAYgBvAHYAZQAgAGMAbwBwAHkAcgBpAGcAaAB0ACAAYQBuAGQAIAB0AHIAYQBkAGUAbQBhAHIAawAgAG4AbwB0AGkAYwBlAHMAIABhAG4AZAAgAHQAaABpAHMAIABwAGUAcgBtAGkAcwBzAGkAbwBuACAAbgBvAHQAaQBjAGUAIABzAGgAYQBsAGwACgBiAGUAIABpAG4AYwBsAHUAZABlAGQAIABpAG4AIABhAGwAbAAgAGMAbwBwAGkAZQBzACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdAB5AHAAZQBmAGEAYwBlAHMALgAKAAoAVABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAbQBhAHkAIABiAGUAIABtAG8AZABpAGYAaQBlAGQALAAgAGEAbAB0AGUAcgBlAGQALAAgAG8AcgAgAGEAZABkAGUAZAAgAHQAbwAsACAAYQBuAGQAIABpAG4AIABwAGEAcgB0AGkAYwB1AGwAYQByAAoAdABoAGUAIABkAGUAcwBpAGcAbgBzACAAbwBmACAAZwBsAHkAcABoAHMAIABvAHIAIABjAGgAYQByAGEAYwB0AGUAcgBzACAAaQBuACAAdABoAGUAIABGAG8AbgB0AHMAIABtAGEAeQAgAGIAZQAgAG0AbwBkAGkAZgBpAGUAZAAgAGEAbgBkAAoAYQBkAGQAaQB0AGkAbwBuAGEAbAAgAGcAbAB5AHAAaABzACAAbwByACAAYwBoAGEAcgBhAGMAdABlAHIAcwAgAG0AYQB5ACAAYgBlACAAYQBkAGQAZQBkACAAdABvACAAdABoAGUAIABGAG8AbgB0AHMALAAgAG8AbgBsAHkAIABpAGYAIAB0AGgAZQAgAGYAbwBuAHQAcwAKAGEAcgBlACAAcgBlAG4AYQBtAGUAZAAgAHQAbwAgAG4AYQBtAGUAcwAgAG4AbwB0ACAAYwBvAG4AdABhAGkAbgBpAG4AZwAgAGUAaQB0AGgAZQByACAAdABoAGUAIAB3AG8AcgBkAHMAIAAiAEIAaQB0AHMAdAByAGUAYQBtACIAIABvAHIAIAB0AGgAZQAgAHcAbwByAGQACgAiAFYAZQByAGEAIgAuAAoACgBUAGgAaQBzACAATABpAGMAZQBuAHMAZQAgAGIAZQBjAG8AbQBlAHMAIABuAHUAbABsACAAYQBuAGQAIAB2AG8AaQBkACAAdABvACAAdABoAGUAIABlAHgAdABlAG4AdAAgAGEAcABwAGwAaQBjAGEAYgBsAGUAIAB0AG8AIABGAG8AbgB0AHMAIABvAHIAIABGAG8AbgB0AAoAUwBvAGYAdAB3AGEAcgBlACAAdABoAGEAdAAgAGgAYQBzACAAYgBlAGUAbgAgAG0AbwBkAGkAZgBpAGUAZAAgAGEAbgBkACAAaQBzACAAZABpAHMAdAByAGkAYgB1AHQAZQBkACAAdQBuAGQAZQByACAAdABoAGUAIAAiAEIAaQB0AHMAdAByAGUAYQBtAAoAVgBlAHIAYQAiACAAbgBhAG0AZQBzAC4ACgAKAFQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAG0AYQB5ACAAYgBlACAAcwBvAGwAZAAgAGEAcwAgAHAAYQByAHQAIABvAGYAIABhACAAbABhAHIAZwBlAHIAIABzAG8AZgB0AHcAYQByAGUAIABwAGEAYwBrAGEAZwBlACAAYgB1AHQAIABuAG8ACgBjAG8AcAB5ACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdAB5AHAAZQBmAGEAYwBlAHMAIABtAGEAeQAgAGIAZQAgAHMAbwBsAGQAIABiAHkAIABpAHQAcwBlAGwAZgAuAAoACgBUAEgARQAgAEYATwBOAFQAIABTAE8ARgBUAFcAQQBSAEUAIABJAFMAIABQAFIATwBWAEkARABFAEQAIAAiAEEAUwAgAEkAUwAiACwAIABXAEkAVABIAE8AVQBUACAAVwBBAFIAUgBBAE4AVABZACAATwBGACAAQQBOAFkAIABLAEkATgBEACwAIABFAFgAUABSAEUAUwBTAAoATwBSACAASQBNAFAATABJAEUARAAsACAASQBOAEMATABVAEQASQBOAEcAIABCAFUAVAAgAE4ATwBUACAATABJAE0ASQBUAEUARAAgAFQATwAgAEEATgBZACAAVwBBAFIAUgBBAE4AVABJAEUAUwAgAE8ARgAgAE0ARQBSAEMASABBAE4AVABBAEIASQBMAEkAVABZACwACgBGAEkAVABOAEUAUwBTACAARgBPAFIAIABBACAAUABBAFIAVABJAEMAVQBMAEEAUgAgAFAAVQBSAFAATwBTAEUAIABBAE4ARAAgAE4ATwBOAEkATgBGAFIASQBOAEcARQBNAEUATgBUACAATwBGACAAQwBPAFAAWQBSAEkARwBIAFQALAAgAFAAQQBUAEUATgBUACwACgBUAFIAQQBEAEUATQBBAFIASwAsACAATwBSACAATwBUAEgARQBSACAAUgBJAEcASABUAC4AIABJAE4AIABOAE8AIABFAFYARQBOAFQAIABTAEgAQQBMAEwAIABCAEkAVABTAFQAUgBFAEEATQAgAE8AUgAgAFQASABFACAARwBOAE8ATQBFAAoARgBPAFUATgBEAEEAVABJAE8ATgAgAEIARQAgAEwASQBBAEIATABFACAARgBPAFIAIABBAE4AWQAgAEMATABBAEkATQAsACAARABBAE0AQQBHAEUAUwAgAE8AUgAgAE8AVABIAEUAUgAgAEwASQBBAEIASQBMAEkAVABZACwAIABJAE4AQwBMAFUARABJAE4ARwAKAEEATgBZACAARwBFAE4ARQBSAEEATAAsACAAUwBQAEUAQwBJAEEATAAsACAASQBOAEQASQBSAEUAQwBUACwAIABJAE4AQwBJAEQARQBOAFQAQQBMACwAIABPAFIAIABDAE8ATgBTAEUAUQBVAEUATgBUAEkAQQBMACAARABBAE0AQQBHAEUAUwAsAAoAVwBIAEUAVABIAEUAUgAgAEkATgAgAEEATgAgAEEAQwBUAEkATwBOACAATwBGACAAQwBPAE4AVABSAEEAQwBUACwAIABUAE8AUgBUACAATwBSACAATwBUAEgARQBSAFcASQBTAEUALAAgAEEAUgBJAFMASQBOAEcAIABGAFIATwBNACwAIABPAFUAVAAgAE8ARgAKAFQASABFACAAVQBTAEUAIABPAFIAIABJAE4AQQBCAEkATABJAFQAWQAgAFQATwAgAFUAUwBFACAAVABIAEUAIABGAE8ATgBUACAAUwBPAEYAVABXAEEAUgBFACAATwBSACAARgBSAE8ATQAgAE8AVABIAEUAUgAgAEQARQBBAEwASQBOAEcAUwAgAEkATgAgAFQASABFAAoARgBPAE4AVAAgAFMATwBGAFQAVwBBAFIARQAuAAoACgBFAHgAYwBlAHAAdAAgAGEAcwAgAGMAbwBuAHQAYQBpAG4AZQBkACAAaQBuACAAdABoAGkAcwAgAG4AbwB0AGkAYwBlACwAIAB0AGgAZQAgAG4AYQBtAGUAcwAgAG8AZgAgAEcAbgBvAG0AZQAsACAAdABoAGUAIABHAG4AbwBtAGUACgBGAG8AdQBuAGQAYQB0AGkAbwBuACwAIABhAG4AZAAgAEIAaQB0AHMAdAByAGUAYQBtACAASQBuAGMALgAsACAAcwBoAGEAbABsACAAbgBvAHQAIABiAGUAIAB1AHMAZQBkACAAaQBuACAAYQBkAHYAZQByAHQAaQBzAGkAbgBnACAAbwByAAoAbwB0AGgAZQByAHcAaQBzAGUAIAB0AG8AIABwAHIAbwBtAG8AdABlACAAdABoAGUAIABzAGEAbABlACwAIAB1AHMAZQAgAG8AcgAgAG8AdABoAGUAcgAgAGQAZQBhAGwAaQBuAGcAcwAgAGkAbgAgAHQAaABpAHMAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlAAoAdwBpAHQAaABvAHUAdAAgAHAAcgBpAG8AcgAgAHcAcgBpAHQAdABlAG4AIABhAHUAdABoAG8AcgBpAHoAYQB0AGkAbwBuACAAZgByAG8AbQAgAHQAaABlACAARwBuAG8AbQBlACAARgBvAHUAbgBkAGEAdABpAG8AbgAgAG8AcgAgAEIAaQB0AHMAdAByAGUAYQBtAAoASQBuAGMALgAsACAAcgBlAHMAcABlAGMAdABpAHYAZQBsAHkALgAgAEYAbwByACAAZgB1AHIAdABoAGUAcgAgAGkAbgBmAG8AcgBtAGEAdABpAG8AbgAsACAAYwBvAG4AdABhAGMAdAA6ACAAZgBvAG4AdABzACAAYQB0ACAAZwBuAG8AbQBlACAAZABvAHQACgBvAHIAZwAuACAACgAKAEEAcgBlAHYAIABGAG8AbgB0AHMAIABDAG8AcAB5AHIAaQBnAGgAdAAKAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAAoACgBDAG8AcAB5AHIAaQBnAGgAdAAgACgAYwApACAAMgAwADAANgAgAGIAeQAgAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoAC4AIABBAGwAbAAgAFIAaQBnAGgAdABzACAAUgBlAHMAZQByAHYAZQBkAC4ACgAKAFAAZQByAG0AaQBzAHMAaQBvAG4AIABpAHMAIABoAGUAcgBlAGIAeQAgAGcAcgBhAG4AdABlAGQALAAgAGYAcgBlAGUAIABvAGYAIABjAGgAYQByAGcAZQAsACAAdABvACAAYQBuAHkAIABwAGUAcgBzAG8AbgAgAG8AYgB0AGEAaQBuAGkAbgBnAAoAYQAgAGMAbwBwAHkAIABvAGYAIAB0AGgAZQAgAGYAbwBuAHQAcwAgAGEAYwBjAG8AbQBwAGEAbgB5AGkAbgBnACAAdABoAGkAcwAgAGwAaQBjAGUAbgBzAGUAIAAoACIARgBvAG4AdABzACIAKQAgAGEAbgBkAAoAYQBzAHMAbwBjAGkAYQB0AGUAZAAgAGQAbwBjAHUAbQBlAG4AdABhAHQAaQBvAG4AIABmAGkAbABlAHMAIAAoAHQAaABlACAAIgBGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACIAKQAsACAAdABvACAAcgBlAHAAcgBvAGQAdQBjAGUACgBhAG4AZAAgAGQAaQBzAHQAcgBpAGIAdQB0AGUAIAB0AGgAZQAgAG0AbwBkAGkAZgBpAGMAYQB0AGkAbwBuAHMAIAB0AG8AIAB0AGgAZQAgAEIAaQB0AHMAdAByAGUAYQBtACAAVgBlAHIAYQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUALAAKAGkAbgBjAGwAdQBkAGkAbgBnACAAdwBpAHQAaABvAHUAdAAgAGwAaQBtAGkAdABhAHQAaQBvAG4AIAB0AGgAZQAgAHIAaQBnAGgAdABzACAAdABvACAAdQBzAGUALAAgAGMAbwBwAHkALAAgAG0AZQByAGcAZQAsACAAcAB1AGIAbABpAHMAaAAsAAoAZABpAHMAdAByAGkAYgB1AHQAZQAsACAAYQBuAGQALwBvAHIAIABzAGUAbABsACAAYwBvAHAAaQBlAHMAIABvAGYAIAB0AGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUALAAgAGEAbgBkACAAdABvACAAcABlAHIAbQBpAHQACgBwAGUAcgBzAG8AbgBzACAAdABvACAAdwBoAG8AbQAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAGkAcwAgAGYAdQByAG4AaQBzAGgAZQBkACAAdABvACAAZABvACAAcwBvACwAIABzAHUAYgBqAGUAYwB0ACAAdABvAAoAdABoAGUAIABmAG8AbABsAG8AdwBpAG4AZwAgAGMAbwBuAGQAaQB0AGkAbwBuAHMAOgAKAAoAVABoAGUAIABhAGIAbwB2AGUAIABjAG8AcAB5AHIAaQBnAGgAdAAgAGEAbgBkACAAdAByAGEAZABlAG0AYQByAGsAIABuAG8AdABpAGMAZQBzACAAYQBuAGQAIAB0AGgAaQBzACAAcABlAHIAbQBpAHMAcwBpAG8AbgAgAG4AbwB0AGkAYwBlAAoAcwBoAGEAbABsACAAYgBlACAAaQBuAGMAbAB1AGQAZQBkACAAaQBuACAAYQBsAGwAIABjAG8AcABpAGUAcwAgAG8AZgAgAG8AbgBlACAAbwByACAAbQBvAHIAZQAgAG8AZgAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAKAHQAeQBwAGUAZgBhAGMAZQBzAC4ACgAKAFQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAG0AYQB5ACAAYgBlACAAbQBvAGQAaQBmAGkAZQBkACwAIABhAGwAdABlAHIAZQBkACwAIABvAHIAIABhAGQAZABlAGQAIAB0AG8ALAAgAGEAbgBkACAAaQBuAAoAcABhAHIAdABpAGMAdQBsAGEAcgAgAHQAaABlACAAZABlAHMAaQBnAG4AcwAgAG8AZgAgAGcAbAB5AHAAaABzACAAbwByACAAYwBoAGEAcgBhAGMAdABlAHIAcwAgAGkAbgAgAHQAaABlACAARgBvAG4AdABzACAAbQBhAHkAIABiAGUACgBtAG8AZABpAGYAaQBlAGQAIABhAG4AZAAgAGEAZABkAGkAdABpAG8AbgBhAGwAIABnAGwAeQBwAGgAcwAgAG8AcgAgAGMAaABhAHIAYQBjAHQAZQByAHMAIABtAGEAeQAgAGIAZQAgAGEAZABkAGUAZAAgAHQAbwAgAHQAaABlAAoARgBvAG4AdABzACwAIABvAG4AbAB5ACAAaQBmACAAdABoAGUAIABmAG8AbgB0AHMAIABhAHIAZQAgAHIAZQBuAGEAbQBlAGQAIAB0AG8AIABuAGEAbQBlAHMAIABuAG8AdAAgAGMAbwBuAHQAYQBpAG4AaQBuAGcAIABlAGkAdABoAGUAcgAKAHQAaABlACAAdwBvAHIAZABzACAAIgBUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAiACAAbwByACAAdABoAGUAIAB3AG8AcgBkACAAIgBBAHIAZQB2ACIALgAKAAoAVABoAGkAcwAgAEwAaQBjAGUAbgBzAGUAIABiAGUAYwBvAG0AZQBzACAAbgB1AGwAbAAgAGEAbgBkACAAdgBvAGkAZAAgAHQAbwAgAHQAaABlACAAZQB4AHQAZQBuAHQAIABhAHAAcABsAGkAYwBhAGIAbABlACAAdABvACAARgBvAG4AdABzAAoAbwByACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAHQAaABhAHQAIABoAGEAcwAgAGIAZQBlAG4AIABtAG8AZABpAGYAaQBlAGQAIABhAG4AZAAgAGkAcwAgAGQAaQBzAHQAcgBpAGIAdQB0AGUAZAAgAHUAbgBkAGUAcgAgAHQAaABlACAACgAiAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoACAAQQByAGUAdgAiACAAbgBhAG0AZQBzAC4ACgAKAFQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAG0AYQB5ACAAYgBlACAAcwBvAGwAZAAgAGEAcwAgAHAAYQByAHQAIABvAGYAIABhACAAbABhAHIAZwBlAHIAIABzAG8AZgB0AHcAYQByAGUAIABwAGEAYwBrAGEAZwBlACAAYgB1AHQACgBuAG8AIABjAG8AcAB5ACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdAB5AHAAZQBmAGEAYwBlAHMAIABtAGEAeQAgAGIAZQAgAHMAbwBsAGQAIABiAHkACgBpAHQAcwBlAGwAZgAuAAoACgBUAEgARQAgAEYATwBOAFQAIABTAE8ARgBUAFcAQQBSAEUAIABJAFMAIABQAFIATwBWAEkARABFAEQAIAAiAEEAUwAgAEkAUwAiACwAIABXAEkAVABIAE8AVQBUACAAVwBBAFIAUgBBAE4AVABZACAATwBGACAAQQBOAFkAIABLAEkATgBEACwACgBFAFgAUABSAEUAUwBTACAATwBSACAASQBNAFAATABJAEUARAAsACAASQBOAEMATABVAEQASQBOAEcAIABCAFUAVAAgAE4ATwBUACAATABJAE0ASQBUAEUARAAgAFQATwAgAEEATgBZACAAVwBBAFIAUgBBAE4AVABJAEUAUwAgAE8ARgAKAE0ARQBSAEMASABBAE4AVABBAEIASQBMAEkAVABZACwAIABGAEkAVABOAEUAUwBTACAARgBPAFIAIABBACAAUABBAFIAVABJAEMAVQBMAEEAUgAgAFAAVQBSAFAATwBTAEUAIABBAE4ARAAgAE4ATwBOAEkATgBGAFIASQBOAEcARQBNAEUATgBUAAoATwBGACAAQwBPAFAAWQBSAEkARwBIAFQALAAgAFAAQQBUAEUATgBUACwAIABUAFIAQQBEAEUATQBBAFIASwAsACAATwBSACAATwBUAEgARQBSACAAUgBJAEcASABUAC4AIABJAE4AIABOAE8AIABFAFYARQBOAFQAIABTAEgAQQBMAEwACgBUAEEAVgBNAEoATwBOAEcAIABCAEEASAAgAEIARQAgAEwASQBBAEIATABFACAARgBPAFIAIABBAE4AWQAgAEMATABBAEkATQAsACAARABBAE0AQQBHAEUAUwAgAE8AUgAgAE8AVABIAEUAUgAgAEwASQBBAEIASQBMAEkAVABZACwACgBJAE4AQwBMAFUARABJAE4ARwAgAEEATgBZACAARwBFAE4ARQBSAEEATAAsACAAUwBQAEUAQwBJAEEATAAsACAASQBOAEQASQBSAEUAQwBUACwAIABJAE4AQwBJAEQARQBOAFQAQQBMACwAIABPAFIAIABDAE8ATgBTAEUAUQBVAEUATgBUAEkAQQBMAAoARABBAE0AQQBHAEUAUwAsACAAVwBIAEUAVABIAEUAUgAgAEkATgAgAEEATgAgAEEAQwBUAEkATwBOACAATwBGACAAQwBPAE4AVABSAEEAQwBUACwAIABUAE8AUgBUACAATwBSACAATwBUAEgARQBSAFcASQBTAEUALAAgAEEAUgBJAFMASQBOAEcACgBGAFIATwBNACwAIABPAFUAVAAgAE8ARgAgAFQASABFACAAVQBTAEUAIABPAFIAIABJAE4AQQBCAEkATABJAFQAWQAgAFQATwAgAFUAUwBFACAAVABIAEUAIABGAE8ATgBUACAAUwBPAEYAVABXAEEAUgBFACAATwBSACAARgBSAE8ATQAKAE8AVABIAEUAUgAgAEQARQBBAEwASQBOAEcAUwAgAEkATgAgAFQASABFACAARgBPAE4AVAAgAFMATwBGAFQAVwBBAFIARQAuAAoACgBFAHgAYwBlAHAAdAAgAGEAcwAgAGMAbwBuAHQAYQBpAG4AZQBkACAAaQBuACAAdABoAGkAcwAgAG4AbwB0AGkAYwBlACwAIAB0AGgAZQAgAG4AYQBtAGUAIABvAGYAIABUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAgAHMAaABhAGwAbAAgAG4AbwB0AAoAYgBlACAAdQBzAGUAZAAgAGkAbgAgAGEAZAB2AGUAcgB0AGkAcwBpAG4AZwAgAG8AcgAgAG8AdABoAGUAcgB3AGkAcwBlACAAdABvACAAcAByAG8AbQBvAHQAZQAgAHQAaABlACAAcwBhAGwAZQAsACAAdQBzAGUAIABvAHIAIABvAHQAaABlAHIACgBkAGUAYQBsAGkAbgBnAHMAIABpAG4AIAB0AGgAaQBzACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAgAHcAaQB0AGgAbwB1AHQAIABwAHIAaQBvAHIAIAB3AHIAaQB0AHQAZQBuACAAYQB1AHQAaABvAHIAaQB6AGEAdABpAG8AbgAKAGYAcgBvAG0AIABUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAuACAARgBvAHIAIABmAHUAcgB0AGgAZQByACAAaQBuAGYAbwByAG0AYQB0AGkAbwBuACwAIABjAG8AbgB0AGEAYwB0ADoAIAB0AGEAdgBtAGoAbwBuAGcAIABAACAAZgByAGUAZQAKAC4AIABmAHIALgBoAHQAdABwADoALwAvAGQAZQBqAGEAdgB1AC4AcwBvAHUAcgBjAGUAZgBvAHIAZwBlAC4AbgBlAHQALwB3AGkAawBpAC8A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';
      doc.addFileToVFS('DejaVuSans.ttf', skyFontRegular);
      doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
      doc.addFileToVFS('DejaVuSans-Bold.ttf', skyFontBold);
      doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
      doc.setFont('DejaVuSans', 'normal');
      const pageW = 210,
        pageH = 297,
        left = 15,
        right = 195,
        usable = 180;
      let y = 16;
      const navy: [number, number, number] = [8, 46, 98];
      const blue: [number, number, number] = [7, 86, 165];
      const pale: [number, number, number] = [237, 244, 253];
      const ink: [number, number, number] = [20, 43, 74];
      const grey: [number, number, number] = [94, 113, 141];
      const ensure = (height: number) => {
        if (y + height > pageH - 17) {
          doc.addPage();
          y = 17;
        }
      };
      const line = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        color: [number, number, number] = [220, 230, 242]
      ) => {
        doc.setDrawColor(...color);
        doc.setLineWidth(0.25);
        doc.line(x1, y1, x2, y2);
      };
      const text = (
        value: any,
        x: number,
        yy: number,
        width: number,
        size = 9,
        color: [number, number, number] = ink,
        bold = false
      ) => {
        const content = safeText(value);
        doc.setFont('DejaVuSans', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(...color);
        const wrapped = doc.splitTextToSize(content, width);
        doc.text(wrapped, x, yy);
        return wrapped.length * (size * 0.42) + 1.5;
      };
      const section = (title: string) => {
        ensure(13);
        y += 4;
        text(title, left, y, usable, 12, navy, true);
        y += 3;
        doc.setFillColor(230, 182, 76);
        doc.rect(left, y, 13, 1, 'F');
        y += 6;
      };

      // Kurumsal başlık
      doc.setFillColor(...navy);
      doc.rect(0, 0, pageW, 43, 'F');
      try {
        doc.addImage(
          SKY_LOGO_DATA_URI,
          'PNG',
          left,
          7,
          25,
          25,
          undefined,
          'FAST'
        );
      } catch (_) {}
      text('SKY', 44, 17, 70, 18, [255, 255, 255], true);
      text(
        'SİGORTA ARACILIK HİZMETLERİ',
        44,
        24,
        105,
        9,
        [255, 255, 255],
        true
      );
      text(
        'Doğru Sigorta, Doğru Rehberlik.',
        44,
        31,
        105,
        7,
        [218, 232, 250],
        false
      );
      doc.setFont('DejaVuSans', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(218, 232, 250);
      doc.text('SİGORTA ÇÖZÜMLERİ', right, 14, { align: 'right' });
      doc.setFontSize(15);
      doc.setTextColor(255, 255, 255);
      doc.text('TEKLİF SUNUMU', right, 23, { align: 'right' });
      y = 53;

      // Teklif özeti: neon vurgulu konuşma balonu
      doc.setDrawColor(35, 211, 255);
      doc.setLineWidth(0.9);
      doc.setFillColor(7, 35, 83);
      doc.roundedRect(left, y, usable, 31, 4, 4, 'FD');
      doc.setFillColor(28, 198, 255);
      doc.circle(left + 7, y + 7, 1.2, 'F');
      doc.setFillColor(111, 91, 255);
      doc.circle(left + 11, y + 7, 0.8, 'F');
      text(
        'SİZE ÖZEL HAZIRLANDI',
        left + 7,
        y + 8,
        usable - 14,
        7,
        [114, 226, 255],
        true
      );
      text(
        `${safeText(q.branch)} Sigorta Teklif Karşılaştırması`,
        left + 7,
        y + 17,
        usable - 14,
        13,
        [255, 255, 255],
        true
      );
      text(
        'İhtiyaçlarınıza uygun seçenekleri karşılaştırın, bilinçli karar verin.',
        left + 7,
        y + 25,
        usable - 14,
        7.5,
        [228, 239, 255]
      );
      y += 38;

      text(
        `Sayın ${
          customer?.full_name || 'Değerli Müşterimiz'
        }, ihtiyaçlarınızı dikkate alarak hazırladığımız teklif seçeneklerini bilgilerinize sunarız.`,
        left,
        y,
        usable,
        9,
        ink,
        false
      );
      y += 12;
      doc.setFillColor(242, 246, 252);
      doc.roundedRect(left, y, usable, 15, 2, 2, 'F');
      text(
        `Müşteri: ${customer?.full_name || '—'}`,
        left + 4,
        y + 6,
        75,
        8,
        ink,
        true
      );
      if (['Trafik', 'Kasko', 'Trafiğim Tamam Sigortası'].includes(q.branch)) {
        text(`Plaka: ${q.plate || '—'}`, left + 83, y + 6, 42, 8, ink, true);
        text(
          `Teklif tarihi: ${dateTR(q.quote_date)}`,
          left + 128,
          y + 6,
          48,
          8,
          ink,
          true
        );
      } else {
        text(
          `Teklif tarihi: ${dateTR(q.quote_date)}`,
          left + 105,
          y + 6,
          68,
          8,
          ink,
          true
        );
      }
      y += 21;

      if (details.length) {
        section('Sigorta bilgileri');
        for (const [label, value] of details) {
          ensure(8);
          const h = Math.max(
            text(`${label}:`, left + 2, y, 43, 8, grey, true),
            text(value, left + 48, y, 125, 8, ink, false)
          );
          y += h + 2;
          line(left, y, right, y);
          y += 2;
        }
      }

      if (trafficSupplementaryCoverages.length) {
        section('Trafiğim Tamam Sigortası teminatları');
        for (const [
          name,
          limit,
          description,
        ] of trafficSupplementaryCoverages) {
          ensure(12);
          const limitText =
            limit && String(limit).trim()
              ? `Limit: ${limit}`
              : 'Limit: Teklif/poliçe üzerinden teyit edilecek';
          y +=
            text(
              `• ${name} — ${limitText}`,
              left + 2,
              y,
              usable - 4,
              8,
              ink,
              true
            ) + 1;
          y +=
            text(String(description), left + 5, y, usable - 7, 7, grey, false) +
            2;
        }
      }

      if (manualCoverages.length) {
        section('Branşa özel teminatlar');
        for (const coverageItem of manualCoverages) {
          const lineText = [
            coverageItem.name,
            coverageItem.limit,
            coverageItem.note,
          ]
            .filter(Boolean)
            .join(' — ');
          ensure(8);
          y +=
            text(`• ${lineText}`, left + 2, y, usable - 4, 8, ink, false) + 2;
        }
      }

      section('Şirket tekliflerinin karşılaştırılması');
      const hideCompanyNames =
        branchData.hide_company_names === true ||
        branchData.hide_company_names === 'true';
      const cols = hideCompanyNames
        ? [left, left + 48, left + 86, left + 112, right]
        : [left, left + 40, left + 74, left + 104, right];
      const headers = [
        hideCompanyNames ? 'SEÇENEK' : 'ŞİRKET',
        'TOPLAM PRİM',
        'ÖDEME',
        'TEMİNATLAR / AÇIKLAMALAR',
      ];
      doc.setFillColor(...pale);
      doc.roundedRect(left, y, usable, 10, 1.5, 1.5, 'F');
      headers.forEach((h, index) =>
        text(
          h,
          cols[index] + 1.5,
          y + 6.5,
          cols[index + 1] - cols[index] - 3,
          6,
          navy,
          true
        )
      );
      y += 12;
      const offerRows = approved.length ? approved : [];
      if (!offerRows.length) {
        text(
          'Müşteriye sunulabilir onaylı teklif bulunmuyor.',
          left + 2,
          y,
          usable - 4,
          8,
          grey
        );
        y += 9;
      }
      for (const offer of offerRows) {
        const company = hideCompanyNames
          ? `Seçenek ${offerRows.indexOf(offer) + 1}`
          : safeText(offer.company);
        const amount =
          offer.amount == null
            ? 'Teklif tutarı belirtilmedi'
            : money(Number(offer.amount));
        const payment =
          offer.payment_plan === 'installment'
            ? `${offer.installment_count} taksit`
            : 'Peşin';
        const coverage =
          offer.coverage_note ||
          'Teklif detayları ve özel şartlar ayrıca teyit edilir.';
        const wrap = (v: any, w: number, size: number, bold = false) => {
          doc.setFont('DejaVuSans', bold ? 'bold' : 'normal');
          doc.setFontSize(size);
          return doc.splitTextToSize(safeText(v), w);
        };
        const c1 = wrap(company, 36, 7, true),
          c2 = wrap(amount, 30, 7, true),
          c3 = wrap(payment, 24, 7),
          c4 = wrap(coverage, 66, 7);
        const lines = Math.max(c1.length, c2.length, c3.length, c4.length);
        const rowH = Math.max(12, lines * 3.5 + 5);
        ensure(rowH + 2);
        if (lowest !== null && Number(offer.amount) === lowest) {
          doc.setFillColor(243, 249, 255);
          doc.rect(left, y - 1, usable, rowH, 'F');
        }
        doc.setFont('DejaVuSans', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(...ink);
        doc.text(c1, cols[0] + 2, y + 4);
        doc.setFont('DejaVuSans', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(...blue);
        doc.text(c2, cols[1] + 2, y + 4);
        doc.setFont('DejaVuSans', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...ink);
        doc.text(c3, cols[2] + 2, y + 4);
        doc.setFont('DejaVuSans', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...ink);
        doc.text(c4, cols[3] + 2, y + 4);
        y += rowH;
        line(left, y, right, y);
        y += 3;
      }

      if (selectedCross.length) {
        const personalTitle = `Sizin için düşündük${
          customer?.full_name ? `, ${String(customer.full_name).trim()}` : ''
        }; ihtiyaçlarınıza özel güvence seçeneklerini hazırladık.`;
        const personalBody =
          'Bu teklif, yalnızca mevcut sigorta ihtiyacınızı değil, yolculuklarınızda ve günlük yaşamınızda önem verdiğiniz ek koruma seçeneklerini de dikkate alarak hazırlandı.';
        const titleLines = doc.splitTextToSize(personalTitle, usable - 16);
        const bodyLines = doc.splitTextToSize(personalBody, usable - 16);
        const bubbleH = 17 + titleLines.length * 5 + bodyLines.length * 3.8 + 8;
        ensure(bubbleH + 12);
        y += 3;
        // PDF'deki neon baloncuk yalnızca seçilmiş ek güvence önerileri varsa görünür.
        doc.setFillColor(7, 29, 67);
        doc.setDrawColor(45, 218, 255);
        doc.setLineWidth(0.85);
        doc.roundedRect(left, y, usable, bubbleH, 4, 4, 'FD');
        doc.setFillColor(44, 220, 255);
        doc.circle(left + usable - 8, y + 7, 1.25, 'F');
        doc.setFillColor(119, 94, 255);
        doc.circle(left + usable - 13, y + 7, 0.8, 'F');
        text(
          'SKY’IN SİZE ÖZEL ÖNERİSİ',
          left + 7,
          y + 8,
          usable - 23,
          7,
          [111, 231, 255],
          true
        );
        let bubbleY = y + 16;
        bubbleY +=
          text(
            personalTitle,
            left + 7,
            bubbleY,
            usable - 14,
            10,
            [255, 255, 255],
            true
          ) + 1;
        bubbleY += text(
          personalBody,
          left + 7,
          bubbleY,
          usable - 14,
          7.2,
          [218, 234, 255],
          false
        );
        y += bubbleH + 5;
        text(
          'SİZE ÖZEL EK GÜVENCE FIRSATLARI',
          left,
          y,
          usable,
          11,
          navy,
          true
        );
        y += 7;
        for (const item of selectedCross) {
          const info = item.info;
          const coverageLines = (item.coverages || []).map(
            (cover: any) =>
              `• ${cover.name}${cover.limit ? ` — ${cover.limit}` : ''}`
          );
          const descLines = doc.splitTextToSize(
            item.description || info.body,
            usable - 12
          );
          const benefitLines = doc.splitTextToSize(
            info.benefit || '',
            usable - 12
          );
          const noteLines = doc.splitTextToSize(info.note || '', usable - 12);
          const estimatedH =
            15 +
            descLines.length * 4.65 +
            coverageLines.length * 4.45 +
            benefitLines.length * 4.55 +
            noteLines.length * 4.35 +
            (item.hasPrice ? 6.5 : 0);
          ensure(estimatedH + 3);
          doc.setFillColor(246, 250, 255);
          doc.setDrawColor(45, 190, 245);
          doc.setLineWidth(0.35);
          doc.roundedRect(left, y, usable, estimatedH, 2.5, 2.5, 'FD');
          let cardY = y + 6;
          cardY +=
            text(
              info.eyebrow || 'EK GÜVENCE',
              left + 4,
              cardY,
              usable - 8,
              7,
              [163, 106, 9],
              true
            ) + 1;
          cardY +=
            text(info.title, left + 4, cardY, usable - 8, 9.5, navy, true) + 1;
          cardY +=
            text(
              item.description || info.body,
              left + 4,
              cardY,
              usable - 8,
              7.5,
              ink
            ) + 1;
          for (const cover of item.coverages || []) {
            cardY +=
              text(
                `• ${cover.name}${cover.limit ? ` — ${cover.limit}` : ''}`,
                left + 6,
                cardY,
                usable - 12,
                7,
                grey
              ) + 0.4;
          }
          if (item.hasPrice) {
            const saving = item.listPrice - item.salePrice;
            const discount = (saving / item.listPrice) * 100;
            cardY +=
              text(
                `${money(item.listPrice)} yerine ${money(
                  item.salePrice
                )} · ${money(saving)} avantaj · %${discount.toLocaleString(
                  'tr-TR',
                  { maximumFractionDigits: 1 }
                )} indirim`,
                left + 4,
                cardY,
                usable - 8,
                7.5,
                blue,
                true
              ) + 1;
          }
          cardY +=
            text(info.benefit, left + 4, cardY, usable - 8, 7.2, blue, true) +
            0.5;
          text(info.note, left + 4, cardY, usable - 8, 6.7, grey);
          y += estimatedH + 3;
        }
      }

      if (q.customer_note) {
        section('SKY danışmanınızdan not');
        y += text(q.customer_note, left + 2, y, usable - 4, 8, ink) + 4;
      }
      section('Önemli bilgilendirme');
      const disclaimer =
        'Bu çalışma teklif karşılaştırması amacıyla hazırlanmıştır. Sigorta şirketlerinin primleri, teminatları ve özel şartları değişiklik gösterebilir. Poliçe düzenlenmeden önce güncel prim, teminat, limit, istisna ve ödeme koşulları yeniden teyit edilir. Şirketlerin özel geçerlilik koşulları ayrıca geçerlidir.';
      y += text(disclaimer, left, y, usable, 7.5, grey) + 6;

      // Her sayfanın altına kurumsal dipnot
      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        line(left, pageH - 13, right, pageH - 13);
        doc.setFont('DejaVuSans', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(...blue);
        doc.text('SKY SİGORTA ARACILIK HİZMETLERİ', left, pageH - 8);
        doc.setFont('DejaVuSans', 'normal');
        doc.setTextColor(...grey);
        doc.text(`Sayfa ${page} / ${pageCount}`, right, pageH - 8, {
          align: 'right',
        });
      }

      const customerName = String(customer?.full_name || 'Musteri')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .slice(0, 48);
      const branchName = String(q.branch || 'Teklif').replace(
        /[^a-zA-Z0-9_-]+/g,
        '_'
      );
      doc.save(`SKY_Teklif_${branchName}_${customerName}.pdf`);
      setNotice('Teklif PDF dosyası oluşturuldu ve indirildi.');
    } catch (pdfError: any) {
      setError(
        'PDF oluşturulamadı: ' +
          (pdfError?.message || 'Bilinmeyen hata. Tekrar deneyin.')
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !form.content?.trim()) return;
    await run(
      () =>
        supabase.from('customer_notes').insert({
          customer_id: selected,
          note_type: form.note_type || 'conversation',
          content: form.content,
          follow_up_at: form.follow_up_at || null,
        }),
      'Müşteri notu kaydedildi.'
    );
  }
  async function savePayment(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.policy_id ||
      !form.amount ||
      (parseTurkishAmount(form.amount) ?? 0) <= 0
    ) {
      setError('Poliçe ve geçerli tahsilat tutarı gerekli.');
      return;
    }
    const p = policies.find((x) => x.id === form.policy_id);
    await run(async () => {
      const amount = parseTurkishAmount(form.amount) ?? 0;
      const paymentResult = await supabase.from('policy_payments').insert({
        policy_id: form.policy_id,
        customer_id: p?.customer_id || null,
        amount,
        payment_date: form.payment_date || today(),
        payment_method: form.payment_method || null,
        notes: form.notes || null,
      });
      if (paymentResult.error) return paymentResult;
      const alreadyPaid = payments
        .filter((x) => x.policy_id === form.policy_id)
        .reduce((sum, x) => sum + Number(x.amount || 0), 0);
      const total = p ? policyCollectionTotal(p) : 0;
      const nextStatus =
        alreadyPaid + amount >= total - 0.009 ? 'paid' : 'partial';
      return await supabase
        .from('policies')
        .update({ payment_status: nextStatus, premium_confirmed: true })
        .eq('id', form.policy_id);
    }, 'Tahsilat kaydedildi.');
  }
  async function saveEndorsement(e: React.FormEvent) {
    e.preventDefault();
    if (!form.policy_id || !form.endorsement_type) {
      setError('Ana poliçe ve zeyil türü gerekli.');
      return;
    }
    const payload: any = {
      customer_id:
        policies.find((p) => p.id === form.policy_id)?.customer_id || null,
      branch:
        form.branch || policies.find((p) => p.id === form.policy_id)?.branch,
      policy_number: form.policy_number || null,
      company: form.company || null,
      plate: form.plate || null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      premium: form.premium ? parseTurkishAmount(form.premium) ?? 0 : null,
      tracking_status: 'active',
      parent_policy_id: form.policy_id,
      policy_type: form.branch || 'Zeyil',
      details: {
        endorsement_type: form.endorsement_type,
        endorsement_description: form.description || null,
      },
    };
    const { data, error } = await supabase
      .from('policies')
      .insert(payload)
      .select('id')
      .single();
    if (error) {
      setError('Zeyil poliçesi kaydedilemedi: ' + error.message);
      return;
    }
    const endorsementResult = await supabase
      .from('policy_endorsements')
      .insert({
        policy_id: form.policy_id,
        endorsement_policy_id: data.id,
        endorsement_number: form.endorsement_number || null,
        endorsement_type: form.endorsement_type,
        endorsement_date: form.endorsement_date || today(),
        description: form.description || null,
        premium_difference: form.premium_difference
          ? parseTurkishAmount(form.premium_difference) ?? 0
          : null,
      });
    if (endorsementResult.error) {
      await supabase.from('policies').delete().eq('id', data.id);
      setError(
        'Zeyil kaydı oluşturulamadı: ' + endorsementResult.error.message
      );
      return;
    }
    if (form.endorsement_type === 'Araç satışı') {
      const parentUpdate = await supabase
        .from('policies')
        .update({
          tracking_status: 'cancelled',
          archived_at: null,
          tracking_note: `Zeyil ile araç satışı nedeniyle takipten çıkarıldı. ${
            form.description || ''
          }`.trim(),
        })
        .eq('id', form.policy_id);
      if (parentUpdate.error) {
        setError(
          'Zeyil kaydedildi ancak ana poliçe takipten çıkarılamadı: ' +
            parentUpdate.error.message
        );
        await load();
        setModal(null);
        return;
      }
    }
    setNotice(
      form.endorsement_type === 'Araç satışı'
        ? 'Zeyil ana poliçeyle eşleştirildi. Araç satışı nedeniyle ana poliçe yenileme takibinden çıkarıldı.'
        : 'Zeyil kaydı ana poliçeyle eşleştirildi.'
    );
    setModal(null);
    resetForm();
    await load();
  }
  async function saveReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.reminder_date) return;
    await run(
      () =>
        supabase.from('customer_reminders').insert({
          customer_id: form.customer_id || selected || null,
          policy_id: form.policy_id || null,
          reminder_type: form.reminder_type || 'custom',
          title: form.title,
          reminder_date: form.reminder_date,
          message: form.message || null,
        }),
      'Hatırlatma oluşturuldu.'
    );
  }
  async function saveTask(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title) return;
    await run(
      () =>
        supabase.from('tasks').insert({
          customer_id: form.customer_id || selected || null,
          title: form.title,
          description: form.description || null,
          due_at: form.due_at || null,
          priority: form.priority || 'normal',
        }),
      'Ajanda görevi oluşturuldu.'
    );
  }
  async function uploadDocument(e: React.FormEvent) {
    e.preventDefault();
    const fileInput = document.getElementById(
      'sky-pdf-file'
    ) as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    const createNewPolicy = form.document_policy_mode === 'new';
    if (!file) {
      setError('PDF dosyası seçmelisin.');
      return;
    }
    if (file.type !== 'application/pdf') {
      setError('Yalnızca PDF dosyası yüklenebilir.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('Dosya en fazla 20 MB olabilir.');
      return;
    }
    if (createNewPolicy && (!form.customer_id || !form.branch)) {
      setError('Yeni poliçe için müşteri ve branş seçmelisin.');
      return;
    }
    if (!createNewPolicy && !form.policy_id) {
      setError('Mevcut poliçeyi seç veya yeni poliçe oluşturmayı seç.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');
    let policyId = form.policy_id || '';
    let createdPolicyId = '';

    if (createNewPolicy) {
      const created = await supabase
        .from('policies')
        .insert({
          customer_id: form.customer_id,
          branch: form.branch,
          policy_number: form.policy_number || null,
          company: form.company || null,
          plate: form.plate ? form.plate.toLocaleUpperCase('tr-TR') : null,
          start_date: form.start_date || null,
          end_date: form.end_date || null,
          premium: form.premium ? parseTurkishAmount(form.premium) ?? 0 : null,
          tracking_status: 'active',
          policy_type: form.policy_type || form.branch,
          tracking_note: 'PDF yükleme ekranından oluşturuldu.',
        })
        .select('id')
        .single();
      if (created.error || !created.data) {
        setBusy(false);
        setError(
          'Poliçe kaydı oluşturulamadı: ' +
            (created.error?.message || 'Bilinmeyen hata')
        );
        return;
      }
      policyId = created.data.id;
      createdPolicyId = policyId;
    }

    const path = `${policyId}/${Date.now()}-${file.name.replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    )}`;
    const up = await supabase.storage
      .from('sky-private-documents')
      .upload(path, file, { contentType: 'application/pdf', upsert: false });
    if (up.error) {
      if (createdPolicyId)
        await supabase.from('policies').delete().eq('id', createdPolicyId);
      setBusy(false);
      setError('PDF yüklenemedi: ' + up.error.message);
      return;
    }

    const policy = policies.find((p) => p.id === policyId);
    const customerId = createNewPolicy ? form.customer_id : policy?.customer_id;
    const saved = await supabase.from('policy_documents').insert({
      policy_id: policyId,
      customer_id: customerId || null,
      document_type: form.document_type || 'policy',
      file_name: file.name,
      storage_path: path,
      mime_type: file.type,
      file_size: file.size,
      notes: form.notes || null,
    });
    setBusy(false);
    if (saved.error) {
      await supabase.storage.from('sky-private-documents').remove([path]);
      if (createdPolicyId)
        await supabase.from('policies').delete().eq('id', createdPolicyId);
      setError('PDF kaydı oluşturulamadı: ' + saved.error.message);
      return;
    }
    setNotice(
      createNewPolicy
        ? 'Yeni poliçe oluşturuldu ve PDF güvenli arşive yüklendi.'
        : 'PDF mevcut poliçeyle eşleştirilerek güvenli arşive yüklendi.'
    );
    setModal(null);
    resetForm();
    await load();
  }
  async function changeTracking(p: Policy, status: Tracking) {
    const reason =
      status === 'archived'
        ? window.prompt(
            'Arşiv notu (ör. Müşteri yenilemek istemedi):',
            p.tracking_note || ''
          ) ?? p.tracking_note
        : p.tracking_note;
    await run(
      () =>
        supabase
          .from('policies')
          .update({
            tracking_status: status,
            archived_at:
              status === 'archived' ? new Date().toISOString() : null,
            tracking_note: reason,
          })
          .eq('id', p.id),
      'Poliçe takip durumu güncellendi.'
    );
  }
  async function deletePolicy(p: Policy) {
    if (
      !window.confirm(
        `${
          p.policy_number || p.branch || 'Poliçe'
        } kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`
      )
    )
      return;
    await run(
      () => supabase.from('policies').delete().eq('id', p.id),
      'Poliçe silindi.'
    );
  }
  async function deleteCustomer(c: Customer) {
    if (
      !window.confirm(
        `${c.full_name} ve ilişkili müşteri kayıtları kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`
      )
    )
      return;
    await run(
      () => supabase.from('customers').delete().eq('id', c.id),
      'Müşteri ve ilişkili kayıtlar silindi.'
    );
    setSelected(null);
  }

  function CustomerForm() {
    return (
      <form onSubmit={saveCustomer} className="grid gap-3 md:grid-cols-2">
        <Field label="Ad soyad *">
          <input
            className={input}
            required
            value={form.full_name || ''}
            onChange={(e) => set('full_name', e.target.value)}
          />
        </Field>
        <Field label="Telefon">
          <input
            className={input}
            value={form.phone || ''}
            onChange={(e) => set('phone', e.target.value)}
          />
        </Field>
        <Field label="T.C. kimlik numarası">
          <input
            className={input}
            value={form.tc_number || ''}
            onChange={(e) => set('tc_number', e.target.value)}
          />
        </Field>
        <Field label="E-posta">
          <input
            className={input}
            type="email"
            value={form.email || ''}
            onChange={(e) => set('email', e.target.value)}
          />
        </Field>
        <Field label="Doğum tarihi">
          <input
            className={input}
            type="date"
            value={form.birth_date || ''}
            onChange={(e) => set('birth_date', e.target.value)}
          />
        </Field>
        <Field label="Meslek">
          <input
            className={input}
            value={form.occupation || ''}
            onChange={(e) => set('occupation', e.target.value)}
            placeholder="Öğretmen, doktor..."
          />
        </Field>
        <Field label="Müşteri aşaması">
          <select
            className={input}
            value={form.customer_status || 'customer'}
            onChange={(e) => set('customer_status', e.target.value)}
          >
            <option value="customer">Mevcut müşteri</option>
            <option value="policy_prospect">Poliçe yaptırmak istiyor</option>
            <option value="quote_prospect">Teklif almak istiyor</option>
            <option value="potential">Potansiyel müşteri</option>
          </select>
        </Field>
        <Field label="İlgilendiği branş">
          <select
            className={input}
            value={form.interested_branch || ''}
            onChange={(e) => set('interested_branch', e.target.value)}
          >
            <option value="">Henüz belli değil</option>
            {BRANCHES.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
        <Field label="Müşteriye nereden ulaşıldı?">
          <select
            className={input}
            value={form.lead_source || ''}
            onChange={(e) => set('lead_source', e.target.value)}
          >
            <option value="">Belirtilmedi</option>
            <option>Referans</option>
            <option>Telefon</option>
            <option>Ofis ziyareti</option>
            <option>WhatsApp</option>
            <option>Sosyal medya</option>
            <option>Diğer</option>
          </select>
        </Field>
        <Field label="İl">
          <input
            className={input}
            value={form.province || ''}
            onChange={(e) => set('province', e.target.value)}
          />
        </Field>
        <Field label="İlçe">
          <input
            className={input}
            value={form.district || ''}
            onChange={(e) => set('district', e.target.value)}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Adres">
            <textarea
              className={input}
              rows={2}
              value={form.address || ''}
              onChange={(e) => set('address', e.target.value)}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Genel müşteri notu">
            <textarea
              className={input}
              rows={3}
              value={form.notes || ''}
              onChange={(e) => set('notes', e.target.value)}
            />
          </Field>
        </div>
        <div className="md:col-span-2 rounded-xl border border-dashed border-blue-300 bg-blue-50 p-4">
          <label className="mb-2 block font-semibold text-slate-800">
            Müşteri kimlik / ruhsat / diğer evrakları
          </label>
          <select
            className={`${input} mb-2`}
            value={form.customer_document_type || 'other'}
            onChange={(e) => set('customer_document_type', e.target.value)}
          >
            <option value="identity">Kimlik görseli</option>
            <option value="registration">Araç ruhsatı</option>
            <option value="other">Diğer müşteri evrakı</option>
          </select>
          <input
            id="sky-customer-files"
            type="file"
            accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf"
            multiple
            className="block w-full text-sm"
            onChange={(e) => {
              const batch = Array.from(e.target.files || []);
              setCustomerFiles((current) => [...current, ...batch]);
              e.target.value = '';
            }}
          />
          <p className="mt-2 text-xs text-slate-600">
            JPG, PNG veya PDF · Dosya başına en fazla 15 MB. Birden fazla dosya
            seçebilirsin.
          </p>
          {customerFiles.length > 0 && (
            <div className="mt-2 space-y-1">
              <p className="text-xs font-medium text-blue-800">
                {customerFiles.length} dosya seçildi:
              </p>
              {customerFiles.map((file, index) => (
                <div
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    className="text-red-600"
                    onClick={() =>
                      setCustomerFiles((current) =>
                        current.filter((_, i) => i !== index)
                      )
                    }
                  >
                    Kaldır
                  </button>
                </div>
              ))}
            </div>
          )}
          {editCustomer && (
            <p className="mt-1 text-xs text-slate-600">
              Daha önce yüklenen müşteri evrakları müşteri kartındaki Belgeler
              bölümünde görüntülenir.
            </p>
          )}
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button disabled={busy} className={`${btn} bg-blue-700 text-white`}>
            {busy ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
      </form>
    );
  }

  function PolicyForm() {
    const isVehicle = ['Trafik', 'Kasko'].includes(form.branch || '');
    const selectedCustomer = customers.find((c) => c.id === form.customer_id);
    const isProperty = ['DASK', 'Konut', 'İşyeri'].includes(form.branch || '');
    const isHealth = ['TSS', 'ÖSS', 'Sağlık'].includes(form.branch || '');
    const isTravel = ['Seyahat Sağlık', 'Yurt Dışı Seyahat'].includes(
      form.branch || ''
    );
    const isAgriculture = ['TARSİM', 'Bitkisel Ürün', 'Hayvan Hayat'].includes(
      form.branch || ''
    );

    const textField = (label: string, name: string, type = 'text') => (
      <Field label={label}>
        <input
          className={input}
          type={type}
          value={form[name] || ''}
          onChange={(e) => set(name, e.target.value)}
        />
      </Field>
    );

    const selectField = (label: string, name: string, options: string[]) => (
      <Field label={label}>
        <select
          className={input}
          value={form[name] || ''}
          onChange={(e) => set(name, e.target.value)}
        >
          <option value="">Seçiniz</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </Field>
    );

    return (
      <form onSubmit={savePolicy} className="grid gap-3 md:grid-cols-2">
        <Field label="Müşteri *">
          <SearchableCustomerSelect
            customers={customers}
            value={form.customer_id || ''}
            onChange={(id) => {
              const customer = customers.find((item) => item.id === id);
              setForm((old) => ({
                ...old,
                customer_id: id,
                insured_tc_number: customer?.tc_number || '',
                insured_phone: customer?.phone || '',
              }));
            }}
            className={input}
          />
        </Field>

        <Field label="Poliçe Sigortalısı T.C. Kimlik / Vergi Numarası">
          <input
            className={input}
            value={form.insured_tc_number || ''}
            onChange={(e) => set('insured_tc_number', e.target.value)}
            placeholder="Sigortalının T.C. veya vergi numarası"
            maxLength={11}
          />
        </Field>

        <Field label="Poliçe iletişim telefonu">
          <input
            className={input}
            type="tel"
            inputMode="tel"
            value={form.insured_phone || ''}
            onChange={(e) => set('insured_phone', e.target.value)}
            placeholder="05xx xxx xx xx"
          />
        </Field>

        <Field label="Branş *">
          <select
            required
            className={input}
            value={form.branch || ''}
            onChange={(e) => set('branch', e.target.value)}
          >
            <option value="">Branş seç</option>
            {BRANCHES.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>

        <Field label="Poliçe numarası">
          <input
            className={input}
            value={form.policy_number || ''}
            onChange={(e) => set('policy_number', e.target.value)}
          />
        </Field>

        <Field label="Sigorta şirketi">
          <input
            className={input}
            value={form.company || ''}
            onChange={(e) => set('company', e.target.value)}
          />
        </Field>

        <Field label="Poliçe kesim tarihi">
          <input
            type="date"
            className={input}
            value={form.issue_date || ''}
            onChange={(e) => set('issue_date', e.target.value)}
          />
        </Field>

        <Field label="Başlangıç tarihi">
          <input
            type="date"
            className={input}
            value={form.start_date || ''}
            onChange={(e) => set('start_date', e.target.value)}
          />
        </Field>

        <Field label="Bitiş tarihi">
          <input
            type="date"
            className={input}
            value={form.end_date || ''}
            onChange={(e) => set('end_date', e.target.value)}
          />
        </Field>

        <Field label="Poliçe türü / tarife">
          <input
            className={input}
            value={form.policy_type || ''}
            onChange={(e) => set('policy_type', e.target.value)}
            placeholder="Örn. Genişletilmiş Kasko"
          />
        </Field>

        <Field label="Prim (₺)">
          <input
            className={input}
            type="text"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.premium || ''}
            onChange={(e) =>
              set('premium', formatThousandsInput(e.target.value))
            }
          />
        </Field>

        <Field label="Komisyon indirimi (₺)">
          <input
            className={input}
            type="text"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.commission_discount || ''}
            onChange={(e) =>
              set('commission_discount', formatThousandsInput(e.target.value))
            }
            placeholder="İndirim tutarı"
          />
        </Field>

        <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <b className="text-slate-800">Tahsil edilecek net tutar</b>
            <b className="text-lg text-blue-800">
              {money(
                Math.max(
                  0,
                  (parseTurkishAmount(form.premium) ?? 0) -
                    (parseTurkishAmount(form.commission_discount) ?? 0)
                )
              )}
            </b>
          </div>
          <p className="text-xs text-slate-500">Prim − komisyon indirimi</p>
        </div>

        <Field label="Ödeme şekli">
          <select
            className={input}
            value={form.payment_plan || 'cash'}
            onChange={(e) => set('payment_plan', e.target.value)}
          >
            <option value="cash">Peşin</option>
            <option value="installment">Taksitli</option>
          </select>
        </Field>

        {form.payment_plan === 'installment' && (
          <>
            <Field label="Taksit sayısı">
              <input
                className={input}
                type="number"
                min="1"
                max="24"
                step="1"
                value={form.installment_count || ''}
                onChange={(e) => set('installment_count', e.target.value)}
                placeholder="Örn. 3"
              />
            </Field>
            {splitInstallments(
              Math.max(
                0,
                Number(String(form.premium || '0').replace(',', '.')) -
                  Number(
                    String(form.commission_discount || '0').replace(',', '.')
                  )
              ),
              Number(form.installment_count || 0)
            ).map((amount, index) => (
              <Field key={index} label={`${index + 1}. taksit tutarı (₺)`}>
                <div
                  className={`${input} flex items-center bg-slate-50 font-semibold text-slate-800`}
                >
                  {money(amount)}
                </div>
              </Field>
            ))}
            <div className="md:col-span-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              Taksitler net tahsilat tutarına göre otomatik hesaplanır. Taksit
              sayısını veya prim/komisyon tutarını değiştirdiğinde tutarlar
              kendiliğinden güncellenir.
            </div>
          </>
        )}

        <Field label="Tahsilat durumu">
          <select
            className={input}
            value={form.payment_status || 'unpaid'}
            onChange={(e) => set('payment_status', e.target.value)}
          >
            <option value="unknown">Henüz belirlenmedi</option>
            <option value="unpaid">Ödenecek</option>
            <option value="paid">Ödendi</option>
          </select>
        </Field>

        <Field label="Takip durumu">
          <select
            className={input}
            value={form.tracking_status || 'active'}
            onChange={(e) => set('tracking_status', e.target.value)}
          >
            <option value="active">Normal takip</option>
            <option value="competitor">Rakip acentede</option>
            <option value="short_term">Kısa dönem</option>
            <option value="archived">Arşiv</option>
          </select>
        </Field>

        {/* TRAFİK VE KASKO */}
        {isVehicle && (
          <>
            <div className="md:col-span-2 mt-3 border-b pb-2 font-bold text-blue-800">
              Araç Bilgileri
            </div>

            {textField('Plaka', 'plate')}
            {textField('Araç markası', 'vehicle_brand')}
            {textField('Araç modeli', 'vehicle_model')}
            {textField('Model yılı', 'model_year')}
            {textField('Motor numarası', 'engine_number')}
            {textField('Şasi numarası', 'chassis_number')}
            {textField('Ruhsat seri / belge numarası', 'registration_serial')}
            {selectField('Kullanım şekli', 'vehicle_usage', [
              'Hususi',
              'Ticari',
              'Kamyonet',
              'Kamyon',
              'Motosiklet',
              'Diğer',
            ])}

            {form.branch === 'Kasko' && (
              <>
                <div className="md:col-span-2 mt-3 border-b pb-2 font-bold text-blue-800">
                  Kasko Teminat Bilgileri
                </div>
                {textField(
                  'Araç sigorta değeri (₺)',
                  'vehicle_value',
                  'number'
                )}
                {textField('Muafiyet bilgisi', 'casco_deductible')}
                {selectField('İkame araç', 'replacement_vehicle', [
                  'Yok',
                  '7 gün',
                  '14 gün',
                  '15 gün',
                  '30 gün',
                  'Diğer',
                ])}
                {selectField('Servis tercihi', 'service_preference', [
                  'Yetkili servis',
                  'Özel servis',
                  'Yetkili ve özel servis',
                  'Sigorta şirketi anlaşmalı servisleri',
                ])}
              </>
            )}
          </>
        )}

        {/* DASK, KONUT VE İŞYERİ */}
        {isProperty && (
          <>
            <div className="md:col-span-2 mt-3 border-b pb-2 font-bold text-blue-800">
              Taşınmaz Bilgileri
            </div>

            {textField('Adres / UAVT kodu', 'address_code')}
            {textField('Açık adres', 'property_address')}
            {selectField('Bina yapı türü', 'building_type', [
              'Betonarme',
              'Yığma',
              'Çelik',
              'Ahşap',
              'Diğer',
            ])}
            {textField('Bina yaşı', 'building_age', 'number')}
            {textField('Bulunduğu kat', 'floor_number')}
            {textField('Bina bedeli (₺)', 'building_value', 'number')}

            {form.branch !== 'DASK' && (
              <>
                {textField('Eşya bedeli (₺)', 'contents_value', 'number')}
                {selectField('Kullanım şekli', 'usage_type', [
                  'Mesken',
                  'Ofis',
                  'Dükkan',
                  'Depo',
                  'Üretim alanı',
                  'Diğer',
                ])}
              </>
            )}
          </>
        )}

        {/* TSS VE ÖSS */}
        {isHealth && (
          <>
            <div className="md:col-span-2 mt-3 border-b pb-2 font-bold text-blue-800">
              Sağlık Sigortası Bilgileri
            </div>
            {textField('Sigortalı T.C. / Kimlik bilgisi', 'insured_identity')}
            {textField('Doğum tarihi', 'birth_date', 'date')}
            {textField('Meslek', 'occupation')}
            {textField('Plan / ürün adı', 'health_plan')}
            {textField('Hastane ağı / network', 'hospital_network')}
          </>
        )}

        {/* SEYAHAT SAĞLIK */}
        {isTravel && (
          <>
            <div className="md:col-span-2 mt-3 border-b pb-2 font-bold text-blue-800">
              Seyahat Sağlık Bilgileri
            </div>
            {textField('Seyahat ülkesi / ülkeleri', 'travel_country')}
            {textField('Seyahat başlangıç tarihi', 'travel_start_date', 'date')}
            {textField('Seyahat bitiş tarihi', 'travel_end_date', 'date')}
            {textField('Sigortalı kimlik bilgisi', 'insured_identity')}
            {textField('Doğum tarihi', 'birth_date', 'date')}
          </>
        )}

        {/* TARSİM */}
        {isAgriculture && (
          <>
            <div className="md:col-span-2 mt-3 border-b pb-2 font-bold text-blue-800">
              Tarım Sigortası Bilgileri
            </div>
            {textField('İl / İlçe', 'province_district')}
            {textField('Köy / Mahalle', 'village_neighborhood')}
            {textField('Ada / Parsel bilgisi', 'parcel_information')}
            {textField('Hayvan sayısı', 'animal_count', 'number')}
            {textField('Ürün türü', 'product_type')}
          </>
        )}

        {/* TÜM BRANŞLAR */}
        <div className="md:col-span-2 mt-3">
          <Field label="Sigortalı / sigorta ettiren adı">
            <input
              className={input}
              value={form.insured_name || ''}
              onChange={(e) => set('insured_name', e.target.value)}
            />
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field label="Branşa özel ek bilgiler / teminat notları">
            <textarea
              className={input}
              rows={3}
              value={form.branch_notes || ''}
              onChange={(e) => set('branch_notes', e.target.value)}
              placeholder="Teminat, limit, istisna, özel şart ve diğer bilgileri yaz..."
            />
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field label="Takip / risk notu">
            <textarea
              className={input}
              rows={2}
              value={form.tracking_note || ''}
              onChange={(e) => set('tracking_note', e.target.value)}
            />
          </Field>
        </div>

        <div className="md:col-span-2 rounded-xl border border-dashed border-blue-300 bg-blue-50 p-4">
          <label className="mb-2 block font-semibold text-slate-800">
            Poliçe PDF belgesi
          </label>
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="block w-full text-sm"
            onChange={(e) => setPolicyPdf(e.target.files?.[0] || null)}
          />
          <p className="mt-2 text-xs text-slate-500">
            PDF formatı, en fazla 20 MB.
          </p>
          {policyPdf && (
            <p className="mt-2 text-sm font-medium text-blue-800">
              Seçilen dosya: {policyPdf.name}
            </p>
          )}
        </div>

        <div className="md:col-span-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50 p-4">
          <label className="mb-2 block font-semibold text-slate-800">
            Araç fotoğrafları
          </label>
          <p className="mb-2 text-xs text-slate-600">
            Poliçe oluştururken veya düzenlerken birden fazla fotoğraf
            ekleyebilirsin. Ön, arka, sağ ve sol cephe fotoğrafları desteklenir.
          </p>
          {editPolicy && (
            <div className="mb-3">
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Bu poliçeye kayıtlı fotoğraflar
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {documents
                  .filter(
                    (d) =>
                      d.policy_id === editPolicy.id &&
                      d.mime_type?.startsWith('image/')
                  )
                  .map((doc) => (
                    <div
                      key={doc.id}
                      className="rounded-lg border bg-white p-2"
                    >
                      {documentUrls[doc.id] ? (
                        <a
                          href={documentUrls[doc.id]}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={documentUrls[doc.id]}
                            alt={doc.file_name}
                            className="h-24 w-full rounded object-cover"
                          />
                        </a>
                      ) : (
                        <div className="flex h-24 items-center justify-center rounded bg-slate-100 text-xs text-slate-500">
                          Önizleme yükleniyor
                        </div>
                      )}
                      <p className="mt-1 truncate text-xs">{doc.file_name}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}
          <input
            id="sky-policy-images"
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            multiple
            className="block w-full text-sm"
            onChange={(e) => {
              const batch = Array.from(e.target.files || []);
              setPolicyImageFiles((current) => [...current, ...batch]);
              e.target.value = '';
            }}
          />
          <p className="mt-2 text-xs text-slate-600">
            JPG/JPEG veya PNG · Fotoğraf başına en fazla 15 MB. Birden fazla
            seçim ve sonradan ekleme desteklenir.
          </p>
          {policyImageFiles.length > 0 && (
            <div className="mt-2 space-y-1">
              <p className="text-xs font-medium text-emerald-800">
                {policyImageFiles.length} yeni fotoğraf eklenecek:
              </p>
              {policyImageFiles.map((file, index) => (
                <div
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    className="text-red-600"
                    onClick={() =>
                      setPolicyImageFiles((current) =>
                        current.filter((_, i) => i !== index)
                      )
                    }
                  >
                    Kaldır
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className={`${btn} bg-blue-700 text-white`}
          >
            {busy
              ? 'Kaydediliyor...'
              : editPolicy
              ? 'Poliçeyi Güncelle'
              : 'Poliçeyi Kaydet'}
          </button>
        </div>
      </form>
    );
  }

  const openModal = (
    kind: typeof modal,
    defaults: Record<string, string> = {}
  ) => {
    resetForm();
    setForm(defaults);
    setModal(kind);
  };

  return (
    <main className="min-h-screen bg-slate-100 p-3 md:p-7">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={SKY_BIRD_LOGO}
              alt="SKY Sigorta kuş amblemi"
              className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />
            <div className="min-w-0">
              <h1 className="text-3xl font-black text-slate-900">
                SKY <span className="text-blue-700">SİGORTA</span>
              </h1>
              <p className="text-slate-600">
                {
                  (
                    {
                      home: 'Genel Bakış',
                      musteriler: 'Müşteri Yönetimi',
                      policeler: 'Poliçe Yönetimi',
                      tahsilat: 'Tahsilat ve Cari',
                      teklifler: 'Teklif Takibi',
                      'teklif-merkezi': 'SKY Teklif Merkezi',
                      ajanda: 'Ajanda ve Hatırlatmalar',
                      arsiv: 'Poliçe PDF Arşivi',
                      evraklar: 'Müşteri ve Poliçe Evrakları',
                      raporlar: 'Raporlar',
                      'saglik-network': 'Sağlık Network Merkezi',
                    } as Record<CRMView, string>
                  )[activeView]
                }
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openPolicy()}
              className={`${btn} bg-emerald-600 text-white`}
            >
              + Poliçe Oluştur
            </button>
            <button
              type="button"
              onClick={() => openCustomer()}
              className={`${btn} bg-blue-700 text-white`}
            >
              + Yeni Müşteri
            </button>
            <button
              type="button"
              onClick={load}
              className={`${btn} border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50`}
              title="Verileri yenile"
            >
              ↻ Yenile
            </button>
          </div>
        </header>
        <nav className="sticky top-[33px] z-40 mb-4 w-full overflow-x-auto rounded-xl border border-slate-200 bg-white p-3 shadow-md">
          <div className="flex w-max min-w-full flex-nowrap items-center gap-2">
            {(
              [
                ['Ana Sayfa', 'home'],
                ['Müşteriler', 'musteriler'],
                ['Poliçeler', 'policeler'],
                ['Tahsilat', 'tahsilat'],
                ['Teklifler', 'teklifler'],
                ['✦ SKY Teklif Merkezi', 'teklif-merkezi'],
                ['Ajanda', 'ajanda'],
                ['PDF Arşivi', 'arsiv'],
                ['📁 Evraklar', 'evraklar'],
                ['Raporlar', 'raporlar'],
                ['Sağlık Network', 'saglik-network'],
              ] as [string, CRMView][]
            ).map(([label, target]) => (
              <button
                type="button"
                key={target}
                onClick={() => setActiveView(target)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                  activeView === target
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </nav>
        <div className="mb-4 rounded-xl border border-blue-100 bg-white p-3 shadow-md">
          <input
            className="w-full rounded-lg border border-slate-300 p-3 text-base outline-none focus:border-blue-600"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Müşteri, telefon, T.C., plaka, poliçe no, şirket veya branş ara..."
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Branş filtresi</span>
            <select
              className="rounded-lg border p-2 text-sm"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
            >
              <option>Tümü</option>
              {BRANCHES.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <span className="text-xs text-slate-500">
              {visibleCustomers.length} müşteri
            </span>
          </div>
        </div>
        {search.trim() && (
          <section className="mb-4 overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="border-b px-4 py-2 text-sm font-semibold text-slate-700">
              Arama sonuçları · {globalSearchResults.length}
            </div>
            {globalSearchResults.length ? (
              globalSearchResults.map((hit) => {
                const resultKey =
                  hit.kind === 'policy'
                    ? `p-${hit.policy.id}`
                    : hit.kind === 'offer'
                    ? `o-${hit.offer.id}`
                    : `c-${hit.customer.id}`;

                if (hit.kind === 'policy') {
                  const linkedCustomer = customers.find(
                    (customer) => customer.id === hit.policy.customer_id
                  );
                  return (
                    <div
                      key={resultKey}
                      className="flex w-full flex-wrap items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0 hover:bg-blue-50/60"
                    >
                      <div className="min-w-0 flex-1 text-left">
                        <b>{hit.policy.policy_number || 'Poliçe no yok'}</b> ·{' '}
                        {hit.policy.plate || 'Plaka yok'} · {hit.policy.branch}{' '}
                        · {linkedCustomer?.full_name || 'Müşteri'}
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailPolicy(hit.policy)}
                          className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
                        >
                          Poliçeyi aç
                        </button>
                        {linkedCustomer && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveView('musteriler');
                              setSelected(linkedCustomer.id);
                            }}
                            className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                          >
                            Müşteriyi aç
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                if (hit.kind === 'customer') {
                  return (
                    <div
                      key={resultKey}
                      className="flex w-full flex-wrap items-center justify-between gap-2 border-b px-4 py-3 last:border-b-0 hover:bg-blue-50/60"
                    >
                      <span className="text-left">
                        <b>{hit.customer.full_name}</b> ·{' '}
                        {hit.customer.phone || 'Telefon yok'} · Müşteri kaydı
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView('musteriler');
                          setSelected(hit.customer.id);
                        }}
                        className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        Müşteriyi aç
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={resultKey}
                    className="flex w-full flex-wrap items-center justify-between gap-2 border-b px-4 py-3 last:border-b-0"
                  >
                    <span className="text-left">
                      <b>Teklif {hit.offer.offer_number || 'numarasız'}</b> ·{' '}
                      {hit.offer.plate || 'Plaka yok'} · {hit.offer.branch} ·{' '}
                      {customerMap[hit.offer.customer_id]?.full_name ||
                        'Müşteri'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNotice(
                          `Teklif: ${hit.offer.offer_number || 'Numarasız'} · ${
                            hit.offer.branch || ''
                          } · ${
                            customerMap[hit.offer.customer_id]?.full_name ||
                            'Müşteri'
                          }`
                        )
                      }
                      className="text-sm text-blue-700"
                    >
                      Aç →
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="px-4 py-3 text-sm text-slate-500">
                Eşleşen müşteri veya poliçe bulunamadı.
              </p>
            )}
          </section>
        )}
        {error && (
          <div className="mb-3 rounded-xl border border-red-300 bg-red-50 p-3 text-red-800">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-3 rounded-xl border border-green-300 bg-green-50 p-3 text-green-800">
            {notice}
          </div>
        )}
        {activeView === 'saglik-network' && <HealthNetworkCenter />}
        {activeView === 'raporlar' && (
          <section className="mb-4 rounded-xl border bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Aylık poliçe üretimi</h2>
                <p className="text-sm text-slate-500">
                  Kesilen poliçelerin doğrulanmış primleri ve zeyil prim
                  farkları
                </p>
              </div>
              <Field label="Rapor ayı">
                <input
                  type="month"
                  className={input}
                  value={productionMonth}
                  onChange={(e) => setProductionMonth(e.target.value)}
                />
              </Field>
            </div>
            <div className="mb-4 rounded-xl bg-blue-50 p-4">
              <div className="text-sm text-blue-800">
                Seçilen ay toplam üretim
              </div>
              <div className="mt-1 text-2xl font-black text-blue-900">
                {money(monthlyProduction)}
              </div>
              <div className="mt-1 text-xs text-blue-700">
                {productionPolicies.length} poliçe ·{' '}
                {productionEndorsements.length} zeyil
              </div>
            </div>
            <h3 className="mb-2 font-semibold">Branş bazında üretim</h3>
            {productionByBranch.length ? (
              <div className="divide-y rounded-lg border">
                {productionByBranch.map((row) => (
                  <div
                    key={row.branch}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                  >
                    <span>{row.branch}</span>
                    <b>{money(row.total)}</b>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                Seçilen ay için doğrulanmış poliçe primi bulunamadı.
              </p>
            )}
          </section>
        )}
        <div hidden={activeView !== 'home' && activeView !== 'raporlar'}>
          <section className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              ['Müşteri', customers.length],
              ['Poliçe', policies.length],
              ['Teklif', offers.length],
              ['Yaklaşan yenileme', upcoming.length],
              ['Bu ay kesilen prim', money(monthlyProduction)],
              ['Tahsil edilmemiş prim', money(unpaid)],
            ].map(([k, v]) => (
              <div key={String(k)} className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs text-slate-500">{k}</div>
                <div className="mt-1 text-xl font-bold">{v}</div>
              </div>
            ))}
          </section>

          {(() => {
            const totalSkyQuotes = skyQuotes.length;
            const wonSkyQuotes = skyQuotes.filter(
              (q: any) => q.status === 'accepted'
            ).length;
            const lostSkyQuotes = skyQuotes.filter(
              (q: any) => q.status === 'rejected'
            ).length;
            const pendingSkyQuotes = skyQuotes.filter(
              (q: any) =>
                !q.status || ['draft', 'sent', 'reviewing'].includes(q.status)
            ).length;
            const conversionRate = totalSkyQuotes
              ? Math.round((wonSkyQuotes / totalSkyQuotes) * 100)
              : 0;

            const quoteCards = [
              {
                label: 'Toplam SKY teklifi',
                value: totalSkyQuotes,
                detail: 'Kaydedilen tüm teklifler',
                filter: 'all' as const,
                tone: 'border-slate-200 bg-white text-slate-900',
              },
              {
                label: 'Olumlu dönüş',
                value: wonSkyQuotes,
                detail: 'Kabul edildi / poliçeleşti',
                filter: 'accepted' as const,
                tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
              },
              {
                label: 'Olumsuz dönüş',
                value: lostSkyQuotes,
                detail: 'Müşteri bizi tercih etmedi',
                filter: 'rejected' as const,
                tone: 'border-rose-200 bg-rose-50 text-rose-800',
              },
              {
                label: 'Takip bekleyen',
                value: pendingSkyQuotes,
                detail: 'Taslak veya müşteri dönüşü bekleniyor',
                filter: 'pending' as const,
                tone: 'border-amber-200 bg-amber-50 text-amber-800',
              },
              {
                label: 'Teklif dönüşüm oranı',
                value: `${conversionRate}%`,
                detail: 'Olumlu teklif / toplam teklif',
                tone: 'border-blue-200 bg-blue-50 text-blue-800',
              },
            ];

            return (
              <section className="mb-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-white via-blue-50/50 to-white p-4 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      📊 SKY teklif performansı
                    </h2>
                    <p className="text-xs text-slate-500">
                      Tekliflerin sonuçlarını ve satışa dönüşümünü takip edin
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('teklif-merkezi')}
                    className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    Teklif merkezine git →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                  {quoteCards.map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => {
                        setSkyQuoteStatusFilter(card.filter || 'all');
                        setActiveView('teklif-merkezi');
                      }}
                      className={`rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${card.tone}`}
                    >
                      <div className="text-xs opacity-80">{card.label}</div>
                      <div className="mt-1 text-2xl font-black tabular-nums">
                        {card.value}
                      </div>
                      <div className="mt-1 text-xs opacity-75">
                        {card.detail}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })()}

          <section className="mb-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border-2 border-cyan-300 bg-gradient-to-br from-white via-cyan-50/70 to-blue-50 p-4 shadow-[0_0_8px_rgba(34,211,238,0.55),0_0_20px_rgba(59,130,246,0.28)] ring-1 ring-cyan-200/80">
              <div className="mb-3 flex justify-between">
                <h2 className="font-bold text-slate-900 [text-shadow:0_0_10px_rgba(34,211,238,0.35)]">
                  ✨ Poliçe yenileme takibi
                </h2>
                <span className="text-sm text-red-600">
                  {expired.length} süresi geçmiş
                </span>
              </div>
              {upcoming.length === 0 ? (
                <p className="text-sm text-slate-500">
                  14 gün içinde yenilenecek poliçe yok.
                </p>
              ) : (
                upcoming.slice(0, 8).map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-t py-2 text-sm"
                  >
                    <span className="min-w-0">
                      {customerMap[p.customer_id || '']?.full_name || 'Müşteri'}{' '}
                      · {p.branch} · {p.plate || p.policy_number}
                    </span>
                    <div className="flex shrink-0 items-center gap-3">
                      <b>{daysLeft(p.end_date)} gün</b>
                      <button
                        type="button"
                        onClick={() => openPolicy(p)}
                        className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 font-medium text-blue-700 transition hover:bg-blue-50"
                      >
                        Poliçeyi görüntüle
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-4">
              <h2 className="mb-3 font-bold">
                Arşiv yenileme uyarıları ({archivedAlerts.length})
              </h2>
              {archivedAlerts.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Yaklaşan arşiv poliçesi yok.
                </p>
              ) : (
                archivedAlerts.map((p) => (
                  <div
                    key={p.id}
                    className="flex justify-between border-t py-2 text-sm"
                  >
                    <span>
                      {customerMap[p.customer_id || '']?.full_name} · {p.branch}
                    </span>
                    <button
                      onClick={() => changeTracking(p, 'active')}
                      className="text-blue-700"
                    >
                      Geri al
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <details className="mb-4 rounded-xl border border-red-200 bg-white p-4">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 font-bold">
              <span>⏰ Süresi geçmiş poliçeler</span>
              <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                {expired.length} poliçe
              </span>
            </summary>
            <p className="mt-2 text-sm text-slate-500">
              Vadesi dolmuş ve yenileme takibinde bulunan poliçeler. Kayıtları
              açıp düzenleyebilir, yenileme durumlarını kontrol edebilirsiniz.
            </p>
            <div className="mt-3">
              <input
                type="search"
                value={expiredPolicySearch}
                onChange={(e) => setExpiredPolicySearch(e.target.value)}
                placeholder="Plaka veya müşteri adı / telefon ile süresi geçmiş poliçe ara..."
                aria-label="Süresi geçmiş poliçelerde ara"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {normalizedExpiredSearch && (
                <div className="mt-1 text-xs text-slate-500">
                  {filteredExpired.length} sonuç bulundu
                </div>
              )}
            </div>
            {expired.length === 0 ? (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                Süresi geçmiş poliçe bulunmuyor.
              </p>
            ) : filteredExpired.length === 0 ? (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                Aramanızla eşleşen süresi geçmiş poliçe bulunamadı.
              </p>
            ) : (
              <div className="mt-3 max-h-96 overflow-y-auto rounded-lg border">
                {[...filteredExpired]
                  .sort((a, b) =>
                    (a.end_date || '').localeCompare(b.end_date || '')
                  )
                  .map((p) => {
                    const customer = customerMap[p.customer_id || ''];
                    const overdueDays = Math.abs(daysLeft(p.end_date) ?? 0);
                    return (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-b px-3 py-3 text-sm last:border-b-0"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold">
                            {customer?.full_name || 'Müşteri'} · {p.branch}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            {p.plate || 'Plaka yok'} ·{' '}
                            {p.company || 'Şirket yok'} ·{' '}
                            {p.policy_number || 'Poliçe no yok'}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            Bitiş: {dateTR(p.end_date)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-red-600">
                            {overdueDays} gün geçmiş
                          </span>
                          <button
                            type="button"
                            onClick={() => openPolicy(p)}
                            className="rounded-lg border border-blue-200 px-3 py-1.5 font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Poliçeyi aç
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </details>

          <section className="mb-4 rounded-xl border border-pink-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold">🎂 Yaklaşan doğum günleri</h2>
              <span className="text-sm text-pink-700">
                {upcomingBirthdays.length} müşteri
              </span>
            </div>

            {upcomingBirthdays.length === 0 ? (
              <p className="text-sm text-slate-500">
                Önümüzdeki 7 gün içinde doğum günü olan müşteri yok.
              </p>
            ) : (
              upcomingBirthdays.map(({ customer, days }) => (
                <div
                  key={customer.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-t py-3 text-sm"
                >
                  <div>
                    <b>{customer.full_name}</b>
                    <div className="text-xs text-slate-500">
                      {customer.phone || 'Telefon yok'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-pink-700">
                      {days === 0 ? 'Bugün' : `${days} gün kaldı`}
                    </span>
                    {whatsappNumber(customer.phone) && (
                      <a
                        href={`https://wa.me/${whatsappNumber(customer.phone)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-700"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}

            <section className="mb-4 rounded-xl border border-blue-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold">📅 Yaklaşan mesleki özel günler</h2>
                <span className="text-sm text-blue-700">
                  {upcomingOccupationDays.length} hatırlatma
                </span>
              </div>

              {upcomingOccupationDays.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Önümüzdeki 7 gün içinde mesleki özel gün bulunmuyor.
                </p>
              ) : (
                upcomingOccupationDays.map(
                  ({ customer, title, days }, index) => (
                    <div
                      key={`${customer.id}-${title}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-2 border-t py-3 text-sm"
                    >
                      <div>
                        <b>{customer.full_name}</b>
                        <div className="text-xs text-slate-500">
                          {title} · {customer.occupation}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-blue-700">
                          {days === 0 ? 'Bugün' : `${days} gün kaldı`}
                        </span>
                        {whatsappNumber(customer.phone) && (
                          <a
                            href={`https://wa.me/${whatsappNumber(
                              customer.phone
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-700"
                          >
                            WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  )
                )
              )}
            </section>

            <section className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold text-amber-900">
                  🔔 Müşteri Hatırlatmaları
                </h2>
                <span className="text-sm text-amber-700">7 / 3 / 0 gün</span>
              </div>

              {[
                ...upcomingBirthdays
                  .filter((x) => [7, 3, 0].includes(x.days))
                  .map((x) => ({
                    customer: x.customer,
                    title: 'Doğum Günü',
                    days: x.days,
                    message: `Merhaba ${x.customer.full_name}, doğum gününüzü kutlar, sağlıklı ve mutlu yıllar dileriz.`,
                  })),
                ...upcomingOccupationDays
                  .filter((x) => [7, 3, 0].includes(x.days))
                  .map((x) => ({
                    customer: x.customer,
                    title: x.title,
                    days: x.days,
                    message: `Merhaba ${x.customer.full_name}, ${x.title} kutlu olsun. Emekleriniz ve çalışmalarınız için teşekkür ederiz.`,
                  })),
              ].length === 0 ? (
                <p className="text-sm text-slate-600">
                  Bugün için 7, 3 veya 0 günlük hatırlatma bulunmuyor.
                </p>
              ) : (
                [
                  ...upcomingBirthdays
                    .filter((x) => [7, 3, 0].includes(x.days))
                    .map((x) => ({
                      customer: x.customer,
                      title: 'Doğum Günü',
                      days: x.days,
                      message: `Merhaba ${x.customer.full_name}, doğum gününüzü kutlar, sağlıklı ve mutlu yıllar dileriz.`,
                    })),
                  ...upcomingOccupationDays
                    .filter((x) => [7, 3, 0].includes(x.days))
                    .map((x) => ({
                      customer: x.customer,
                      title: x.title,
                      days: x.days,
                      message: `Merhaba ${x.customer.full_name}, ${x.title} kutlu olsun. Emekleriniz ve çalışmalarınız için teşekkür ederiz.`,
                    })),
                ].map((item, index) => (
                  <div
                    key={`${item.customer.id}-${item.title}-${item.days}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200 py-3 text-sm"
                  >
                    <div>
                      <b>{item.customer.full_name}</b>
                      <div className="text-slate-600">{item.title}</div>
                      <div className="font-semibold text-amber-800">
                        {item.days === 0 ? 'Bugün!' : `${item.days} gün kaldı`}
                      </div>
                    </div>

                    {whatsappNumber(item.customer.phone) && (
                      <a
                        href={`https://wa.me/${whatsappNumber(
                          item.customer.phone
                        )}?text=${encodeURIComponent(item.message)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700"
                      >
                        WhatsApp Mesajı
                      </a>
                    )}
                  </div>
                ))
              )}
            </section>
          </section>
        </div>
        <div hidden={activeView !== 'musteriler'}>
          <details
            open={!!search.trim()}
            className="mb-4 rounded-xl bg-white shadow-sm"
          >
            <summary className="cursor-pointer list-none p-4 font-bold">
              Müşteri portföyü · {customers.length}
            </summary>
            <section className="border-t p-4">
              <div className="mb-3 flex flex-wrap justify-between gap-2">
                <h2 className="text-lg font-bold">Müşteri portföyü</h2>
                <button
                  onClick={() => openCustomer()}
                  className={`${btn} bg-blue-700 text-white`}
                >
                  + Yeni müşteri ekle
                </button>
              </div>
              {loading ? (
                <p className="py-8 text-center text-slate-500">
                  Veriler yükleniyor...
                </p>
              ) : visibleCustomers.length === 0 ? (
                <p className="py-8 text-center text-slate-500">
                  Müşteri bulunamadı.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {visibleCustomers.map((c) => {
                    const ps = policies.filter((p) => p.customer_id === c.id);
                    return (
                      <article key={c.id} className="rounded-xl border p-3">
                        <div className="flex justify-between gap-2">
                          <button
                            className="text-left font-bold text-blue-800"
                            onClick={() =>
                              setSelected(selected === c.id ? null : c.id)
                            }
                          >
                            {c.full_name}
                          </button>
                          <div className="flex gap-1">
                            <button
                              className="text-xs text-blue-700"
                              onClick={() => openCustomer(c)}
                            >
                              {whatsappNumber(c.phone) && (
                                <a
                                  href={`https://wa.me/${whatsappNumber(
                                    c.phone
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp sohbetini aç"
                                  className="rounded px-2 text-sm text-green-700 hover:bg-green-50"
                                >
                                  💬 WhatsApp
                                </a>
                              )}
                              Düzenle
                            </button>
                            <button
                              className="text-xs text-red-600"
                              onClick={() => deleteCustomer(c)}
                            >
                              Sil
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {c.phone || 'Telefon yok'} ·{' '}
                          {c.occupation || 'Meslek yok'} · {ps.length} poliçe
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {ps.slice(0, 5).map((p) => (
                            <span
                              key={p.id}
                              className="rounded-full bg-slate-100 px-2 py-1 text-xs"
                            >
                              {p.branch} {p.plate || ''}
                            </span>
                          ))}
                        </div>
                        {selected === c.id && (
                          <div className="mt-3 border-t pt-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                className={`${btn} bg-blue-700 text-white`}
                                onClick={() => openPolicy()}
                              >
                                + Poliçe
                              </button>
                              <button
                                className={`${btn} bg-slate-100`}
                                onClick={() =>
                                  openModal('offer', {
                                    customer_id: c.id,
                                    offer_date: today(),
                                  })
                                }
                              >
                                + Teklif
                              </button>
                              <button
                                className={`${btn} bg-slate-100`}
                                onClick={() => openModal('note')}
                              >
                                + Görüşme notu
                              </button>
                              <button
                                className={`${btn} bg-slate-100`}
                                onClick={() =>
                                  openModal('reminder', {
                                    customer_id: c.id,
                                    reminder_date: today(),
                                  })
                                }
                              >
                                + Hatırlatma
                              </button>
                              <button
                                className={`${btn} bg-slate-100`}
                                onClick={() =>
                                  openModal('task', { customer_id: c.id })
                                }
                              >
                                + Ajanda işi
                              </button>
                            </div>
                            <div className="mt-3 rounded-lg border bg-white p-3">
                              <h3 className="mb-2 font-semibold">
                                Müşteri bilgileri
                              </h3>
                              <div className="grid gap-2 text-sm sm:grid-cols-2">
                                <p>
                                  <span className="text-slate-500">
                                    T.C. kimlik:
                                  </span>{' '}
                                  {c.tc_number || 'Eklenmemiş'}
                                </p>
                                <p>
                                  <span className="text-slate-500">
                                    E-posta:
                                  </span>{' '}
                                  {c.email || 'Eklenmemiş'}
                                </p>
                                <p>
                                  <span className="text-slate-500">
                                    Doğum tarihi:
                                  </span>{' '}
                                  {dateTR(c.birth_date)}
                                </p>
                                <p>
                                  <span className="text-slate-500">
                                    Müşteri aşaması:
                                  </span>{' '}
                                  {(
                                    {
                                      customer: 'Mevcut müşteri',
                                      policy_prospect: 'Poliçe adayı',
                                      quote_prospect: 'Teklif adayı',
                                      potential: 'Potansiyel müşteri',
                                    } as Record<string, string>
                                  )[c.customer_status || ''] || 'Belirtilmedi'}
                                </p>
                                <p>
                                  <span className="text-slate-500">
                                    İlgilendiği branş:
                                  </span>{' '}
                                  {c.interested_branch || 'Belirtilmedi'}
                                </p>
                                <p>
                                  <span className="text-slate-500">
                                    Kaynak:
                                  </span>{' '}
                                  {c.lead_source || 'Belirtilmedi'}
                                </p>
                                <p>
                                  <span className="text-slate-500">Konum:</span>{' '}
                                  {[c.province, c.district]
                                    .filter(Boolean)
                                    .join(' / ') || 'Belirtilmedi'}
                                </p>
                                <p>
                                  <span className="text-slate-500">Adres:</span>{' '}
                                  {c.address || 'Belirtilmedi'}
                                </p>
                              </div>
                              {c.notes && (
                                <div className="mt-3 border-t pt-2 text-sm">
                                  <span className="font-medium">
                                    Genel müşteri notu:
                                  </span>
                                  <p className="mt-1 whitespace-pre-wrap text-slate-600">
                                    {c.notes}
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="mt-3">
                              <h3 className="font-semibold">Poliçeler</h3>
                              {ps.map((p) => (
                                <div
                                  key={p.id}
                                  className="mt-2 rounded-lg bg-slate-50 p-2 text-sm"
                                >
                                  <div className="flex flex-wrap justify-between gap-2">
                                    <span>
                                      <b>{p.branch}</b> ·{' '}
                                      {p.company || 'Şirket yok'} ·{' '}
                                      {p.plate || 'Plaka yok'} ·{' '}
                                      {p.policy_number || 'No yok'}
                                    </span>
                                    <button
                                      className="text-blue-700"
                                      onClick={() => openPolicy(p)}
                                    >
                                      Düzenle
                                    </button>
                                  </div>
                                  <div className="mt-1 text-xs text-slate-500">
                                    Bitiş {dateTR(p.end_date)} · Prim{' '}
                                    {money(policyCollectionTotal(p))} · Ödenen{' '}
                                    {money(
                                      payments
                                        .filter((x) => x.policy_id === p.id)
                                        .reduce(
                                          (s, x) => s + Number(x.amount),
                                          0
                                        )
                                    )}{' '}
                                    · Kalan{' '}
                                    {money(
                                      Math.max(
                                        0,
                                        policyCollectionTotal(p) -
                                          payments
                                            .filter((x) => x.policy_id === p.id)
                                            .reduce(
                                              (s, x) => s + Number(x.amount),
                                              0
                                            )
                                      )
                                    )}
                                  </div>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <button
                                      className="text-xs text-emerald-700"
                                      onClick={() =>
                                        openModal('payment', {
                                          policy_id: p.id,
                                          payment_date: today(),
                                        })
                                      }
                                    >
                                      Tahsilat ekle
                                    </button>
                                    {Math.max(
                                      0,
                                      policyCollectionTotal(p) -
                                        payments
                                          .filter((x) => x.policy_id === p.id)
                                          .reduce(
                                            (sum, x) =>
                                              sum + Number(x.amount || 0),
                                            0
                                          )
                                    ) > 0.009 && (
                                      <button
                                        className="text-xs font-semibold text-green-700"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          void collectPolicyBalance(p);
                                        }}
                                      >
                                        Tamamını tahsil et
                                      </button>
                                    )}
                                    <button
                                      className="text-xs text-violet-700"
                                      onClick={() =>
                                        openModal('endorsement', {
                                          policy_id: p.id,
                                          branch: p.branch || '',
                                          plate: p.plate || '',
                                          company: p.company || '',
                                          customer_id: c.id,
                                        })
                                      }
                                    >
                                      Zeyil ekle
                                    </button>
                                    <button
                                      className="text-xs text-blue-700"
                                      onClick={() =>
                                        openModal('document', {
                                          policy_id: p.id,
                                          document_policy_mode: 'existing',
                                        })
                                      }
                                    >
                                      PDF yükle
                                    </button>
                                    <button
                                      className="text-xs text-amber-700"
                                      onClick={() =>
                                        changeTracking(p, 'archived')
                                      }
                                    >
                                      Arşivle
                                    </button>
                                    <button
                                      className="text-xs text-red-700"
                                      onClick={() => deletePolicy(p)}
                                    >
                                      Sil
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="mt-3 rounded-lg border bg-white p-3">
                              <div className="mb-2 flex items-center justify-between gap-2">
                                <h3 className="font-semibold">
                                  Görüşme geçmişi
                                </h3>
                                <span className="text-xs text-slate-500">
                                  {customerNotes.length} kayıt
                                </span>
                              </div>
                              {customerNotes.length === 0 ? (
                                <p className="text-sm text-slate-500">
                                  Henüz görüşme notu eklenmemiş.
                                </p>
                              ) : (
                                <div className="space-y-2">
                                  {customerNotes.map((n) => (
                                    <div
                                      key={n.id}
                                      className="rounded-md bg-slate-50 p-2 text-sm"
                                    >
                                      <div className="flex flex-wrap justify-between gap-2">
                                        <b>
                                          {n.note_type === 'conversation'
                                            ? 'Görüşme'
                                            : n.note_type === 'call'
                                            ? 'Telefon'
                                            : n.note_type === 'meeting'
                                            ? 'Toplantı'
                                            : n.note_type}
                                        </b>
                                        <span className="text-xs text-slate-500">
                                          {n.created_at
                                            ? new Date(
                                                n.created_at
                                              ).toLocaleString('tr-TR')
                                            : 'Tarih yok'}
                                        </span>
                                      </div>
                                      <p className="mt-1 whitespace-pre-wrap">
                                        {n.content}
                                      </p>
                                      {n.follow_up_at && (
                                        <p className="mt-1 text-xs font-medium text-amber-700">
                                          Takip tarihi: {dateTR(n.follow_up_at)}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="mt-3">
                              <h3 className="font-semibold">Teklifler</h3>
                              {customerOffers.map((o) => (
                                <div
                                  key={o.id}
                                  className="border-t py-2 text-sm"
                                >
                                  {o.branch} ·{' '}
                                  {o.company || 'Şirket belirtilmedi'} ·{' '}
                                  {money(o.offer_amount)} · {o.status}
                                </div>
                              ))}
                            </div>
                            <div className="mt-3">
                              <h3 className="font-semibold">Belgeler</h3>
                              {(() => {
                                const customerDocs = [
                                  ...customerDocuments.filter(
                                    (d) => d.customer_id === c.id
                                  ),
                                  ...documents.filter(
                                    (d) =>
                                      d.customer_id === c.id && !d.policy_id
                                  ),
                                ];
                                if (!customerDocs.length) {
                                  return (
                                    <p className="py-2 text-sm text-slate-500">
                                      Bu müşteriye henüz evrak yüklenmemiş.
                                      Müşteriyi Düzenle bölümünden evrak
                                      ekleyebilirsin.
                                    </p>
                                  );
                                }
                                return customerDocs.map((d) => (
                                  <div
                                    key={d.id}
                                    className="flex justify-between border-t py-2 text-sm"
                                  >
                                    <span className="min-w-0">
                                      <b className="block truncate">
                                        {d.file_name}
                                      </b>
                                      <small className="text-slate-500">
                                        {d.document_type === 'identity'
                                          ? 'Kimlik'
                                          : d.document_type === 'registration'
                                          ? 'Ruhsat'
                                          : 'Diğer belge'}{' '}
                                        ·{' '}
                                        {d.mime_type?.startsWith('image/')
                                          ? 'Görsel'
                                          : 'PDF'}
                                      </small>
                                      {d.mime_type?.startsWith('image/') &&
                                        documentUrls[d.id] && (
                                          <a
                                            href={documentUrls[d.id]}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-2 block"
                                          >
                                            <img
                                              src={documentUrls[d.id]}
                                              alt={d.file_name}
                                              className="h-24 max-w-[150px] rounded-lg border object-cover"
                                            />
                                          </a>
                                        )}
                                    </span>
                                    <button
                                      onClick={() => openDocument(d)}
                                      className="text-blue-700"
                                    >
                                      Aç
                                    </button>
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </details>
        </div>
        <div hidden={activeView !== 'tahsilat'}>
          <details className="mb-4 rounded-xl bg-white shadow-sm">
            <summary className="cursor-pointer list-none p-4 font-bold">
              Borçlu müşteri bakiyeleri · {customerBalances.length} müşteri ·{' '}
              {money(unpaid)}
            </summary>
            <section className="border-t p-4">
              {customerBalances.length === 0 ? (
                <p className="py-4 text-sm text-slate-500">
                  Açık müşteri bakiyesi bulunmuyor.
                </p>
              ) : (
                <div className="space-y-3">
                  {customerBalances.map(
                    ({ customer, balance, policies: duePolicies }) => (
                      <div key={customer.id} className="rounded-xl border p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <b>{customer.full_name}</b>
                            <p className="text-xs text-slate-500">
                              {customer.phone || 'Telefon yok'}
                            </p>
                          </div>
                          <b className="text-red-700">{money(balance)}</b>
                        </div>
                        <div className="mt-2 space-y-1 border-t pt-2">
                          {duePolicies.map((p) => {
                            const paid = payments
                              .filter((x) => x.policy_id === p.id)
                              .reduce(
                                (sum, x) => sum + Number(x.amount || 0),
                                0
                              );
                            const remaining = Math.max(
                              0,
                              policyCollectionTotal(p) - paid
                            );
                            return (
                              <div
                                key={p.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => setDetailPolicy(p)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') setDetailPolicy(p);
                                }}
                                className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-md py-1 text-sm hover:bg-blue-50"
                              >
                                <span>
                                  {p.branch} ·{' '}
                                  {p.policy_number ||
                                    p.plate ||
                                    'Poliçe no yok'}{' '}
                                  · Prim + zeyil{' '}
                                  {money(policyCollectionTotal(p))} · Tahsil
                                  edilen {money(paid)}
                                </span>
                                <div className="flex flex-wrap items-center gap-3">
                                  <span className="font-semibold text-red-700">
                                    Kalan {money(remaining)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDetailPolicy(p);
                                    }}
                                    className="text-blue-700 font-semibold text-xs"
                                  >
                                    Detay
                                  </button>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={busy || remaining <= 0}
                                      onClick={() =>
                                        openModal('payment', {
                                          policy_id: p.id,
                                          amount: '',
                                          payment_date: today(),
                                          payment_method: '',
                                          notes: '',
                                        })
                                      }
                                      className={`${btn} bg-blue-700 text-white disabled:opacity-50`}
                                    >
                                      Kısmi tahsilat
                                    </button>

                                    <button
                                      type="button"
                                      disabled={busy || remaining <= 0}
                                      onClick={() => collectPolicyBalance(p)}
                                      className={`${btn} bg-emerald-700 text-white disabled:opacity-50`}
                                    >
                                      Kalanı tamamen tahsil et
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </section>
          </details>
        </div>
        <div hidden={activeView !== 'teklifler'}>
          <details className="mb-4 rounded-xl bg-white shadow-sm">
            <summary className="cursor-pointer list-none p-4 font-bold">
              Teklif takibi · {offers.length + skyQuotes.length}
            </summary>
            <section className="border-t p-4">
              <div className="mb-3 flex justify-between">
                <h2 className="font-bold">
                  Teklif takibi ({offers.length + skyQuotes.length})
                </h2>
                <button
                  onClick={() => openModal('offer', { offer_date: today() })}
                  className="text-sm text-blue-700"
                >
                  + Teklif ekle
                </button>
              </div>
              {offers.slice(0, 15).map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap justify-between gap-2 border-t py-2 text-sm"
                >
                  <span>
                    {customerMap[o.customer_id]?.full_name || 'Müşteri'} ·{' '}
                    {o.branch} · {money(o.offer_amount)} · {o.status}
                  </span>
                  <select
                    className="rounded border p-1"
                    value={o.status}
                    onChange={(e) =>
                      void run(
                        () =>
                          supabase
                            .from('offers')
                            .update({ status: e.target.value })
                            .eq('id', o.id),
                        'Teklif durumu güncellendi.'
                      )
                    }
                  >
                    <option value="pending">Bekliyor</option>
                    <option value="competitor">Rakibe gitti</option>
                    <option value="won">Satış oldu</option>
                  </select>
                </div>
              ))}
              {skyQuotes.length > 0 && (
                <div className="mt-5 border-t pt-4">
                  <h3 className="mb-2 font-bold">
                    SKY Teklif Merkezi kayıtları ({skyQuotes.length})
                  </h3>
                  <div className="space-y-2">
                    {skyQuotes.slice(0, 30).map((q: any) => (
                      <div
                        key={`sky-${q.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                      >
                        <span>
                          <b>
                            {customerMap[q.customer_id]?.full_name || 'Müşteri'}
                          </b>{' '}
                          · {q.branch} · {q.plate || 'Plaka yok'} ·{' '}
                          {dateTR(q.quote_date)} ·{' '}
                          {(q.company_offers || []).length} şirket
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailSkyQuote(q)}
                            className={`${btn} bg-slate-100 text-slate-800`}
                          >
                            Teklifleri görüntüle
                          </button>
                          <button
                            type="button"
                            onClick={() => printSkyQuote(q)}
                            className={`${btn} bg-blue-50 text-blue-800`}
                          >
                            PDF indir
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </details>
        </div>
        <div hidden={activeView !== 'teklif-merkezi'}>
          <section className="mb-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm md:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  ✦ SKY Teklif Merkezi
                </h2>
                <p className="text-sm text-slate-500">
                  Şirket tekliflerini manuel gir, karşılaştır ve müşteriye
                  kurumsal çıktı hazırla.
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                {skyQuotes.length} kayıt
              </span>
            </div>
            <form onSubmit={saveSkyQuote} className="space-y-5">
              <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-lg bg-blue-700 px-2 py-1 text-xs font-bold text-white">
                    01
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Teklifin temel bilgileri
                    </h3>
                    <p className="text-xs text-slate-500">
                      Müşteriyi ve sigorta branşını seçerek başlayın.
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <Field label="Müşteri *">
                    <div className="flex gap-2">
                      <div className="min-w-0 flex-1">
                        <SearchableCustomerSelect
                          customers={customers}
                          value={quoteDraft.customer_id || ''}
                          onChange={(id) => updateQuoteDraft('customer_id', id)}
                          className={input}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowQuickCustomer((v) => !v)}
                        className={`${btn} shrink-0 bg-emerald-600 text-white`}
                      >
                        + Yeni müşteri
                      </button>
                    </div>
                    {showQuickCustomer && (
                      <div className="mt-2 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            className={input}
                            placeholder="Ad soyad / unvan *"
                            value={quickCustomer.full_name}
                            onChange={(e) =>
                              setQuickCustomer((v) => ({
                                ...v,
                                full_name: e.target.value,
                              }))
                            }
                          />
                          <input
                            className={input}
                            placeholder="Telefon"
                            value={quickCustomer.phone}
                            onChange={(e) =>
                              setQuickCustomer((v) => ({
                                ...v,
                                phone: e.target.value,
                              }))
                            }
                          />
                          <input
                            className={input}
                            placeholder="T.C. kimlik / Vergi no"
                            value={quickCustomer.tc_number}
                            onChange={(e) =>
                              setQuickCustomer((v) => ({
                                ...v,
                                tc_number: e.target.value,
                              }))
                            }
                          />
                          <input
                            className={input}
                            type="email"
                            placeholder="E-posta"
                            value={quickCustomer.email}
                            onChange={(e) =>
                              setQuickCustomer((v) => ({
                                ...v,
                                email: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            className={`${btn} bg-white text-slate-700`}
                            onClick={() => setShowQuickCustomer(false)}
                          >
                            Vazgeç
                          </button>
                          <button
                            type="button"
                            disabled={quickCustomerSaving}
                            className={`${btn} bg-emerald-700 text-white`}
                            onClick={addQuickCustomer}
                          >
                            {quickCustomerSaving
                              ? 'Kaydediliyor...'
                              : 'Müşteriyi kaydet ve seç'}
                          </button>
                        </div>
                      </div>
                    )}
                  </Field>
                  <Field label="Sigorta branşı *">
                    <select
                      className={input}
                      value={quoteDraft.branch || 'Trafik'}
                      onChange={(e) => {
                        updateQuoteDraft('branch', e.target.value);
                        updateQuoteDraft('branch_data', {});
                        updateQuoteDraft('cross_sell', []);
                      }}
                    >
                      {QUOTE_BRANCHES.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  {(quoteDraft.branch === 'Trafik' ||
                    quoteDraft.branch === 'Trafiğim Tamam Sigortası' ||
                    quoteDraft.branch === 'Kasko') && (
                    <Field label="Araç plakası">
                      <input
                        className={input}
                        value={quoteDraft.plate || ''}
                        onChange={(e) =>
                          updateQuoteDraft(
                            'plate',
                            e.target.value.toLocaleUpperCase('tr-TR')
                          )
                        }
                        placeholder="42 ABC 123"
                      />
                    </Field>
                  )}
                  <Field label="Teklif tarihi">
                    <input
                      type="date"
                      className={input}
                      value={quoteDraft.quote_date || today()}
                      onChange={(e) =>
                        updateQuoteDraft('quote_date', e.target.value)
                      }
                    />
                  </Field>
                  <Field label="Takip durumu">
                    <select
                      className={input}
                      value={quoteDraft.status || 'draft'}
                      onChange={(e) =>
                        updateQuoteDraft('status', e.target.value)
                      }
                    >
                      <option value="draft">Taslak</option>
                      <option value="sent">Müşteriye gönderildi</option>
                      <option value="reviewing">Değerlendiriliyor</option>
                      <option value="accepted">Kabul edildi</option>
                      <option value="rejected">Reddedildi</option>
                    </select>
                  </Field>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-lg bg-blue-700 px-2 py-1 text-xs font-bold text-white">
                    02
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Branşa özel bilgiler
                    </h3>
                    <p className="text-xs text-slate-500">
                      Seçtiğiniz branşa göre ilgili alanlar otomatik açılır.
                    </p>
                  </div>
                </div>
                <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <h4 className="mb-3 text-sm font-bold text-slate-800">
                    Tüm branşlarda ortak bilgiler
                  </h4>
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="Sigorta yenileme tarihi">
                      <input
                        type="date"
                        className={input}
                        value={quoteDraft.branch_data?.renewal_date || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('renewal_date', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="T.C. kimlik / Vergi numarası">
                      <input
                        className={input}
                        inputMode="numeric"
                        value={quoteDraft.branch_data?.tax_number || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('tax_number', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Meslek">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.profession || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('profession', e.target.value)
                        }
                        placeholder="Sigortalının mesleği"
                      />
                    </Field>
                    <Field label="Yenilenecek poliçe numarası">
                      <input
                        className={input}
                        value={
                          quoteDraft.branch_data?.renewal_policy_number || ''
                        }
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'renewal_policy_number',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Önceki poliçenin sigorta şirketi">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.previous_company || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'previous_company',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                  </div>
                </div>
                {(quoteDraft.branch === 'Trafik' ||
                  quoteDraft.branch === 'Trafiğim Tamam Sigortası') && (
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="Araç markası / modeli">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.vehicle || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('vehicle', e.target.value)
                        }
                        placeholder="Marka ve model"
                      />
                    </Field>
                    <Field label="Model yılı">
                      <input
                        type="number"
                        className={input}
                        value={quoteDraft.branch_data?.model_year || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('model_year', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Kullanım şekli">
                      <select
                        className={input}
                        value={quoteDraft.branch_data?.vehicle_usage || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('vehicle_usage', e.target.value)
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Hususi</option>
                        <option>Ticari</option>
                        <option>Kamyonet</option>
                        <option>Kamyon</option>
                        <option>Motosiklet</option>
                      </select>
                    </Field>
                    <Field label="Şasi numarası">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.chassis_number || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'chassis_number',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Motor numarası">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.engine_number || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('engine_number', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Ruhsat seri / belge no">
                      <input
                        className={input}
                        value={
                          quoteDraft.branch_data?.registration_serial || ''
                        }
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'registration_serial',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Araç sahibi / sigortalı">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.insured_name || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('insured_name', e.target.value)
                        }
                      />
                    </Field>
                  </div>
                )}
                {quoteDraft.branch === 'Trafiğim Tamam Sigortası' && (
                  <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50/50 p-4">
                    <h4 className="mb-1 text-sm font-bold text-slate-900">
                      Trafiğim Tamam Sigortası – teminat ve limitleri
                    </h4>
                    <p className="mb-3 text-xs text-slate-600">
                      Aşağıdaki dört teminat Ray Sigorta'nın ürün açıklamasına
                      göre listelenmiştir. Limitleri teklif/poliçe dokümanındaki
                      değerlerle girin; sistem limit uydurmaz.
                    </p>
                    <div className="grid gap-3 md:grid-cols-2">
                      {[
                        [
                          'tts_imm_limit',
                          'İMM teminat limiti',
                          'Zorunlu trafik limitlerini aşan karşı tarafa ait maddi zararlar',
                        ],
                        [
                          'tts_tow_limit',
                          'Karşı taraf çekici gideri limiti',
                          'Kaza sonrası karşı taraf aracının çekilme giderleri',
                        ],
                        [
                          'tts_replacement_limit',
                          'Karşı taraf ikame araç gideri limiti',
                          'Karşı taraf aracının onarım süresindeki ikame araç ihtiyacı',
                        ],
                        [
                          'tts_income_loss_limit',
                          'Ticari araç kazanç kaybı limiti',
                          'Karşı araç ticari ise kullanılamadığı süreye bağlı kazanç kaybı',
                        ],
                      ].map(([key, label, help]) => (
                        <Field key={key} label={label}>
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.[key] || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(key, e.target.value)
                            }
                            placeholder="Örn. 100.000 TL / Poliçe limiti"
                          />
                          <p className="mt-1 text-xs text-slate-500">{help}</p>
                        </Field>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-rose-800">
                      Not: Ürün karşı tarafın zararlarına yöneliktir;
                      sigortalının kendi aracındaki hasarı karşılamaz. Kesin
                      limit ve şartlar Ray Sigorta teklifinde/poliçesinde
                      kontrol edilmelidir.
                    </p>
                  </div>
                )}
                {quoteDraft.branch === 'Kasko' && (
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="Araç markası / modeli">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.vehicle || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('vehicle', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Model yılı">
                      <input
                        type="number"
                        className={input}
                        value={quoteDraft.branch_data?.model_year || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('model_year', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Araç değeri (₺)">
                      <input
                        type="text"
                        inputMode="numeric"
                        className={input}
                        value={quoteDraft.branch_data?.vehicle_value || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'vehicle_value',
                            formatThousandsInput(e.target.value)
                          )
                        }
                        placeholder="Örn. 1.250.000"
                      />
                    </Field>
                    <Field label="Kullanım şekli">
                      <select
                        className={input}
                        value={quoteDraft.branch_data?.vehicle_usage || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('vehicle_usage', e.target.value)
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Hususi</option>
                        <option>Ticari</option>
                        <option>Kamyonet</option>
                        <option>Motosiklet</option>
                      </select>
                    </Field>
                    <Field label="Şasi numarası">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.chassis_number || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'chassis_number',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Motor numarası">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.engine_number || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('engine_number', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Ruhsat seri / belge no">
                      <input
                        className={input}
                        value={
                          quoteDraft.branch_data?.registration_serial || ''
                        }
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'registration_serial',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="İMM limiti">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.imm_limit || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'imm_limit',
                            formatThousandsInput(e.target.value)
                          )
                        }
                        placeholder="Örn. 5.000.000 TL"
                      />
                    </Field>
                    <Field label="İkame araç">
                      <select
                        className={input}
                        value={
                          quoteDraft.branch_data?.replacement_vehicle || ''
                        }
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'replacement_vehicle',
                            e.target.value
                          )
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Yok</option>
                        <option>7 gün</option>
                        <option>15 gün</option>
                        <option>30 gün</option>
                        <option>Diğer</option>
                      </select>
                    </Field>
                    <Field label="Servis tercihi">
                      <select
                        className={input}
                        value={quoteDraft.branch_data?.service_preference || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'service_preference',
                            e.target.value
                          )
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Yetkili servis</option>
                        <option>Özel servis</option>
                        <option>Yetkili ve özel servis</option>
                        <option>Anlaşmalı servis</option>
                      </select>
                    </Field>
                    <Field label="Yedek parça">
                      <select
                        className={input}
                        value={quoteDraft.branch_data?.parts_preference || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'parts_preference',
                            e.target.value
                          )
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Orijinal</option>
                        <option>Eşdeğer</option>
                        <option>Şirket şartlarına göre</option>
                      </select>
                    </Field>
                    <Field label="Muafiyet">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.deductible || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('deductible', e.target.value)
                        }
                      />
                    </Field>
                  </div>
                )}
                {(quoteDraft.branch === 'DASK' ||
                  quoteDraft.branch === 'Konut' ||
                  quoteDraft.branch === 'İşyeri') && (
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="UAVT / adres kodu">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.address_code || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('address_code', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Açık adres">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.property_address || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'property_address',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Yapı türü">
                      <select
                        className={input}
                        value={quoteDraft.branch_data?.building_type || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('building_type', e.target.value)
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Betonarme</option>
                        <option>Yığma</option>
                        <option>Çelik</option>
                        <option>Ahşap</option>
                        <option>Diğer</option>
                      </select>
                    </Field>
                    <Field label="Bina yaşı">
                      <input
                        type="number"
                        className={input}
                        value={quoteDraft.branch_data?.building_age || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('building_age', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Bina kat sayısı">
                      <input
                        type="number"
                        min="0"
                        className={input}
                        value={quoteDraft.branch_data?.floor_count || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('floor_count', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="İnşaat yılı">
                      <input
                        type="number"
                        min="1800"
                        max="2100"
                        className={input}
                        value={quoteDraft.branch_data?.construction_year || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'construction_year',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Bulunduğu kat">
                      <input
                        type="number"
                        min="-5"
                        className={input}
                        value={quoteDraft.branch_data?.floor_number || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('floor_number', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Brüt alan (m²)">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={input}
                        value={quoteDraft.branch_data?.gross_area || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('gross_area', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Net alan (m²)">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={input}
                        value={quoteDraft.branch_data?.net_area || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('net_area', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Bina bedeli (₺)">
                      <input
                        type="number"
                        className={input}
                        value={quoteDraft.branch_data?.building_value || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'building_value',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    {quoteDraft.branch !== 'DASK' && (
                      <>
                        <Field label="Eşya bedeli (₺)">
                          <input
                            type="number"
                            className={input}
                            value={quoteDraft.branch_data?.contents_value || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'contents_value',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Kullanım şekli">
                          <select
                            className={input}
                            value={quoteDraft.branch_data?.usage_type || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'usage_type',
                                e.target.value
                              )
                            }
                          >
                            <option value="">Seçiniz</option>
                            <option>Mesken</option>
                            <option>Ofis</option>
                            <option>Dükkan</option>
                            <option>Depo</option>
                            <option>Üretim alanı</option>
                          </select>
                        </Field>
                      </>
                    )}
                  </div>
                )}
                {(quoteDraft.branch === 'DASK' ||
                  quoteDraft.branch === 'Konut') && (
                  <section className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                    <div className="mb-3">
                      <h4 className="font-bold text-slate-900">
                        Mal Sahibi Bilgileri
                      </h4>
                      <p className="text-xs text-slate-600">
                        Mal sahibi sigortalıdan farklıysa bu alanı doldurun.
                        Bilgiler teklif kaydında ayrı saklanır.
                      </p>
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                      <Field label="Mal sahibi adı">
                        <input
                          className={input}
                          value={
                            quoteDraft.branch_data?.property_owner_first_name ||
                            ''
                          }
                          onChange={(e) =>
                            updateQuoteBranchData(
                              'property_owner_first_name',
                              e.target.value
                            )
                          }
                          placeholder="Adı"
                        />
                      </Field>
                      <Field label="Mal sahibi soyadı">
                        <input
                          className={input}
                          value={
                            quoteDraft.branch_data?.property_owner_last_name ||
                            ''
                          }
                          onChange={(e) =>
                            updateQuoteBranchData(
                              'property_owner_last_name',
                              e.target.value
                            )
                          }
                          placeholder="Soyadı"
                        />
                      </Field>
                      <Field label="Mal sahibi T.C. kimlik numarası">
                        <input
                          className={input}
                          inputMode="numeric"
                          maxLength={11}
                          value={
                            quoteDraft.branch_data?.property_owner_tc || ''
                          }
                          onChange={(e) =>
                            updateQuoteBranchData(
                              'property_owner_tc',
                              e.target.value.replace(/\D/g, '').slice(0, 11)
                            )
                          }
                          placeholder="11 haneli T.C."
                        />
                      </Field>
                      <Field label="İletişim telefonu">
                        <input
                          className={input}
                          type="tel"
                          inputMode="tel"
                          value={
                            quoteDraft.branch_data?.property_owner_phone || ''
                          }
                          onChange={(e) =>
                            updateQuoteBranchData(
                              'property_owner_phone',
                              e.target.value
                            )
                          }
                          placeholder="05xx xxx xx xx"
                        />
                      </Field>
                      <Field label="Doğum tarihi">
                        <input
                          className={input}
                          type="date"
                          value={
                            quoteDraft.branch_data?.property_owner_birth_date ||
                            ''
                          }
                          onChange={(e) =>
                            updateQuoteBranchData(
                              'property_owner_birth_date',
                              e.target.value
                            )
                          }
                        />
                      </Field>
                    </div>
                  </section>
                )}
                {true && (
                  <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900">
                          0–6 Yaş Çocuk Bilgileri
                        </h4>
                        <p className="text-xs text-slate-500">
                          Sağlık teklifine dahil edilecek çocukların T.C. kimlik
                          numarası ve doğum tarihlerini girin.
                        </p>
                      </div>
                      <button
                        type="button"
                        className={`${btn} bg-blue-700 text-white`}
                        onClick={() =>
                          updateQuoteBranchData('children', [
                            ...(Array.isArray(quoteDraft.branch_data?.children)
                              ? quoteDraft.branch_data.children
                              : []),
                            { full_name: '', tc_number: '', birth_date: '' },
                          ])
                        }
                      >
                        + Çocuk ekle
                      </button>
                    </div>
                    {(Array.isArray(quoteDraft.branch_data?.children)
                      ? quoteDraft.branch_data.children
                      : []
                    ).length === 0 ? (
                      <p className="rounded-lg border border-dashed border-blue-200 bg-white p-3 text-sm text-slate-500">
                        Henüz çocuk eklenmedi.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {(Array.isArray(quoteDraft.branch_data?.children)
                          ? quoteDraft.branch_data.children
                          : []
                        ).map((child: any, index: number) => {
                          const ageLabel = (() => {
                            if (!child.birth_date)
                              return 'Doğum tarihi girilmedi';
                            const dob = new Date(
                              `${child.birth_date}T00:00:00`
                            );
                            if (Number.isNaN(dob.getTime()))
                              return 'Geçersiz doğum tarihi';
                            const now = new Date();
                            let age = now.getFullYear() - dob.getFullYear();
                            const monthDiff = now.getMonth() - dob.getMonth();
                            if (
                              monthDiff < 0 ||
                              (monthDiff === 0 && now.getDate() < dob.getDate())
                            )
                              age--;
                            if (age < 0) return 'Doğum tarihi gelecekte olamaz';
                            return age <= 6
                              ? `${age} yaş`
                              : `${age} yaş – 0–6 yaş aralığı dışında`;
                          })();
                          const updateChild = (key: string, value: string) => {
                            const children = [
                              ...(quoteDraft.branch_data?.children || []),
                            ];
                            children[index] = {
                              ...children[index],
                              [key]: value,
                            };
                            updateQuoteBranchData('children', children);
                          };
                          return (
                            <div
                              key={`health-child-${index}`}
                              className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 md:grid-cols-4"
                            >
                              <Field label={`Çocuk ${index + 1} – Adı soyadı`}>
                                <input
                                  className={input}
                                  value={child.full_name || ''}
                                  onChange={(e) =>
                                    updateChild('full_name', e.target.value)
                                  }
                                  placeholder="Adı soyadı"
                                />
                              </Field>
                              <Field label="T.C. kimlik numarası">
                                <input
                                  className={input}
                                  inputMode="numeric"
                                  maxLength={11}
                                  value={child.tc_number || ''}
                                  onChange={(e) =>
                                    updateChild(
                                      'tc_number',
                                      e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 11)
                                    )
                                  }
                                  placeholder="11 haneli T.C. kimlik no"
                                />
                              </Field>
                              <Field label="Doğum tarihi">
                                <input
                                  type="date"
                                  className={input}
                                  value={child.birth_date || ''}
                                  onChange={(e) =>
                                    updateChild('birth_date', e.target.value)
                                  }
                                />
                                <span className="mt-1 block text-xs text-slate-500">
                                  {ageLabel}
                                </span>
                              </Field>
                              <div className="flex items-end">
                                <button
                                  type="button"
                                  className={`${btn} w-full bg-red-50 text-red-700`}
                                  onClick={() =>
                                    updateQuoteBranchData(
                                      'children',
                                      quoteDraft.branch_data.children.filter(
                                        (_: any, i: number) => i !== index
                                      )
                                    )
                                  }
                                >
                                  Çocuğu kaldır
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <p className="mt-3 text-xs text-slate-500">
                      Not: Çocuğun yaşı doğum tarihinden otomatik hesaplanır.
                      0–6 yaş aralığı dışındaki kayıtlar ayrıca işaretlenir;
                      kabul koşulları sigorta şirketine göre değişebilir.
                    </p>
                  </div>
                )}

                {[
                  'İMM',
                  'Yol Yardım / Asistans',
                  'Motorlu Araç Hukuksal Koruma',
                  'Hukuksal Koruma',
                ].includes(quoteDraft.branch) && (
                  <div className="grid gap-3 md:grid-cols-3">
                    {quoteDraft.branch === 'İMM' && (
                      <>
                        <Field label="İMM teminat limiti (₺)">
                          <input
                            className={input}
                            inputMode="decimal"
                            value={quoteDraft.branch_data?.imm_limit || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'imm_limit',
                                formatThousandsInput(e.target.value)
                              )
                            }
                            placeholder="Örn. 5.000.000"
                          />
                        </Field>
                        <Field label="Kapsam türü">
                          <select
                            className={input}
                            value={quoteDraft.branch_data?.imm_scope || ''}
                            onChange={(e) =>
                              updateQuoteBranchData('imm_scope', e.target.value)
                            }
                          >
                            <option value="">Seçiniz</option>
                            <option value="Maddi + bedeni">
                              Maddi + bedeni
                            </option>
                            <option>Bedeni</option>
                            <option>Genişletilmiş İMM</option>
                          </select>
                        </Field>
                        <Field label="Araç plakası">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.plate ||
                              quoteDraft.plate ||
                              ''
                            }
                            onChange={(e) => {
                              updateQuoteBranchData(
                                'plate',
                                e.target.value.toLocaleUpperCase('tr-TR')
                              );
                              updateQuoteDraft(
                                'plate',
                                e.target.value.toLocaleUpperCase('tr-TR')
                              );
                            }}
                          />
                        </Field>
                        <div className="md:col-span-3 mt-2 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                          <h4 className="mb-1 font-bold text-slate-900">
                            Yol yardım ve asistans hizmetleri
                          </h4>
                          <p className="mb-3 text-xs text-slate-500">
                            Teklifte sunulan hizmetleri seçin. Seçimler teklif
                            detayında ve PDF alan seçimlerinde kullanılabilir.
                          </p>
                          <div className="grid gap-3 md:grid-cols-3">
                            {(
                              [
                                ['imm_towing', 'Oto kurtarma / çekici'],
                                ['imm_tire_change', 'Lastik değişimi'],
                                [
                                  'imm_locksmith',
                                  'Oto kilit / çilingir hizmeti',
                                ],
                                [
                                  'imm_wrong_fuel',
                                  'Yanlış akaryakıt dolumu sonrası kurtarma',
                                ],
                                ['imm_winch_rescue', 'Vinçle kurtarma'],
                              ] as const
                            ).map(([key, label]) => (
                              <Field key={key} label={label}>
                                <select
                                  className={input}
                                  value={quoteDraft.branch_data?.[key] || ''}
                                  onChange={(e) =>
                                    updateQuoteBranchData(key, e.target.value)
                                  }
                                >
                                  <option value="">Belirtilmedi</option>
                                  <option value="Dahil">Dahil</option>
                                  <option value="Hariç">Hariç</option>
                                </select>
                              </Field>
                            ))}
                          </div>
                          <div className="mt-3">
                            <Field label="Yol yardım hizmet limitleri / kullanım koşulları">
                              <textarea
                                rows={2}
                                className={input}
                                value={
                                  quoteDraft.branch_data
                                    ?.imm_assistance_conditions || ''
                                }
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'imm_assistance_conditions',
                                    e.target.value
                                  )
                                }
                                placeholder="Örn. çekici limiti, km sınırı, yıllık kullanım adedi, olay başı limit..."
                              />
                            </Field>
                          </div>
                        </div>
                      </>
                    )}
                    {quoteDraft.branch === 'Yol Yardım / Asistans' && (
                      <>
                        <Field label="Araç plakası">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.plate || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'plate',
                                e.target.value.toLocaleUpperCase('tr-TR')
                              )
                            }
                          />
                        </Field>
                        <Field label="Araç marka / model">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.vehicle || ''}
                            onChange={(e) =>
                              updateQuoteBranchData('vehicle', e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Model yılı">
                          <input
                            type="number"
                            className={input}
                            value={quoteDraft.branch_data?.model_year || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'model_year',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Araç kullanım türü">
                          <select
                            className={input}
                            value={quoteDraft.branch_data?.vehicle_usage || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'vehicle_usage',
                                e.target.value
                              )
                            }
                          >
                            <option value="">Seçiniz</option>
                            <option>Hususi</option>
                            <option>Ticari</option>
                            <option>Motosiklet</option>
                          </select>
                        </Field>
                        <Field label="Asistans kapsamı">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.assistance_scope || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'assistance_scope',
                                e.target.value
                              )
                            }
                            placeholder="Çekici, yol yardım, ikame vb."
                          />
                        </Field>
                        <Field label="Hizmet / çekici limiti">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.assistance_limit || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'assistance_limit',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <div className="md:col-span-3 mt-2 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                          <h4 className="mb-1 font-bold text-slate-900">
                            Yol yardım / asistans teminatları
                          </h4>
                          <p className="mb-3 text-xs text-slate-500">
                            Her hizmet için dahil / hariç durumunu seçin; limit
                            ve kullanım koşullarını ayrıca belirtin.
                          </p>
                          <div className="grid gap-3 md:grid-cols-3">
                            {(
                              [
                                ['assistance_tire_change', 'Lastik değişimi'],
                                [
                                  'assistance_breakdown_towing',
                                  'Arıza durumunda oto kurtarma',
                                ],
                                [
                                  'assistance_accident_towing',
                                  'Kaza durumunda oto kurtarma',
                                ],
                                ['assistance_winch_rescue', 'Vinçle kurtarma'],
                                [
                                  'assistance_wrong_fuel_towing',
                                  'Yanlış akaryakıt dolumunda çekici hizmeti',
                                ],
                              ] as const
                            ).map(([key, label]) => (
                              <Field key={key} label={label}>
                                <select
                                  className={input}
                                  value={quoteDraft.branch_data?.[key] || ''}
                                  onChange={(e) =>
                                    updateQuoteBranchData(key, e.target.value)
                                  }
                                >
                                  <option value="">Belirtilmedi</option>
                                  <option value="Dahil">Dahil</option>
                                  <option value="Hariç">Hariç</option>
                                </select>
                              </Field>
                            ))}
                          </div>
                          <div className="mt-3">
                            <Field label="Teminat limitleri / kullanım koşulları">
                              <textarea
                                rows={2}
                                className={input}
                                value={
                                  quoteDraft.branch_data?.assistance_terms || ''
                                }
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'assistance_terms',
                                    e.target.value
                                  )
                                }
                                placeholder="Örn. çekici km limiti, olay başı limit, yıllık kullanım adedi, vinç hizmeti şartları..."
                              />
                            </Field>
                          </div>
                        </div>
                      </>
                    )}
                    {(quoteDraft.branch === 'Motorlu Araç Hukuksal Koruma' ||
                      quoteDraft.branch === 'Hukuksal Koruma') && (
                      <>
                        {quoteDraft.branch ===
                          'Motorlu Araç Hukuksal Koruma' && (
                          <>
                            <Field label="Araç plakası">
                              <input
                                className={input}
                                value={quoteDraft.branch_data?.plate || ''}
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'plate',
                                    e.target.value.toLocaleUpperCase('tr-TR')
                                  )
                                }
                              />
                            </Field>
                            <Field label="Araç marka / model">
                              <input
                                className={input}
                                value={quoteDraft.branch_data?.vehicle || ''}
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'vehicle',
                                    e.target.value
                                  )
                                }
                              />
                            </Field>
                            <Field label="Model yılı">
                              <input
                                type="number"
                                className={input}
                                value={quoteDraft.branch_data?.model_year || ''}
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'model_year',
                                    e.target.value
                                  )
                                }
                              />
                            </Field>
                          </>
                        )}
                        <Field label="Hukuksal koruma limiti (₺)">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.legal_limit || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'legal_limit',
                                formatThousandsInput(e.target.value)
                              )
                            }
                          />
                        </Field>
                        <Field label="Hukuki koruma kapsamı">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.legal_scope || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'legal_scope',
                                e.target.value
                              )
                            }
                            placeholder="Uyuşmazlık / gider kapsamı"
                          />
                        </Field>
                        <Field label="Yetki alanı">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.jurisdiction || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'jurisdiction',
                                e.target.value
                              )
                            }
                            placeholder="Türkiye / yurt dışı"
                          />
                        </Field>
                      </>
                    )}
                  </div>
                )}
                {quoteDraft.branch === 'Mesleki Sorumluluk' && (
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="Sigortalı meslek / uzmanlık">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.insured_profession || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'insured_profession',
                            e.target.value
                          )
                        }
                        placeholder="Örn. hekim, mühendis, mali müşavir"
                      />
                    </Field>
                    <Field label="Faaliyet konusu / hizmet">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.business_activity || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'business_activity',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Teminat limiti (₺)">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.coverage_limit || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'coverage_limit',
                            formatThousandsInput(e.target.value)
                          )
                        }
                      />
                    </Field>
                    <Field label="Yıllık ciro / gelir (₺)">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.annual_turnover || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'annual_turnover',
                            formatThousandsInput(e.target.value)
                          )
                        }
                      />
                    </Field>
                    <Field label="Çalışan sayısı">
                      <input
                        type="number"
                        min="0"
                        className={input}
                        value={quoteDraft.branch_data?.employee_count || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'employee_count',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Retroaktif tarih (varsa)">
                      <input
                        type="date"
                        className={input}
                        value={quoteDraft.branch_data?.retroactive_date || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'retroactive_date',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Hasar / talep geçmişi">
                      <select
                        className={input}
                        value={quoteDraft.branch_data?.claims_history || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'claims_history',
                            e.target.value
                          )
                        }
                      >
                        <option value="">Seçiniz</option>
                        <option>Son 5 yılda hasar yok</option>
                        <option>Hasar / talep var</option>
                        <option>Beyan edilecek</option>
                      </select>
                    </Field>
                    <Field label="Yetki alanı">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.jurisdiction || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('jurisdiction', e.target.value)
                        }
                        placeholder="Türkiye / dünya geneli"
                      />
                    </Field>
                    <Field label="Önceki sigorta / kesintisiz süre">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.prior_insurance || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'prior_insurance',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <div className="md:col-span-3">
                      <Field label="Faaliyet ve risk açıklaması">
                        <textarea
                          rows={3}
                          className={input}
                          value={quoteDraft.branch_data?.description || ''}
                          onChange={(e) =>
                            updateQuoteBranchData('description', e.target.value)
                          }
                          placeholder="Mesleki faaliyet, hizmet verilen müşteri grubu, özel riskler..."
                        />
                      </Field>
                    </div>
                  </div>
                )}
                {quoteDraft.branch === 'TARSİM' && (
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="İl / İlçe">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.province_district || ''}
                        onChange={(e) =>
                          updateQuoteBranchData(
                            'province_district',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field label="Köy / Mahalle">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.village || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('village', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Ada / Parsel">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.parcel || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('parcel', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Hayvan / ürün sayısı">
                      <input
                        type="number"
                        className={input}
                        value={quoteDraft.branch_data?.quantity || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('quantity', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Ürün / hayvan türü">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.product_type || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('product_type', e.target.value)
                        }
                      />
                    </Field>
                  </div>
                )}
                {[
                  'TSS',
                  'ÖSS',
                  'Hayat',
                  'Ferdi Kaza',
                  'Seyahat Sağlık',
                ].includes(quoteDraft.branch) && (
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="Sigortalı sayısı">
                      <input
                        type="number"
                        className={input}
                        value={quoteDraft.branch_data?.insured_count || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('insured_count', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Plan / ürün">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.plan || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('plan', e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Network / özel bilgi">
                      <input
                        className={input}
                        value={quoteDraft.branch_data?.network || ''}
                        onChange={(e) =>
                          updateQuoteBranchData('network', e.target.value)
                        }
                      />
                    </Field>
                    {['Hayat', 'Ferdi Kaza'].includes(quoteDraft.branch) && (
                      <>
                        <Field label="Sigortalı doğum tarihi">
                          <input
                            type="date"
                            className={input}
                            value={
                              quoteDraft.branch_data?.insured_birth_date || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'insured_birth_date',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Sigortalı yaşı">
                          <input
                            type="number"
                            min="0"
                            className={input}
                            value={quoteDraft.branch_data?.insured_age || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'insured_age',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Prim ödeme sıklığı">
                          <select
                            className={input}
                            value={
                              quoteDraft.branch_data?.premium_frequency || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'premium_frequency',
                                e.target.value
                              )
                            }
                          >
                            <option value="">Seçiniz</option>
                            <option>Aylık</option>
                            <option>3 aylık</option>
                            <option>6 aylık</option>
                            <option>Yıllık</option>
                            <option>Tek prim</option>
                          </select>
                        </Field>
                        <Field label="Aylık prim (₺)">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.monthly_premium || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'monthly_premium',
                                formatThousandsInput(e.target.value)
                              )
                            }
                          />
                        </Field>
                        <Field label="Yıllık prim (₺)">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.annual_premium || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'annual_premium',
                                formatThousandsInput(e.target.value)
                              )
                            }
                          />
                        </Field>
                        <Field label="Poliçe süresi">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.policy_term || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'policy_term',
                                e.target.value
                              )
                            }
                            placeholder="Örn. 10 yıl"
                          />
                        </Field>
                      </>
                    )}
                    {quoteDraft.branch === 'Hayat' && (
                      <>
                        <Field label="Vefat teminatı (₺)">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.death_benefit || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'death_benefit',
                                formatThousandsInput(e.target.value)
                              )
                            }
                          />
                        </Field>
                        <Field label="Maluliyet teminatı (₺)">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.disability_benefit || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'disability_benefit',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Mevcut rahatsızlık / sağlık beyanı">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.preexisting_conditions ||
                              ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'preexisting_conditions',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                      </>
                    )}
                    {quoteDraft.branch === 'Ferdi Kaza' && (
                      <>
                        <Field label="Kaza sonucu vefat teminatı (₺)">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.accident_death || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'accident_death',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Sürekli sakatlık teminatı (₺)">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.accident_disability || ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'accident_disability',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Günlük hastane teminatı (₺)">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.hospital_daily || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'hospital_daily',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                      </>
                    )}
                    {['TSS', 'ÖSS'].includes(quoteDraft.branch) && (
                      <>
                        <div className="md:col-span-3 mt-2 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                          <h4 className="mb-3 font-bold text-slate-900">
                            Ayakta / Yatarak Tedavi ve Doğum Teminatları
                          </h4>
                          <div className="grid gap-3 md:grid-cols-3">
                            <Field label="Ayakta tedavi hakkı (adet)">
                              <input
                                type="number"
                                min="0"
                                className={input}
                                value={
                                  quoteDraft.branch_data
                                    ?.outpatient_visit_count ?? ''
                                }
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'outpatient_visit_count',
                                    e.target.value
                                  )
                                }
                                placeholder="Örn. 10"
                              />
                            </Field>
                            <Field label="Yatarak tedavi hakkı (adet)">
                              <input
                                type="number"
                                min="0"
                                className={input}
                                value={
                                  quoteDraft.branch_data
                                    ?.inpatient_treatment_count ?? ''
                                }
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'inpatient_treatment_count',
                                    e.target.value
                                  )
                                }
                                placeholder="Limit / adet"
                              />
                            </Field>
                            <Field label="Doğum teminatı">
                              <select
                                className={input}
                                value={
                                  quoteDraft.branch_data?.maternity_coverage ||
                                  ''
                                }
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'maternity_coverage',
                                    e.target.value
                                  )
                                }
                              >
                                <option value="">Seçiniz</option>
                                <option value="Dahil">Dahil</option>
                                <option value="Hariç">Hariç</option>
                                <option value="Bekleme süreli">
                                  Bekleme süreli
                                </option>
                                <option value="Belirtilmedi">
                                  Belirtilmedi
                                </option>
                              </select>
                            </Field>
                          </div>
                        </div>
                        <div className="md:col-span-3 rounded-xl border border-slate-200 bg-white p-4">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h4 className="font-bold text-slate-900">
                                Aile Paketi ve Aile Bireyleri
                              </h4>
                              <p className="text-xs text-slate-500">
                                Aile paketi seçildiğinde her bireyin kimlik ve
                                tedavi haklarını ayrı kaydedin.
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <label className="text-sm font-medium">
                                Aile paketi
                              </label>
                              <select
                                className={`${input} min-w-36`}
                                value={
                                  quoteDraft.branch_data?.family_package ||
                                  'Hayır'
                                }
                                onChange={(e) =>
                                  updateQuoteBranchData(
                                    'family_package',
                                    e.target.value
                                  )
                                }
                              >
                                <option>Hayır</option>
                                <option>Evet</option>
                              </select>
                            </div>
                          </div>
                          {quoteDraft.branch_data?.family_package ===
                            'Evet' && (
                            <>
                              <div className="mb-3 flex justify-end">
                                <button
                                  type="button"
                                  className={`${btn} bg-blue-700 text-white`}
                                  onClick={() =>
                                    updateQuoteBranchData(
                                      'health_family_members',
                                      [
                                        ...(Array.isArray(
                                          quoteDraft.branch_data
                                            ?.health_family_members
                                        )
                                          ? quoteDraft.branch_data
                                              .health_family_members
                                          : []),
                                        {
                                          first_name: '',
                                          last_name: '',
                                          tc_number: '',
                                          birth_date: '',
                                          relationship: '',
                                          outpatient_count: '',
                                          inpatient_count: '',
                                        },
                                      ]
                                    )
                                  }
                                >
                                  + Aile bireyi ekle
                                </button>
                              </div>
                              {(Array.isArray(
                                quoteDraft.branch_data?.health_family_members
                              )
                                ? quoteDraft.branch_data.health_family_members
                                : []
                              ).length === 0 ? (
                                <p className="rounded-lg border border-dashed p-3 text-sm text-slate-500">
                                  Henüz aile bireyi eklenmedi.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {quoteDraft.branch_data.health_family_members.map(
                                    (member: any, index: number) => {
                                      const updateMember = (
                                        key: string,
                                        value: string
                                      ) => {
                                        const members = [
                                          ...quoteDraft.branch_data
                                            .health_family_members,
                                        ];
                                        members[index] = {
                                          ...members[index],
                                          [key]: value,
                                        };
                                        updateQuoteBranchData(
                                          'health_family_members',
                                          members
                                        );
                                      };
                                      return (
                                        <div
                                          key={`health-family-${index}`}
                                          className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-4"
                                        >
                                          <Field label="Adı">
                                            <input
                                              className={input}
                                              value={member.first_name || ''}
                                              onChange={(e) =>
                                                updateMember(
                                                  'first_name',
                                                  e.target.value
                                                )
                                              }
                                            />
                                          </Field>
                                          <Field label="Soyadı">
                                            <input
                                              className={input}
                                              value={member.last_name || ''}
                                              onChange={(e) =>
                                                updateMember(
                                                  'last_name',
                                                  e.target.value
                                                )
                                              }
                                            />
                                          </Field>
                                          <Field label="T.C. kimlik numarası">
                                            <input
                                              className={input}
                                              inputMode="numeric"
                                              maxLength={11}
                                              value={member.tc_number || ''}
                                              onChange={(e) =>
                                                updateMember(
                                                  'tc_number',
                                                  e.target.value
                                                    .replace(/\D/g, '')
                                                    .slice(0, 11)
                                                )
                                              }
                                            />
                                          </Field>
                                          <Field label="Doğum tarihi">
                                            <input
                                              type="date"
                                              className={input}
                                              value={member.birth_date || ''}
                                              onChange={(e) =>
                                                updateMember(
                                                  'birth_date',
                                                  e.target.value
                                                )
                                              }
                                            />
                                          </Field>
                                          <Field label="Yakınlık durumu">
                                            <select
                                              className={input}
                                              value={member.relationship || ''}
                                              onChange={(e) =>
                                                updateMember(
                                                  'relationship',
                                                  e.target.value
                                                )
                                              }
                                            >
                                              <option value="">Seçiniz</option>
                                              <option>Kendisi</option>
                                              <option>Eşi</option>
                                              <option>Çocuğu</option>
                                              <option>Annesi</option>
                                              <option>Babası</option>
                                              <option>Diğer</option>
                                            </select>
                                          </Field>
                                          <Field label="Ayakta tedavi hakkı (adet)">
                                            <input
                                              type="number"
                                              min="0"
                                              className={input}
                                              value={
                                                member.outpatient_count ?? ''
                                              }
                                              onChange={(e) =>
                                                updateMember(
                                                  'outpatient_count',
                                                  e.target.value
                                                )
                                              }
                                            />
                                          </Field>
                                          <Field label="Yatarak tedavi hakkı (adet)">
                                            <input
                                              type="number"
                                              min="0"
                                              className={input}
                                              value={
                                                member.inpatient_count ?? ''
                                              }
                                              onChange={(e) =>
                                                updateMember(
                                                  'inpatient_count',
                                                  e.target.value
                                                )
                                              }
                                            />
                                          </Field>
                                          <div className="flex items-end">
                                            <button
                                              type="button"
                                              className={`${btn} w-full bg-red-50 text-red-700`}
                                              onClick={() =>
                                                updateQuoteBranchData(
                                                  'health_family_members',
                                                  quoteDraft.branch_data.health_family_members.filter(
                                                    (_: any, i: number) =>
                                                      i !== index
                                                  )
                                                )
                                              }
                                            >
                                              Aile bireyini kaldır
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    }
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        <Field label="Mevcut rahatsızlık / beyan">
                          <input
                            className={input}
                            value={
                              quoteDraft.branch_data?.preexisting_conditions ||
                              ''
                            }
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'preexisting_conditions',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                      </>
                    )}
                    {quoteDraft.branch === 'Seyahat Sağlık' && (
                      <>
                        <Field label="Seyahat ülkesi">
                          <input
                            className={input}
                            value={quoteDraft.branch_data?.country || ''}
                            onChange={(e) =>
                              updateQuoteBranchData('country', e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Başlangıç tarihi">
                          <input
                            type="date"
                            className={input}
                            value={quoteDraft.branch_data?.start_date || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'start_date',
                                e.target.value
                              )
                            }
                          />
                        </Field>
                        <Field label="Bitiş tarihi">
                          <input
                            type="date"
                            className={input}
                            value={quoteDraft.branch_data?.end_date || ''}
                            onChange={(e) =>
                              updateQuoteBranchData('end_date', e.target.value)
                            }
                          />
                        </Field>
                      </>
                    )}
                  </div>
                )}
                {quoteDraft.branch === 'Diğer' && (
                  <Field label="Risk / ihtiyaç açıklaması">
                    <textarea
                      rows={3}
                      className={input}
                      value={quoteDraft.branch_data?.description || ''}
                      onChange={(e) =>
                        updateQuoteBranchData('description', e.target.value)
                      }
                    />
                  </Field>
                )}

                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900">
                        Branşa özel teminatlar
                      </h4>
                      <p className="text-xs text-slate-500">
                        Bu alan çapraz satış değildir; seçtiğiniz sigorta
                        branşının kendi teminatlarını kaydeder.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`${btn} bg-blue-700 text-white`}
                      onClick={() =>
                        updateQuoteBranchData('manual_coverages', [
                          ...(quoteDraft.branch_data?.manual_coverages || []),
                          {
                            id: `cov_${Date.now()}`,
                            name: '',
                            limit: '',
                            note: '',
                          },
                        ])
                      }
                    >
                      + Elle teminat ekle
                    </button>
                  </div>
                  {(quoteDraft.branch_data?.manual_coverages || []).length ===
                    0 && (
                    <p className="text-sm text-slate-500">
                      Henüz teminat eklenmedi.
                    </p>
                  )}
                  <div className="space-y-2">
                    {(quoteDraft.branch_data?.manual_coverages || []).map(
                      (cov: any, index: number) => (
                        <div
                          key={cov.id || index}
                          className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 md:grid-cols-[1fr_1fr_1.5fr_auto]"
                        >
                          <input
                            className={input}
                            placeholder="Teminat adı"
                            value={cov.name || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'manual_coverages',
                                quoteDraft.branch_data.manual_coverages.map(
                                  (x: any, i: number) =>
                                    i === index
                                      ? { ...x, name: e.target.value }
                                      : x
                                )
                              )
                            }
                          />
                          <input
                            className={input}
                            placeholder="Limit / bedel"
                            value={cov.limit || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'manual_coverages',
                                quoteDraft.branch_data.manual_coverages.map(
                                  (x: any, i: number) =>
                                    i === index
                                      ? { ...x, limit: e.target.value }
                                      : x
                                )
                              )
                            }
                          />
                          <input
                            className={input}
                            placeholder="Açıklama (isteğe bağlı)"
                            value={cov.note || ''}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'manual_coverages',
                                quoteDraft.branch_data.manual_coverages.map(
                                  (x: any, i: number) =>
                                    i === index
                                      ? { ...x, note: e.target.value }
                                      : x
                                )
                              )
                            }
                          />
                          <button
                            type="button"
                            className="text-sm font-semibold text-red-600"
                            onClick={() =>
                              updateQuoteBranchData(
                                'manual_coverages',
                                quoteDraft.branch_data.manual_coverages.filter(
                                  (_: any, i: number) => i !== index
                                )
                              )
                            }
                          >
                            Sil
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <label className="flex items-start gap-2 text-sm font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={Boolean(
                        quoteDraft.branch_data?.hide_company_names
                      )}
                      onChange={(e) =>
                        updateQuoteBranchData(
                          'hide_company_names',
                          e.target.checked ? 'true' : ''
                        )
                      }
                    />
                    PDF teklifinde sigorta şirketi isimlerini gizle
                  </label>
                  <p className="ml-6 text-xs text-slate-600">
                    Açıkken PDF'de şirket adları yerine Seçenek 1, Seçenek 2
                    şeklinde görünür. CRM ekranında şirket adları korunur.
                  </p>
                </div>
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="mb-2 font-bold text-slate-900">
                    PDF'de gösterilecek bilgiler
                  </h4>
                  <p className="mb-3 text-xs text-slate-500">
                    Yalnızca işaretlediğiniz ve doldurduğunuz bilgiler müşteri
                    PDF'ine eklenir.
                  </p>
                  <div className="grid gap-2 md:grid-cols-3">
                    {Object.entries({
                      renewal_date: 'Sigorta yenileme tarihi',
                      tax_number: 'T.C. kimlik / Vergi no',
                      profession: 'Meslek',
                      renewal_policy_number: 'Yenilenecek poliçe no',
                      previous_company: 'Önceki poliçe şirketi',
                      vehicle: 'Araç markası / modeli',
                      model_year: 'Model yılı',
                      vehicle_usage: 'Kullanım şekli',
                      chassis_number: 'Şasi numarası',
                      engine_number: 'Motor numarası',
                      registration_serial: 'Ruhsat seri / belge no',
                      insured_name: 'Araç sahibi / sigortalı',
                      vehicle_value: 'Araç değeri',
                      imm_limit: 'İMM limiti',
                      replacement_vehicle: 'İkame araç',
                      service_preference: 'Servis tercihi',
                      parts_preference: 'Yedek parça',
                      deductible: 'Muafiyet',
                      address_code: 'UAVT / adres kodu',
                      property_address: 'Açık adres',
                      building_type: 'Yapı türü',
                      building_age: 'Bina yaşı',
                      floor_count: 'Bina kat sayısı',
                      construction_year: 'İnşaat yılı',
                      floor_number: 'Bulunduğu kat',
                      gross_area: 'Brüt alan (m²)',
                      net_area: 'Net alan (m²)',
                      building_value: 'Bina bedeli',
                      contents_value: 'Eşya bedeli',
                      usage_type: 'Kullanım şekli',
                      property_owner_first_name: 'Mal sahibi adı',
                      property_owner_last_name: 'Mal sahibi soyadı',
                      property_owner_tc: 'Mal sahibi T.C. kimlik numarası',
                      property_owner_phone: 'Mal sahibi iletişim telefonu',
                      property_owner_birth_date: 'Mal sahibi doğum tarihi',
                      province_district: 'İl / İlçe',
                      village: 'Köy / Mahalle',
                      parcel: 'Ada / Parsel',
                      quantity: 'Hayvan / ürün sayısı',
                      product_type: 'Ürün / hayvan türü',
                      insured_count: 'Sigortalı sayısı',
                      plan: 'Plan / ürün',
                      network: 'Network / özel bilgi',
                      country: 'Seyahat ülkesi',
                      start_date: 'Başlangıç tarihi',
                      end_date: 'Bitiş tarihi',
                      description: 'Risk / ihtiyaç açıklaması',
                      imm_scope: 'İMM kapsam türü',
                      plate: 'Araç plakası',
                      coverage_limit: 'Teminat limiti',
                      insured_profession: 'Sigortalı meslek / uzmanlık',
                      business_activity: 'Faaliyet konusu / hizmet',
                      annual_turnover: 'Yıllık ciro / gelir (₺)',
                      employee_count: 'Çalışan sayısı',
                      retroactive_date: 'Retroaktif tarih',
                      claims_history: 'Hasar / talep geçmişi',
                      jurisdiction: 'Yetki alanı',
                      assistance_scope: 'Asistans kapsamı',
                      assistance_limit: 'Asistans hizmet limiti',
                      imm_towing: 'Oto kurtarma / çekici',
                      imm_tire_change: 'Lastik değişimi',
                      imm_locksmith: 'Oto kilit / çilingir hizmeti',
                      imm_wrong_fuel:
                        'Yanlış akaryakıt dolumu sonrası kurtarma',
                      imm_winch_rescue: 'Vinçle kurtarma',
                      imm_assistance_conditions:
                        'Yol yardım hizmet limitleri / kullanım koşulları',
                      legal_limit: 'Hukuksal koruma limiti',
                      legal_scope: 'Hukuki koruma kapsamı',
                      insured_birth_date: 'Sigortalı doğum tarihi',
                      insured_age: 'Sigortalı yaşı',
                      premium_frequency: 'Prim ödeme sıklığı',
                      monthly_premium: 'Aylık prim (₺)',
                      annual_premium: 'Yıllık prim (₺)',
                      policy_term: 'Poliçe süresi',
                      death_benefit: 'Vefat teminatı (₺)',
                      disability_benefit: 'Maluliyet teminatı (₺)',
                      accident_death: 'Kaza sonucu vefat teminatı (₺)',
                      accident_disability: 'Sürekli sakatlık teminatı (₺)',
                      hospital_daily: 'Günlük hastane teminatı (₺)',
                      outpatient_visit_count: 'Ayakta tedavi hakkı (adet)',
                      inpatient_treatment_count: 'Yatarak tedavi hakkı (adet)',
                      maternity_coverage: 'Doğum teminatı',
                      family_package: 'Aile paketi',
                      preexisting_conditions: 'Mevcut rahatsızlık / beyan',
                      family_members: 'Aile bireyleri / yakınlık',
                    }).map(([key, label]) => {
                      const value = quoteDraft.branch_data?.[key];
                      if (value == null || String(value).trim() === '')
                        return null;
                      const selectedFields =
                        quoteDraft.branch_data?.pdf_visible_fields || [];
                      return (
                        <label
                          key={key}
                          className="flex items-center gap-2 rounded-md border border-slate-200 p-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={selectedFields.includes(key)}
                            onChange={(e) =>
                              updateQuoteBranchData(
                                'pdf_visible_fields',
                                e.target.checked
                                  ? [...selectedFields, key]
                                  : selectedFields.filter(
                                      (v: string) => v !== key
                                    )
                              )
                            }
                          />
                          {label}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-lg bg-blue-700 px-2 py-1 text-xs font-bold text-white">
                    03
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Sigorta şirketi teklifleri
                    </h3>
                    <p className="text-xs text-slate-500">
                      Hazır şirket listesinden seçin; listede olmayan şirketi
                      kendiniz ekleyebilirsiniz. Yetki durumu ayrıca kontrol
                      edilir.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addQuoteCompany}
                    className={`${btn} ml-auto bg-blue-50 text-blue-800`}
                  >
                    + Şirket ekle
                  </button>
                </div>
                <div className="space-y-3">
                  {(quoteDraft.company_offers || []).map(
                    (co: any, i: number) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <b className="text-sm text-slate-800">
                            Şirket teklifi {i + 1}
                          </b>
                          {(quoteDraft.company_offers || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeQuoteCompany(i)}
                              className="text-xs font-semibold text-red-600"
                            >
                              Kaldır
                            </button>
                          )}
                        </div>
                        <div className="grid gap-3 md:grid-cols-3">
                          <Field label="Sigorta şirketi">
                            <select
                              className={input}
                              value={
                                INSURANCE_COMPANIES.includes(co.company)
                                  ? co.company
                                  : co.company === '__custom__'
                                  ? '__custom__'
                                  : ''
                              }
                              onChange={(e) =>
                                updateQuoteCompany(i, 'company', e.target.value)
                              }
                            >
                              <option value="">Şirket seçin</option>
                              {INSURANCE_COMPANIES.map((name) => (
                                <option key={name} value={name}>
                                  {name}
                                </option>
                              ))}
                              <option value="__custom__">
                                Listede yok – elle ekle
                              </option>
                            </select>
                          </Field>
                          {co.company === '__custom__' && (
                            <Field label="Şirket adını yazın">
                              <input
                                required
                                className={input}
                                value={co.custom_company || ''}
                                onChange={(e) =>
                                  updateQuoteCompany(
                                    i,
                                    'custom_company',
                                    e.target.value
                                  )
                                }
                                placeholder="Sigorta şirketi adı"
                              />
                            </Field>
                          )}
                          <Field label="Prim (₺)">
                            <input
                              required
                              type="text"
                              inputMode="decimal"
                              className={input}
                              value={formatThousandsInput(
                                String(co.amount ?? '')
                              )}
                              onChange={(e) =>
                                updateQuoteCompany(
                                  i,
                                  'amount',
                                  formatThousandsInput(e.target.value)
                                )
                              }
                              placeholder="10.200"
                            />
                          </Field>
                          <Field label="Şirket teklif numarası – sadece acente ekranında">
                            <input
                              className={input}
                              value={co.offer_number || ''}
                              onChange={(e) =>
                                updateQuoteCompany(
                                  i,
                                  'offer_number',
                                  e.target.value
                                )
                              }
                              placeholder="Şirketin verdiği teklif numarası"
                            />
                          </Field>
                          <Field label="Yetki durumu">
                            <select
                              className={input}
                              value={co.authorization}
                              onChange={(e) =>
                                updateQuoteCompany(
                                  i,
                                  'authorization',
                                  e.target.value
                                )
                              }
                            >
                              <option value="approved">
                                Yetkili / kullanılabilir
                              </option>
                              <option value="pending">Kontrol bekliyor</option>
                              <option value="unauthorized">Yetki yok</option>
                            </select>
                          </Field>
                          <Field label="Ödeme şekli">
                            <select
                              className={input}
                              value={co.payment_plan}
                              onChange={(e) =>
                                updateQuoteCompany(
                                  i,
                                  'payment_plan',
                                  e.target.value
                                )
                              }
                            >
                              <option value="cash">Peşin</option>
                              <option value="installment">Taksitli</option>
                            </select>
                          </Field>
                          {co.payment_plan === 'installment' && (
                            <Field label="Taksit sayısı">
                              <input
                                type="number"
                                min="2"
                                max="24"
                                className={input}
                                value={co.installment_count}
                                onChange={(e) =>
                                  updateQuoteCompany(
                                    i,
                                    'installment_count',
                                    e.target.value
                                  )
                                }
                              />
                            </Field>
                          )}
                          <div className="md:col-span-3">
                            <Field
                              label={
                                quoteDraft.branch === 'Kasko'
                                  ? 'İMM, ikame araç, servis, parça ve muafiyet detayları'
                                  : quoteDraft.branch === 'Trafik'
                                  ? 'Ödeme koşulları ve varsa ek hizmet bilgileri'
                                  : 'Teminatlar / özel şartlar'
                              }
                            >
                              <textarea
                                rows={2}
                                className={input}
                                value={co.coverage_note}
                                onChange={(e) =>
                                  updateQuoteCompany(
                                    i,
                                    'coverage_note',
                                    e.target.value
                                  )
                                }
                                placeholder="Bu şirkete ait teminat, limit ve özel şartları yazın..."
                              />
                            </Field>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Müşteriye özel açıklama">
                  <textarea
                    rows={3}
                    className={input}
                    value={quoteDraft.customer_note || ''}
                    onChange={(e) =>
                      updateQuoteDraft('customer_note', e.target.value)
                    }
                    placeholder="Teklifinizi açıklayan kısa not..."
                  />
                </Field>
                <Field label="Acente içi notlar – müşteriye gösterilmez">
                  <textarea
                    rows={3}
                    className={input}
                    value={quoteDraft.internal_notes || ''}
                    onChange={(e) =>
                      updateQuoteDraft('internal_notes', e.target.value)
                    }
                    placeholder="Komisyon, şirket değerlendirmesi ve takip notları..."
                  />
                </Field>
              </div>

              <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
                <div className="mb-1 flex items-center gap-2">
                  <span className="rounded-lg bg-amber-500 px-2 py-1 text-xs font-bold text-white">
                    04
                  </span>
                  <h3 className="font-bold text-amber-950">
                    Müşteriniz için ek güvence fırsatları
                  </h3>
                </div>
                <p className="mb-3 text-xs text-amber-800">
                  Sadece gerçekten ihtiyaç duyduğu seçenekleri işaretleyin.
                  PDF'de bu alanlar birer fayda önerisi olarak sunulur.
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  {(quoteDraft.branch === 'Trafik'
                    ? [
                        ['traffic_assistance', 'Trafik asistans'],
                        ['imm', 'İMM ek teminatı'],
                        [
                          'ray_traffic_supplementary',
                          'Trafiğim Tamam Sigortası',
                        ],
                        ['casco', 'Kasko teklifi'],
                        ['driver_accident', 'Sürücü / yolcu ferdi kaza'],
                        ['motor_legal', 'Motorlu araç hukuksal koruma'],
                        ['personal_accident', 'Ferdi kaza'],
                        ['legal_protection', 'Hukuksal koruma'],
                      ]
                    : quoteDraft.branch === 'Kasko'
                    ? [
                        ['traffic_assistance', 'Yol yardım / asistans'],
                        ['imm', 'İMM limitinin artırılması'],
                        ['glass_no_claim_protection', 'Cam hasarsızlık koruma'],
                        ['mini_repair', 'Mini onarım'],
                        ['replacement', 'İkame araç teminatı'],
                        ['driver_accident', 'Sürücü / yolcu ferdi kaza'],
                        ['motor_legal', 'Motorlu araç hukuksal koruma'],
                        ['personal_accident', 'Ferdi kaza'],
                        ['legal_protection', 'Hukuksal koruma'],
                      ]
                    : quoteDraft.branch === 'Konut' ||
                      quoteDraft.branch === 'DASK'
                    ? [
                        ['home_contents', 'Konut eşya teminatı'],
                        ['personal_accident', 'Aile / ferdi kaza'],
                        ['electronic', 'Elektronik cihaz'],
                        ['legal_protection', 'Hukuksal koruma'],
                      ]
                    : [
                        ['personal_accident', 'Ferdi kaza'],
                        ['home_contents', 'Hayat / aile güvencesi'],
                        ['electronic', 'Elektronik cihaz'],
                      ]
                  ).map(([id, label]: string[]) => {
                    const selected = (quoteDraft.cross_sell || []).some(
                      (v: any) =>
                        typeof v === 'string' ? v === id : v.id === id
                    );
                    const info = QUOTE_CROSS_SELL[id];
                    return (
                      <label
                        key={id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                          selected
                            ? 'border-amber-400 bg-amber-100/70'
                            : 'border-amber-100 bg-white hover:border-amber-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-amber-600"
                          checked={selected}
                          onChange={(e) =>
                            updateQuoteDraft(
                              'cross_sell',
                              e.target.checked
                                ? [
                                    ...(quoteDraft.cross_sell || []).filter(
                                      (v: any) =>
                                        typeof v === 'string'
                                          ? v !== id
                                          : v.id !== id
                                    ),
                                    { id, title: label },
                                  ]
                                : (quoteDraft.cross_sell || []).filter(
                                    (v: any) =>
                                      typeof v === 'string'
                                        ? v !== id
                                        : v.id !== id
                                  )
                            )
                          }
                        />
                        <span>
                          <b className="block text-sm text-slate-900">
                            {label}
                          </b>
                          <span className="mt-1 block text-xs text-slate-600">
                            {info.benefit}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                  {(quoteDraft.cross_sell || [])
                    .filter(
                      (v: any) =>
                        v && typeof v === 'object' && v.kind === 'custom'
                    )
                    .map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-lg border border-blue-300 bg-blue-50 p-3"
                      >
                        <span className="mt-0.5 rounded-md bg-blue-800 px-2 py-1 text-xs font-bold text-white">
                          ÖZEL
                        </span>
                        <div className="min-w-0 flex-1">
                          <b className="block break-words text-sm text-blue-950">
                            {item.title || 'Yeni özel teminat / ürün'}
                          </b>
                          <p className="mt-1 break-words text-xs text-slate-600">
                            {item.description || 'Açıklama henüz girilmedi.'}
                          </p>
                          {(item.sale_price || item.list_price) && (
                            <p className="mt-1 text-xs font-semibold text-blue-800">
                              {item.sale_price
                                ? `Müşteriye özel: ${money(
                                    Number(item.sale_price)
                                  )}`
                                : `Liste fiyatı: ${money(
                                    Number(item.list_price)
                                  )}`}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-blue-700">
                            Detaylarını aşağıdaki düzenleme alanından
                            değiştirebilirsiniz.
                          </p>
                        </div>
                        <button
                          type="button"
                          className="shrink-0 text-xs font-semibold text-red-600"
                          onClick={() =>
                            updateQuoteDraft(
                              'cross_sell',
                              (quoteDraft.cross_sell || []).filter(
                                (entry: any) => entry.id !== item.id
                              )
                            )
                          }
                        >
                          Sil
                        </button>
                      </div>
                    ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-blue-300 bg-blue-50/60 p-3">
                  <div>
                    <b className="text-sm text-blue-950">
                      Listede olmayan bir teminat mı var?
                    </b>
                    <p className="text-xs text-slate-600">
                      Kendi ürününüzü veya özel teminatınızı elle
                      ekleyebilirsiniz.
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`${btn} bg-blue-800 text-white`}
                    onClick={() =>
                      updateQuoteDraft('cross_sell', [
                        ...(quoteDraft.cross_sell || []),
                        {
                          id: `custom_${Date.now()}`,
                          kind: 'custom',
                          title: 'Yeni özel teminat / ürün',
                          description: '',
                          coverages: [],
                          list_price: '',
                          sale_price: '',
                        },
                      ])
                    }
                  >
                    + Elle ürün / teminat ekle
                  </button>
                </div>
                {(quoteDraft.cross_sell || []).map((raw: any) => {
                  const id = typeof raw === 'string' ? raw : raw.id;
                  const item =
                    typeof raw === 'string'
                      ? {
                          id,
                          title: QUOTE_CROSS_SELL[id]?.eyebrow || id,
                          coverages: [],
                        }
                      : raw;
                  const info =
                    QUOTE_CROSS_SELL[id] ||
                    (item.kind === 'custom'
                      ? QUOTE_CROSS_SELL.custom
                      : {
                          title: item.title || 'Ek güvence',
                          eyebrow: 'EK GÜVENCE',
                          body: 'Ürün kapsamını ve müşteriye sağlayacağı faydayı açıklayın.',
                          benefit: '',
                          note: '',
                        });
                  const updateItem = (patch: any) =>
                    updateQuoteDraft(
                      'cross_sell',
                      (quoteDraft.cross_sell || []).map((entry: any) =>
                        (typeof entry === 'string' ? entry : entry.id) === id
                          ? {
                              ...(typeof entry === 'string'
                                ? { id, title: info.eyebrow }
                                : entry),
                              ...patch,
                            }
                          : entry
                      )
                    );
                  const coverageText = (item.coverages || [])
                    .map(
                      (c: any) => `${c.name}${c.limit ? ` — ${c.limit}` : ''}`
                    )
                    .join('\n');
                  return (
                    <div
                      key={id}
                      className="mt-4 rounded-xl border border-blue-200 bg-white p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-blue-950">
                          {item.kind === 'custom'
                            ? 'ÖZEL EK ÜRÜN / TEMİNAT'
                            : info.eyebrow || info.title}{' '}
                          – ürün detayları
                        </h4>
                        {item.kind === 'custom' && (
                          <button
                            type="button"
                            className="text-xs font-semibold text-red-600"
                            onClick={() =>
                              updateQuoteDraft(
                                'cross_sell',
                                (quoteDraft.cross_sell || []).filter(
                                  (entry: any) => entry.id !== id
                                )
                              )
                            }
                          >
                            Kaldır
                          </button>
                        )}
                      </div>
                      {item.kind === 'custom' && (
                        <Field label="Ürün / teminat adı">
                          <input
                            className={input}
                            value={item.title || ''}
                            onChange={(e) =>
                              updateItem({ title: e.target.value })
                            }
                            placeholder="Örn. Özel cam teminatı"
                          />
                        </Field>
                      )}
                      <p className="mb-3 text-xs text-slate-500">
                        Hazır teminat ve hizmetleri işaretleyin; gerekiyorsa
                        adet veya limit bilgisini yanına yazın. Fiyatı ayrıca
                        belirleyebilirsiniz.
                      </p>
                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="md:col-span-2">
                          <Field label="Müşteriye gösterilecek açıklama">
                            <textarea
                              rows={2}
                              className={input}
                              value={item.description ?? info.body}
                              onChange={(e) =>
                                updateItem({ description: e.target.value })
                              }
                              placeholder="Örn. Lastik değişimi yılda 2 kez, çekici 100 km..."
                            />
                          </Field>
                        </div>
                        <div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <b className="text-sm text-slate-800">
                              Hazır teminat / hizmet seçenekleri
                            </b>
                            <span className="text-xs text-slate-500">
                              Uygun olanları işaretleyin
                            </span>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {(
                              QUOTE_CROSS_SELL_CATALOG[id] || [
                                'Ürün kapsamı',
                                'Ek hizmet',
                                'Limit / kullanım bilgisi',
                              ]
                            ).map((coverageName: string) => {
                              const existing = (item.coverages || []).find(
                                (c: any) => c.name === coverageName
                              );
                              return (
                                <div
                                  key={coverageName}
                                  className="rounded-md border border-slate-200 bg-white p-2"
                                >
                                  <label className="flex cursor-pointer items-start gap-2 text-sm">
                                    <input
                                      type="checkbox"
                                      className="mt-1 accent-blue-700"
                                      checked={!!existing}
                                      onChange={(e) =>
                                        updateItem({
                                          coverages: e.target.checked
                                            ? [
                                                ...(item.coverages || []),
                                                {
                                                  name: coverageName,
                                                  limit: '',
                                                },
                                              ]
                                            : (item.coverages || []).filter(
                                                (c: any) =>
                                                  c.name !== coverageName
                                              ),
                                        })
                                      }
                                    />
                                    <span className="font-medium text-slate-800">
                                      {coverageName}
                                    </span>
                                  </label>
                                  {existing && (
                                    <input
                                      className={`${input} mt-2`}
                                      value={existing.limit || ''}
                                      onChange={(e) =>
                                        updateItem({
                                          coverages: (item.coverages || []).map(
                                            (c: any) =>
                                              c.name === coverageName
                                                ? {
                                                    ...c,
                                                    limit: e.target.value,
                                                  }
                                                : c
                                          ),
                                        })
                                      }
                                      placeholder="Adet / limit / kullanım (örn. yılda 2 kez)"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <input
                              className={`${input} min-w-0 flex-1`}
                              value={item.newCoverageName || ''}
                              onChange={(e) =>
                                updateItem({ newCoverageName: e.target.value })
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const name = (
                                    item.newCoverageName || ''
                                  ).trim();
                                  if (
                                    name &&
                                    !(item.coverages || []).some(
                                      (c: any) => c.name === name
                                    )
                                  )
                                    updateItem({
                                      coverages: [
                                        ...(item.coverages || []),
                                        { name, limit: '' },
                                      ],
                                      newCoverageName: '',
                                    });
                                }
                              }}
                              placeholder="Listede olmayan teminat / hizmeti yazın"
                            />
                            <button
                              type="button"
                              className={`${btn} bg-slate-800 text-white`}
                              onClick={() => {
                                const name = (
                                  item.newCoverageName || ''
                                ).trim();
                                if (
                                  name &&
                                  !(item.coverages || []).some(
                                    (c: any) => c.name === name
                                  )
                                )
                                  updateItem({
                                    coverages: [
                                      ...(item.coverages || []),
                                      { name, limit: '' },
                                    ],
                                    newCoverageName: '',
                                  });
                              }}
                            >
                              Ekle
                            </button>
                          </div>
                          {(item.coverages || []).some(
                            (c: any) =>
                              !QUOTE_CROSS_SELL_CATALOG[id]?.includes(c.name)
                          ) && (
                            <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                              <b className="block text-xs font-bold text-amber-900">
                                Elle eklenen teminatlar – düzenle / sil
                              </b>
                              {(item.coverages || [])
                                .map(
                                  (coverage: any, coverageIndex: number) => ({
                                    coverage,
                                    coverageIndex,
                                  })
                                )
                                .filter(
                                  ({ coverage }: any) =>
                                    !QUOTE_CROSS_SELL_CATALOG[id]?.includes(
                                      coverage.name
                                    )
                                )
                                .map(({ coverage, coverageIndex }: any) => (
                                  <div
                                    key={`${coverageIndex}-${coverage.name}`}
                                    className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
                                  >
                                    <input
                                      className={input}
                                      value={coverage.name || ''}
                                      onChange={(e) =>
                                        updateItem({
                                          coverages: (item.coverages || []).map(
                                            (c: any, i: number) =>
                                              i === coverageIndex
                                                ? { ...c, name: e.target.value }
                                                : c
                                          ),
                                        })
                                      }
                                      placeholder="Teminat / hizmet adı"
                                    />
                                    <input
                                      className={input}
                                      value={coverage.limit || ''}
                                      onChange={(e) =>
                                        updateItem({
                                          coverages: (item.coverages || []).map(
                                            (c: any, i: number) =>
                                              i === coverageIndex
                                                ? {
                                                    ...c,
                                                    limit: e.target.value,
                                                  }
                                                : c
                                          ),
                                        })
                                      }
                                      placeholder="Limit / adet / kullanım"
                                    />
                                    <button
                                      type="button"
                                      className={`${btn} bg-red-50 text-red-700`}
                                      onClick={() =>
                                        updateItem({
                                          coverages: (
                                            item.coverages || []
                                          ).filter(
                                            (_: any, i: number) =>
                                              i !== coverageIndex
                                          ),
                                        })
                                      }
                                    >
                                      Sil
                                    </button>
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                        <div className="md:col-span-2 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3">
                          <div className="mb-2">
                            <b className="text-sm text-indigo-950">
                              Acente içi şirket / teklif bilgileri
                            </b>
                            <p className="text-xs text-indigo-800">
                              Bu alanlar yalnızca CRM ekranında ve acente içi
                              teklif detayında görünür; müşteri PDF'sine
                              aktarılmaz.
                            </p>
                          </div>
                          <div className="grid gap-3 md:grid-cols-3">
                            <Field label="Sigorta şirketi">
                              <input
                                className={input}
                                value={item.internal_company || ''}
                                onChange={(e) =>
                                  updateItem({
                                    internal_company: e.target.value,
                                  })
                                }
                                placeholder="Örn. AXA, Allianz"
                              />
                            </Field>
                            <Field label="Şirket teklif numarası">
                              <input
                                className={input}
                                value={item.internal_offer_number || ''}
                                onChange={(e) =>
                                  updateItem({
                                    internal_offer_number: e.target.value,
                                  })
                                }
                                placeholder="Teklif numarası"
                              />
                            </Field>
                            <Field label="Acente içi prim (₺)">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                className={input}
                                value={item.internal_premium ?? ''}
                                onChange={(e) =>
                                  updateItem({
                                    internal_premium: e.target.value,
                                  })
                                }
                                placeholder="Şirket fiyatı"
                              />
                            </Field>
                            <div className="md:col-span-3">
                              <Field label="Acente içi not">
                                <textarea
                                  rows={2}
                                  className={input}
                                  value={item.internal_note || ''}
                                  onChange={(e) =>
                                    updateItem({
                                      internal_note: e.target.value,
                                    })
                                  }
                                  placeholder="Yalnızca kendi takibiniz için not..."
                                />
                              </Field>
                            </div>
                          </div>
                        </div>
                        <Field label="Normal satış / liste fiyatı (₺)">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={input}
                            value={item.list_price ?? ''}
                            onChange={(e) =>
                              updateItem({ list_price: e.target.value })
                            }
                            placeholder="Örn. 2.200"
                          />
                        </Field>
                        <Field label="Müşteriye özel fiyat (₺)">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={input}
                            value={item.sale_price ?? ''}
                            onChange={(e) =>
                              updateItem({ sale_price: e.target.value })
                            }
                            placeholder="Örn. 2.000"
                          />
                        </Field>
                        {(() => {
                          const a = Number(item.list_price),
                            b = Number(item.sale_price);
                          return item.list_price !== '' &&
                            item.sale_price !== '' &&
                            a > 0 &&
                            b >= 0 &&
                            b <= a ? (
                            <p className="text-xs font-semibold text-emerald-800 md:col-span-2">
                              Müşteriye gösterilecek avantaj: {money(a - b)} (%
                              {(((a - b) / a) * 100).toLocaleString('tr-TR', {
                                maximumFractionDigits: 1,
                              })}
                              )
                            </p>
                          ) : null;
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                {editingSkyQuoteId && (
                  <button
                    type="button"
                    className={`${btn} bg-slate-100 text-slate-700`}
                    onClick={() => {
                      setEditingSkyQuoteId(null);
                      setQuoteDraft({
                        branch: 'Trafik',
                        quote_date: today(),
                        status: 'draft',
                        company_offers: [
                          {
                            company: '',
                            amount: '',
                            payment_plan: 'cash',
                            installment_count: '1',
                            authorization: 'approved',
                            coverage_note: '',
                          },
                        ],
                        cross_sell: [],
                      });
                    }}
                  >
                    Düzenlemeyi iptal et
                  </button>
                )}
                <button
                  type="submit"
                  disabled={quoteSaving}
                  className={`${btn} rounded-xl bg-blue-800 px-6 py-3 text-white shadow-md hover:bg-blue-900`}
                >
                  {quoteSaving
                    ? 'Kaydediliyor...'
                    : editingSkyQuoteId
                    ? 'Teklif değişikliklerini kaydet'
                    : 'Teklif karşılaştırmasını kaydet'}
                </button>
              </div>
            </form>
          </section>
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">Kayıtlı SKY teklifleri</h3>
              {skyQuoteStatusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSkyQuoteStatusFilter('all')}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  Filtreyi temizle · Tüm teklifleri göster
                </button>
              )}
            </div>
            {skyQuotes.length === 0 ? (
              <p className="text-sm text-slate-500">
                Henüz SKY Teklif Merkezi kaydı yok.
              </p>
            ) : (
              <>
                {skyQuoteStatusFilter !== 'all' && (
                  <p className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">
                    {skyQuoteStatusFilter === 'accepted'
                      ? 'Olumlu sonuçlanan teklifler'
                      : skyQuoteStatusFilter === 'rejected'
                      ? 'Olumsuz sonuçlanan teklifler'
                      : 'Takip bekleyen teklifler'}
                  </p>
                )}
                <div className="space-y-2">
                  {skyQuotes
                    .filter((q: any) => {
                      if (skyQuoteStatusFilter === 'accepted')
                        return q.status === 'accepted';
                      if (skyQuoteStatusFilter === 'rejected')
                        return q.status === 'rejected';
                      if (skyQuoteStatusFilter === 'pending')
                        return (
                          !q.status ||
                          ['draft', 'sent', 'reviewing'].includes(q.status)
                        );
                      return true;
                    })
                    .map((q: any) => (
                      <div
                        key={q.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                      >
                        <div>
                          <b>
                            {customerMap[q.customer_id]?.full_name || 'Müşteri'}
                          </b>
                          <p className="text-sm text-slate-600">
                            {q.branch} · {q.plate || 'Plaka yok'} ·{' '}
                            {dateTR(q.quote_date)} ·{' '}
                            {(q.company_offers || []).length} şirket
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <label
                              className="text-xs font-medium text-slate-500"
                              htmlFor={`sky-quote-status-${q.id}`}
                            >
                              Takip durumu
                            </label>
                            <select
                              id={`sky-quote-status-${q.id}`}
                              value={q.status || 'draft'}
                              onChange={(e) =>
                                void updateSkyQuoteStatus(q, e.target.value)
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                            >
                              <option value="draft">Taslak</option>
                              <option value="sent">Müşteriye iletildi</option>
                              <option value="reviewing">
                                Müşteri değerlendiriyor
                              </option>
                              <option value="accepted">
                                Kabul edildi / Poliçeleşti
                              </option>
                              <option value="rejected">
                                Olumsuz sonuçlandı
                              </option>
                            </select>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailSkyQuote(q)}
                            className={`${btn} bg-slate-100 text-slate-800`}
                          >
                            Teklifleri görüntüle
                          </button>
                          <button
                            type="button"
                            onClick={() => printSkyQuote(q)}
                            className={`${btn} bg-blue-50 text-blue-800`}
                          >
                            PDF indir
                          </button>
                          <button
                            type="button"
                            onClick={() => editSkyQuote(q)}
                            className={`${btn} bg-amber-50 text-amber-800`}
                          >
                            Düzenle
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSkyQuote(q)}
                            className={`${btn} bg-red-50 text-red-700`}
                          >
                            Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => sendSkyQuoteWhatsApp(q)}
                            className={`${btn} bg-emerald-600 text-white`}
                          >
                            WhatsApp'tan gönder
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
                {skyQuotes.filter((q: any) => {
                  if (skyQuoteStatusFilter === 'accepted')
                    return q.status === 'accepted';
                  if (skyQuoteStatusFilter === 'rejected')
                    return q.status === 'rejected';
                  if (skyQuoteStatusFilter === 'pending')
                    return (
                      !q.status ||
                      ['draft', 'sent', 'reviewing'].includes(q.status)
                    );
                  return true;
                }).length === 0 && (
                  <p className="rounded-lg border border-dashed p-5 text-center text-sm text-slate-500">
                    Bu kategoride kayıtlı teklif bulunmuyor.
                  </p>
                )}
              </>
            )}
          </section>
        </div>
        <div hidden={activeView !== 'ajanda'}>
          <details className="mb-4 rounded-xl bg-white shadow-sm">
            <summary className="cursor-pointer list-none p-4 font-bold">
              Ajanda ve hatırlatmalar ·{' '}
              {tasks.filter((t) => t.status !== 'done').length +
                reminders.filter((r) => !r.is_completed).length}
            </summary>
            <section className="border-t p-4">
              <div className="mb-3 flex justify-between">
                <h2 className="font-bold">Ajanda ve hatırlatmalar</h2>
                <button
                  onClick={() => openModal('task')}
                  className="text-sm text-blue-700"
                >
                  + Görev
                </button>
              </div>
              {tasks
                .filter((t) => t.status !== 'done')
                .slice(0, 8)
                .map((t) => (
                  <div
                    key={t.id}
                    className="flex justify-between border-t py-2 text-sm"
                  >
                    <span>
                      {t.title} ·{' '}
                      {t.due_at
                        ? new Date(t.due_at).toLocaleString('tr-TR')
                        : 'Tarihsiz'}
                    </span>
                    <button
                      onClick={() =>
                        void run(
                          () =>
                            supabase
                              .from('tasks')
                              .update({
                                status: 'done',
                                completed_at: new Date().toISOString(),
                              })
                              .eq('id', t.id),
                          'Görev tamamlandı.'
                        )
                      }
                      className="text-emerald-700"
                    >
                      Tamamla
                    </button>
                  </div>
                ))}
              {reminders
                .filter((r) => !r.is_completed)
                .slice(0, 8)
                .map((r) => (
                  <div key={r.id} className="border-t py-2 text-sm">
                    {dateTR(r.reminder_date)} · {r.title}
                  </div>
                ))}
            </section>
          </details>
        </div>
        <div hidden={activeView !== 'evraklar'}>
          <section className="mb-4 rounded-xl border bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">📁 Evraklar</h2>
                <p className="text-sm text-slate-500">
                  Müşteri kimlikleri, ruhsatlar, araç fotoğrafları ve poliçe
                  belgeleri
                </p>
              </div>
              <button
                type="button"
                onClick={load}
                className={`${btn} bg-slate-100 text-slate-700`}
              >
                Yenile
              </button>
            </div>
            <input
              className={`${input} mb-4`}
              value={documentSearch}
              onChange={(e) => setDocumentSearch(e.target.value)}
              placeholder="Müşteri, plaka veya dosya adı ara..."
            />
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 font-semibold">
                  Müşteri evrakları · {customerDocuments.length}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {customerDocuments
                    .filter((d) => {
                      const c = customerMap[d.customer_id || ''];
                      const q = documentSearch
                        .trim()
                        .toLocaleLowerCase('tr-TR');
                      const relatedPolicies = policies.filter(
                        (policy) => policy.customer_id === d.customer_id
                      );
                      const vehicleIdentifiers = relatedPolicies.flatMap(
                        (policy) => [
                          policy.plate,
                          policy.details?.chassis_number,
                          policy.details?.engine_number,
                          policy.policy_number,
                        ]
                      );
                      return (
                        !q ||
                        [
                          d.file_name,
                          c?.full_name,
                          c?.phone,
                          ...vehicleIdentifiers,
                        ]
                          .filter(Boolean)
                          .join(' ')
                          .toLocaleLowerCase('tr-TR')
                          .includes(q)
                      );
                    })
                    .map((d) => {
                      const c = customerMap[d.customer_id || ''];
                      return (
                        <article key={d.id} className="rounded-xl border p-3">
                          {d.mime_type?.startsWith('image/') &&
                          documentUrls[d.id] ? (
                            <a
                              href={documentUrls[d.id]}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <img
                                src={documentUrls[d.id]}
                                alt={d.file_name}
                                className="mb-2 h-40 w-full rounded-lg object-contain bg-slate-50"
                              />
                            </a>
                          ) : (
                            <div className="mb-2 flex h-24 items-center justify-center rounded-lg bg-slate-50 text-3xl">
                              📄
                            </div>
                          )}
                          <b className="block truncate text-sm">
                            {d.file_name}
                          </b>
                          <p className="text-xs text-slate-500">
                            {c?.full_name || 'Müşteri bulunamadı'} ·{' '}
                            {d.document_type === 'identity'
                              ? 'Kimlik'
                              : d.document_type === 'registration'
                              ? 'Ruhsat'
                              : 'Diğer belge'}
                          </p>
                          <button
                            type="button"
                            onClick={() => openDocument(d)}
                            className="mt-2 text-sm text-blue-700"
                          >
                            Aç / İndir
                          </button>
                        </article>
                      );
                    })}
                </div>
              </div>
              <div>
                <h3 className="mb-2 font-semibold">
                  Poliçe evrakları ve araç fotoğrafları · {documents.length}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {documents
                    .filter((d) => {
                      const p = policies.find((x) => x.id === d.policy_id);
                      const c =
                        customerMap[d.customer_id || p?.customer_id || ''];
                      const q = documentSearch
                        .trim()
                        .toLocaleLowerCase('tr-TR');
                      return (
                        !q ||
                        [
                          d.file_name,
                          c?.full_name,
                          p?.plate,
                          p?.policy_number,
                          p?.branch,
                          p?.details?.chassis_number,
                          p?.details?.engine_number,
                        ]
                          .filter(Boolean)
                          .join(' ')
                          .toLocaleLowerCase('tr-TR')
                          .includes(q)
                      );
                    })
                    .map((d) => {
                      const p = policies.find((x) => x.id === d.policy_id);
                      const c =
                        customerMap[d.customer_id || p?.customer_id || ''];
                      return (
                        <article key={d.id} className="rounded-xl border p-3">
                          {d.mime_type?.startsWith('image/') &&
                          documentUrls[d.id] ? (
                            <a
                              href={documentUrls[d.id]}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <img
                                src={documentUrls[d.id]}
                                alt={d.file_name}
                                className="mb-2 h-40 w-full rounded-lg object-contain bg-slate-50"
                              />
                            </a>
                          ) : (
                            <div className="mb-2 flex h-24 items-center justify-center rounded-lg bg-slate-50 text-3xl">
                              📄
                            </div>
                          )}
                          <b className="block truncate text-sm">
                            {d.file_name}
                          </b>
                          <p className="text-xs text-slate-500">
                            {c?.full_name || 'Müşteri'} ·{' '}
                            {p?.branch || 'Poliçe'} ·{' '}
                            {p?.plate || p?.policy_number || ''}
                          </p>
                          <button
                            type="button"
                            onClick={() => openDocument(d)}
                            className="mt-2 text-sm text-blue-700"
                          >
                            Aç / İndir
                          </button>
                        </article>
                      );
                    })}
                </div>
              </div>
            </div>
          </section>
        </div>
        <div hidden={activeView !== 'arsiv'}>
          <details className="mb-4 rounded-xl bg-white shadow-sm">
            <summary className="cursor-pointer list-none p-4 font-bold">
              Poliçe PDF arşivi · {documents.length}
            </summary>
            <section className="border-t p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <input
                  className={`${input} max-w-xl`}
                  value={documentSearch}
                  onChange={(e) => setDocumentSearch(e.target.value)}
                  placeholder="Müşteri, plaka, poliçe no veya PDF adı ara..."
                />
                <button
                  onClick={() => openModal('document')}
                  className={`${btn} bg-blue-700 text-white`}
                >
                  + PDF yükle
                </button>
              </div>
              {documents.filter((d) => {
                const p = policies.find((x) => x.id === d.policy_id);
                const c = customerMap[d.customer_id || p?.customer_id || ''];
                const q = documentSearch.trim().toLocaleLowerCase('tr-TR');
                const haystack = [
                  d.file_name,
                  d.notes,
                  c?.full_name,
                  c?.phone,
                  p?.plate,
                  p?.policy_number,
                  p?.company,
                  p?.branch,
                ]
                  .filter(Boolean)
                  .join(' ')
                  .toLocaleLowerCase('tr-TR');
                return !q || haystack.includes(q);
              }).length === 0 ? (
                <p className="py-5 text-center text-sm text-slate-500">
                  Aramayla eşleşen PDF bulunamadı.
                </p>
              ) : (
                documents
                  .filter((d) => {
                    const p = policies.find((x) => x.id === d.policy_id);
                    const c =
                      customerMap[d.customer_id || p?.customer_id || ''];
                    const q = documentSearch.trim().toLocaleLowerCase('tr-TR');
                    const haystack = [
                      d.file_name,
                      d.notes,
                      c?.full_name,
                      c?.phone,
                      p?.plate,
                      p?.policy_number,
                      p?.company,
                      p?.branch,
                    ]
                      .filter(Boolean)
                      .join(' ')
                      .toLocaleLowerCase('tr-TR');
                    return !q || haystack.includes(q);
                  })
                  .map((d) => {
                    const p = policies.find((x) => x.id === d.policy_id);
                    const c =
                      customerMap[d.customer_id || p?.customer_id || ''];
                    return (
                      <div
                        key={d.id}
                        className="flex flex-wrap items-center justify-between gap-2 border-t py-3 text-sm"
                      >
                        <div>
                          <b>{d.file_name}</b>
                          <p className="text-xs text-slate-500">
                            {c?.full_name || 'Müşteri'} ·{' '}
                            {p?.branch || 'Branş yok'} ·{' '}
                            {p?.plate ||
                              p?.policy_number ||
                              'Poliçe bilgisi yok'}{' '}
                            · {dateTR(d.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => openDocument(d)}
                            className="text-blue-700"
                          >
                            PDF aç
                          </button>

                          <button
                            onClick={() => setEditDocument(d)}
                            className="text-amber-600"
                          >
                            Düzenle
                          </button>

                          <button
                            onClick={() => deleteDocument(d)}
                            className="text-red-600"
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    );
                  })
              )}
            </section>
          </details>
        </div>
        <div hidden={activeView !== 'policeler'}>
          <details className="mb-4 rounded-xl bg-white shadow-sm">
            <summary className="cursor-pointer list-none p-4 font-bold">
              Poliçe portföyü · {policies.length}
            </summary>
            <section className="border-t p-4">
              <h2 className="mb-3 font-bold">
                Tüm poliçeler ({policies.length})
              </h2>

              <div className="grid gap-2 md:grid-cols-2">
                {policies.slice(0, 80).map((p) => (
                  <div key={p.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <b>
                          {customerMap[p.customer_id || '']?.full_name ||
                            'Müşteri eşleşmedi'}{' '}
                          · {p.branch}
                        </b>
                        <p className="mt-1 text-slate-500">
                          {p.policy_number || 'Poliçe no yok'} ·{' '}
                          {p.plate || 'Plaka yok'} · {dateTR(p.end_date)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          className="text-blue-700"
                          onClick={() => openPolicy(p)}
                        >
                          Düzenle
                        </button>

                        <button
                          type="button"
                          className="font-semibold text-emerald-700"
                          onClick={() => setDetailPolicy(p)}
                        >
                          Detay
                        </button>

                        <button
                          type="button"
                          className="text-violet-700"
                          onClick={() =>
                            openModal('endorsement', {
                              policy_id: p.id,
                              branch: p.branch || '',
                              plate: p.plate || '',
                              company: p.company || '',
                            })
                          }
                        >
                          Zeyil
                        </button>

                        <button
                          type="button"
                          className="text-blue-700"
                          onClick={() =>
                            openModal('document', {
                              policy_id: p.id,
                              document_policy_mode: 'existing',
                            })
                          }
                        >
                          PDF
                        </button>

                        <button
                          type="button"
                          className="text-emerald-700"
                          onClick={() =>
                            openModal('payment', {
                              policy_id: p.id,
                              payment_date: today(),
                            })
                          }
                        >
                          Tahsilat
                        </button>

                        <button
                          type="button"
                          className="font-semibold text-red-600 hover:text-red-800"
                          onClick={() => deletePolicy(p)}
                        >
                          Sil
                        </button>

                        {p.tracking_status === 'archived' && (
                          <button
                            type="button"
                            className="text-xs text-green-700"
                            onClick={() => changeTracking(p, 'active')}
                          >
                            Arşivden çıkar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {policies.length > 80 && (
                <p className="mt-2 text-xs text-slate-500">
                  İlk 80 poliçe gösteriliyor. Müşteri aramasıyla ilgili kayda
                  ulaşabilirsin.
                </p>
              )}
            </section>
          </details>
        </div>
        <footer className="py-5 text-center text-xs text-slate-400">
          SKY SİGORTA · CRM PRO V2 · Yönetici Paneli
        </footer>
      </div>

      {detailPolicy && (
        <Modal
          title={`Poliçe detayları · ${
            detailPolicy.policy_number || detailPolicy.plate || 'Poliçe'
          }`}
          onClose={() => setDetailPolicy(null)}
        >
          {(() => {
            const c = customerMap[detailPolicy.customer_id || ''];
            const relatedDocs = documents.filter(
              (d) => d.policy_id === detailPolicy.id
            );
            const paid = payments
              .filter((x) => x.policy_id === detailPolicy.id)
              .reduce((sum, x) => sum + Number(x.amount || 0), 0);
            const total = policyTotalPremium(detailPolicy);
            const relatedEndorsements = endorsementRecords.filter(
              (e) => e.policy_id === detailPolicy.id
            );
            const branchDetails = detailPolicy.details || {};
            const visibleBranchDetails = Object.entries(branchDetails).filter(
              ([, value]) =>
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ''
            );

            const detailLabels: Record<string, string> = {
              insured_name: 'Sigortalı adı',
              insured_tc_number: 'T.C. Kimlik / Vergi Numarası',
              plate: 'Plaka',
              vehicle_brand: 'Araç markası',
              vehicle_model: 'Araç modeli',
              model_year: 'Model yılı',
              engine_number: 'Motor numarası',
              chassis_number: 'Şasi numarası',
              registration_serial: 'Ruhsat seri / belge numarası',
              vehicle_usage: 'Kullanım şekli',
              vehicle_value: 'Araç sigorta değeri',
              casco_deductible: 'Kasko muafiyeti',
              replacement_vehicle: 'İkame araç',
              service_preference: 'Servis tercihi',
              address_code: 'Adres / UAVT kodu',
              property_address: 'Açık adres',
              building_type: 'Bina yapı türü',
              building_age: 'Bina yaşı',
              floor_number: 'Bulunduğu kat',
              building_value: 'Bina bedeli',
              contents_value: 'Eşya bedeli',
              usage_type: 'Kullanım şekli',
              insured_identity: 'Sigortalı kimlik bilgisi',
              birth_date: 'Doğum tarihi',
              occupation: 'Meslek',
              health_plan: 'Sağlık planı',
              hospital_network: 'Hastane ağı',
              travel_country: 'Seyahat ülkesi',
              travel_start_date: 'Seyahat başlangıcı',
              travel_end_date: 'Seyahat bitişi',
              province_district: 'İl / İlçe',
              village_neighborhood: 'Köy / Mahalle',
              parcel_information: 'Ada / Parsel',
              animal_count: 'Hayvan sayısı',
              product_type: 'Ürün türü',
              branch_notes: 'Branş özel notları',
              payment_plan: 'Ödeme şekli',
              installment_count: 'Taksit sayısı',
              commission_discount: 'Komisyon indirimi',
              tracking_status: 'Takip durumu',
              short_term: 'Kısa vadeli',
              cash: 'Peşin',
              active: 'Aktif',
              competitor: 'Rakipte',
              archived: 'Arşivlendi',
            };

            const detailValueLabels: Record<string, string> = {
              cash: 'Peşin',
              credit_card: 'Kredi kartı',
              bank_transfer: 'Havale / EFT',
              transfer: 'Havale / EFT',
              installment: 'Taksitli',
              short_term: 'Kısa vadeli',
              active: 'Aktif',
              competitor: 'Rakipte',
              archived: 'Arşivlendi',
              pending: 'Beklemede',
              paid: 'Ödendi',
              unpaid: 'Ödenmedi',
              unpaid_partial: 'Kısmi tahsilat',
              approved: 'Onaylandı',
              rejected: 'Reddedildi',
              draft: 'Taslak',
              cancelled: 'İptal edildi',
              private: 'Hususi',
              commercial: 'Ticari',
            };

            const formatDetailLabel = (key: string) =>
              detailLabels[key] ||
              key
                .replace(/_/g, ' ')
                .replace(/\b\w/g, (letter) =>
                  letter.toLocaleUpperCase('tr-TR')
                );

            const formatDetailValue = (key: string, value: unknown) => {
              if (typeof value === 'string') {
                return detailValueLabels[value] || value;
              }
              return String(value);
            };

            return (
              <div className="space-y-4">
                <section className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-slate-500">Müşteri</span>
                    <p className="font-semibold">
                      {c?.full_name || 'Müşteri bulunamadı'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Telefon</span>
                    <p>{c?.phone || '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">
                      Branş / Şirket
                    </span>
                    <p>
                      {detailPolicy.branch || '—'} ·{' '}
                      {detailPolicy.company || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Plaka</span>
                    <p>{detailPolicy.plate || '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">
                      Başlangıç / Bitiş
                    </span>
                    <p>
                      {dateTR(detailPolicy.start_date)} /{' '}
                      {dateTR(detailPolicy.end_date)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Takip durumu</span>
                    <p>
                      {detailValueLabels[detailPolicy.tracking_status || ''] ||
                        detailPolicy.tracking_status ||
                        '—'}
                    </p>
                  </div>
                </section>

                {visibleBranchDetails.length > 0 && (
                  <section className="rounded-xl border p-3">
                    <h3 className="mb-3 font-semibold text-blue-700">
                      Branşa özel poliçe bilgileri
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {visibleBranchDetails.map(([key, value]) => (
                        <div key={key}>
                          <span className="text-xs text-slate-500">
                            {formatDetailLabel(key)}
                          </span>
                          <p className="font-medium break-words">
                            {formatDetailValue(key, value)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-xs text-slate-500">Prim + zeyil</p>
                    <b>{money(total)}</b>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Tahsil edilen</p>
                    <b>{money(paid)}</b>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Kalan</p>
                    <b className="text-red-700">
                      {money(Math.max(0, total - paid))}
                    </b>
                  </div>
                </section>
                <section>
                  <h3 className="mb-2 font-semibold">
                    Poliçe belgeleri ve araç fotoğrafları · {relatedDocs.length}
                  </h3>
                  {relatedDocs.length ? (
                    relatedDocs.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-2 border-t py-2 text-sm"
                      >
                        <span>
                          {d.file_name}
                          {d.notes ? (
                            <small className="ml-2 text-slate-500">
                              · {d.notes}
                            </small>
                          ) : null}
                        </span>
                        <button
                          type="button"
                          onClick={() => void openDocument(d)}
                          className="text-blue-700"
                        >
                          Görüntüle / indir
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">
                      Bu poliçeye bağlı belge veya fotoğraf bulunamadı.
                    </p>
                  )}
                </section>
                <section>
                  <h3 className="mb-2 font-semibold">Tahsilat geçmişi</h3>
                  {payments
                    .filter((x) => x.policy_id === detailPolicy.id)
                    .map((x) => (
                      <div
                        key={x.id}
                        className="flex justify-between border-t py-2 text-sm"
                      >
                        <span>
                          {dateTR(x.payment_date)} ·{' '}
                          {x.payment_method || 'Tahsilat'}
                        </span>
                        <b>{money(x.amount)}</b>
                      </div>
                    ))}
                  {!payments.some((x) => x.policy_id === detailPolicy.id) && (
                    <p className="text-sm text-slate-500">
                      Tahsilat kaydı yok.
                    </p>
                  )}
                </section>
                <section>
                  <h3 className="mb-2 font-semibold">
                    Zeyil kayıtları · {relatedEndorsements.length}
                  </h3>
                  {relatedEndorsements.map((e) => (
                    <div key={e.id} className="border-t py-2 text-sm">
                      {e.endorsement_type || e.reason || 'Zeyil'} ·{' '}
                      {dateTR(e.endorsement_date)} ·{' '}
                      {money(e.premium_difference)}
                    </div>
                  ))}
                  {!relatedEndorsements.length && (
                    <p className="text-sm text-slate-500">Zeyil kaydı yok.</p>
                  )}
                </section>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailPolicy(null);
                      openPolicy(detailPolicy);
                    }}
                    className={`${btn} bg-blue-700 text-white`}
                  >
                    Poliçeyi düzenle
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}
      {editDocument && (
        <Modal
          title="PDF Belgesini Düzenle"
          onClose={() => setEditDocument(null)}
        >
          <form onSubmit={saveDocumentReplacement} className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-sm font-semibold">Mevcut PDF</p>
              <p className="text-sm text-slate-600 break-all">
                {editDocument.file_name}
              </p>
            </div>

            <Field label="Yeni PDF dosyası">
              <input
                id="sky-replace-pdf-file"
                type="file"
                accept="application/pdf"
                className={input}
                required
              />
            </Field>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={`${btn} bg-slate-200 text-slate-800`}
                onClick={() => setEditDocument(null)}
              >
                İptal
              </button>

              <button
                type="submit"
                disabled={busy}
                className={`${btn} bg-blue-700 text-white`}
              >
                {busy ? 'Yükleniyor...' : 'PDF Değiştir'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {detailSkyQuote &&
        (() => {
          const q = detailSkyQuote;
          const customer = customerMap[q.customer_id];
          const branchLabels: Record<string, string> = {
            vehicle: 'Araç marka / model',
            model_year: 'Model yılı',
            vehicle_usage: 'Kullanım şekli',
            chassis_number: 'Şasi numarası',
            engine_number: 'Motor numarası',
            registration_serial: 'Ruhsat seri / belge no',
            insured_name: 'Araç sahibi / sigortalı',
            vehicle_value: 'Araç değeri',
            imm_limit: 'İMM limiti',
            imm_towing: 'Oto kurtarma / çekici',
            imm_tire_change: 'Lastik değişimi',
            imm_locksmith: 'Oto kilit / çilingir hizmeti',
            imm_wrong_fuel: 'Yanlış akaryakıt dolumu sonrası kurtarma',
            imm_winch_rescue: 'Vinçle kurtarma',
            imm_assistance_conditions:
              'Yol yardım hizmet limitleri / kullanım koşulları',
            assistance_tire_change: 'Lastik değişimi',
            assistance_breakdown_towing: 'Arıza durumunda oto kurtarma',
            assistance_accident_towing: 'Kaza durumunda oto kurtarma',
            assistance_winch_rescue: 'Vinçle kurtarma',
            assistance_wrong_fuel_towing:
              'Yanlış akaryakıt dolumunda çekici hizmeti',
            assistance_terms: 'Teminat limitleri / kullanım koşulları',
            replacement_vehicle: 'İkame araç',
            service_preference: 'Servis tercihi',
            parts_preference: 'Yedek parça',
            deductible: 'Muafiyet',
            address_code: 'UAVT / adres kodu',
            property_address: 'Açık adres',
            building_type: 'Yapı türü',
            building_age: 'Bina yaşı',
            building_value: 'Bina bedeli',
            contents_value: 'Eşya bedeli',
            usage_type: 'Kullanım şekli',
            province_district: 'İl / ilçe',
            village: 'Köy / mahalle',
            parcel: 'Ada / parsel',
            quantity: 'Hayvan / ürün sayısı',
            product_type: 'Ürün / hayvan türü',
            insured_count: 'Sigortalı sayısı',
            plan: 'Plan / ürün',
            network: 'Network / özel bilgi',
            country: 'Seyahat ülkesi',
            start_date: 'Başlangıç tarihi',
            end_date: 'Bitiş tarihi',
            description: 'Risk / ihtiyaç açıklaması',
          };
          const branchData = Object.entries(q.branch_data || {}).filter(
            ([_, value]) =>
              value !== null &&
              value !== undefined &&
              String(value).trim() !== ''
          );
          return (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setDetailSkyQuote(null);
              }}
            >
              <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      SKY · ACENTE İÇİ TEKLİF DETAYI
                    </p>
                    <h2 className="text-xl font-black text-slate-900">
                      {customer?.full_name || 'Müşteri'} – {q.branch}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {q.plate || 'Plaka yok'} · {dateTR(q.quote_date)} · PDF
                      dışı özel bilgiler
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailSkyQuote(null)}
                    className={`${btn} bg-slate-100 text-slate-800`}
                  >
                    Kapat ✕
                  </button>
                </div>
                <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <h3 className="mb-2 font-bold text-blue-950">
                    Müşteri kimlik ve iletişim bilgileri
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                    <div>
                      <span className="block text-xs text-slate-500">
                        Ad soyad
                      </span>
                      <b>{customer?.full_name || '—'}</b>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        T.C. kimlik numarası
                      </span>
                      <b>{customer?.tc_number || 'Kayıtlı değil'}</b>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        Doğum tarihi
                      </span>
                      <b>
                        {customer?.birth_date
                          ? dateTR(customer.birth_date)
                          : 'Kayıtlı değil'}
                      </b>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        Telefon
                      </span>
                      <b>{customer?.phone || '—'}</b>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        E-posta
                      </span>
                      <b>{customer?.email || '—'}</b>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        Adres
                      </span>
                      <b>{customer?.address || '—'}</b>
                    </div>
                  </div>
                </div>
                <div className="mb-4 rounded-xl border p-4">
                  <h3 className="mb-3 font-bold text-slate-900">
                    {q.branch} – risk ve poliçeleştirme bilgileri
                  </h3>
                  {branchData.length ? (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {branchData.map(([key, value]) => (
                        <div key={key} className="rounded-lg bg-slate-50 p-3">
                          <span className="block text-xs text-slate-500">
                            {branchLabels[key] || key.replaceAll('_', ' ')}
                          </span>
                          <b className="break-words text-sm text-slate-900">
                            {String(value)}
                          </b>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Bu teklif için branşa özel ek bilgi kaydedilmemiş.
                    </p>
                  )}
                </div>
                <div className="rounded-xl border p-4">
                  <h3 className="mb-3 font-bold text-slate-900">
                    Sigorta şirketi teklif numaraları ve primler
                  </h3>
                  <div className="space-y-3">
                    {(q.company_offers || []).map((co: any, index: number) => (
                      <div
                        key={`${co.company}-${index}`}
                        className="rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <b className="text-slate-900">
                              {co.company || `Şirket ${index + 1}`}
                            </b>
                            <p className="text-xs text-slate-500">
                              {co.authorization === 'approved'
                                ? 'Yetkili / kullanılabilir'
                                : co.authorization === 'pending'
                                ? 'Kontrol bekliyor'
                                : 'Yetki yok'}
                            </p>
                          </div>
                          <b className="text-blue-800">
                            {co.amount == null
                              ? 'Prim girilmemiş'
                              : money(Number(co.amount))}
                          </b>
                        </div>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <div className="rounded-lg bg-amber-50 p-2">
                            <span className="block text-xs text-amber-800">
                              Şirket teklif numarası
                            </span>
                            <b className="break-all text-sm text-slate-900">
                              {co.offer_number || 'Henüz girilmedi'}
                            </b>
                          </div>
                          <div className="rounded-lg bg-slate-50 p-2">
                            <span className="block text-xs text-slate-500">
                              Ödeme
                            </span>
                            <b className="text-sm">
                              {co.payment_plan === 'installment'
                                ? `${co.installment_count || 1} taksit`
                                : 'Peşin'}
                            </b>
                          </div>
                        </div>
                        {co.coverage_note && (
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                            {co.coverage_note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {(q.cross_sell || []).length > 0 && (
                  <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                    <h3 className="mb-3 font-bold text-indigo-950">
                      Ek güvence / çapraz ürün – acente içi kayıtlar
                    </h3>
                    <div className="space-y-3">
                      {(q.cross_sell || []).map((raw: any, index: number) => {
                        const item =
                          typeof raw === 'string'
                            ? { id: raw, title: raw }
                            : raw;
                        const coverages = Array.isArray(item.coverages)
                          ? item.coverages
                          : [];
                        return (
                          <div
                            key={item.id || index}
                            className="rounded-lg border border-indigo-100 bg-white p-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <b className="text-slate-900">
                                {item.title ||
                                  QUOTE_CROSS_SELL[item.id]?.title ||
                                  'Ek güvence'}
                              </b>
                              {item.internal_premium !== '' &&
                                item.internal_premium != null && (
                                  <b className="text-indigo-800">
                                    {money(Number(item.internal_premium))}
                                  </b>
                                )}
                            </div>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                              <div>
                                <span className="block text-xs text-slate-500">
                                  Sigorta şirketi
                                </span>
                                <b className="text-sm">
                                  {item.internal_company || 'Girilmedi'}
                                </b>
                              </div>
                              <div>
                                <span className="block text-xs text-slate-500">
                                  Şirket teklif numarası
                                </span>
                                <b className="break-all text-sm">
                                  {item.internal_offer_number || 'Girilmedi'}
                                </b>
                              </div>
                            </div>
                            {coverages.length > 0 && (
                              <div className="mt-2">
                                <span className="text-xs font-semibold text-slate-500">
                                  Teminatlar / hizmetler
                                </span>
                                <ul className="mt-1 list-disc pl-5 text-sm">
                                  {coverages.map((c: any, i: number) => (
                                    <li key={i}>
                                      {c.name || 'Teminat'}
                                      {c.limit ? ` — ${c.limit}` : ''}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {item.internal_note && (
                              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                                {item.internal_note}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {q.internal_notes && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <b className="text-sm text-amber-900">Acente içi not</b>
                    <p className="mt-1 whitespace-pre-wrap text-sm">
                      {q.internal_notes}
                    </p>
                  </div>
                )}
                <p className="mt-4 text-xs text-slate-500">
                  Bu ekran yalnızca CRM içindir. T.C. kimlik numarası, doğum
                  tarihi, risk bilgileri ve şirket teklif numaraları PDF
                  çıktısına eklenmez.
                </p>
              </div>
            </div>
          );
        })()}
      {modal === 'customer' && (
        <Modal
          title={editCustomer ? 'Müşteriyi düzenle' : 'Yeni müşteri'}
          onClose={() => setModal(null)}
        >
          {CustomerForm()}
        </Modal>
      )}
      {modal === 'policy' && (
        <Modal
          title={editPolicy ? 'Poliçeyi düzenle' : 'Yeni poliçe'}
          onClose={() => setModal(null)}
        >
          {PolicyForm()}
        </Modal>
      )}
      {modal === 'offer' && (
        <Modal title="Teklif kaydı" onClose={() => setModal(null)}>
          <form onSubmit={saveOffer} className="grid gap-3 md:grid-cols-2">
            <Field label="Müşteri *">
              <select
                className={input}
                value={form.customer_id || ''}
                onChange={(e) => set('customer_id', e.target.value)}
                required
              >
                <option value="">Müşteri seç</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Branş *">
              <select
                className={input}
                value={form.branch || ''}
                onChange={(e) => set('branch', e.target.value)}
                required
              >
                <option value="">Seç</option>
                {BRANCHES.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="Şirket">
              <input
                className={input}
                value={form.company || ''}
                onChange={(e) => set('company', e.target.value)}
              />
            </Field>
            <Field label="Teklif numarası">
              <input
                className={input}
                value={form.offer_number || ''}
                onChange={(e) => set('offer_number', e.target.value)}
              />
            </Field>
            <Field label="Plaka">
              <input
                className={input}
                value={form.plate || ''}
                onChange={(e) => set('plate', e.target.value)}
              />
            </Field>
            <Field label="Teklif tutarı">
              <input
                className={input}
                type="text"
                inputMode="decimal"
                step="0.01"
                value={form.offer_amount || ''}
                onChange={(e) =>
                  set('offer_amount', formatThousandsInput(e.target.value))
                }
              />
            </Field>
            <Field label="Teklif tarihi">
              <input
                className={input}
                type="date"
                value={form.offer_date || today()}
                onChange={(e) => set('offer_date', e.target.value)}
              />
            </Field>
            <Field label="Sonraki takip">
              <input
                className={input}
                type="date"
                value={form.next_follow_up || ''}
                onChange={(e) => set('next_follow_up', e.target.value)}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Not">
                <textarea
                  className={input}
                  value={form.notes || ''}
                  onChange={(e) => set('notes', e.target.value)}
                />
              </Field>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button className={`${btn} bg-blue-700 text-white`}>
                Teklifi kaydet
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'note' && (
        <Modal title="Müşteri görüşme notu" onClose={() => setModal(null)}>
          <form onSubmit={saveNote} className="space-y-3">
            <Field label="Not türü">
              <select
                className={input}
                value={form.note_type || 'conversation'}
                onChange={(e) => set('note_type', e.target.value)}
              >
                <option value="conversation">Görüşme</option>
                <option value="call">Telefon</option>
                <option value="meeting">Toplantı</option>
                <option value="other">Diğer</option>
              </select>
            </Field>
            <Field label="Görüşme notu *">
              <textarea
                required
                rows={4}
                className={input}
                value={form.content || ''}
                onChange={(e) => set('content', e.target.value)}
              />
            </Field>
            <Field label="Tekrar görüşme tarihi">
              <input
                className={input}
                type="datetime-local"
                value={form.follow_up_at || ''}
                onChange={(e) => set('follow_up_at', e.target.value)}
              />
            </Field>
            <button className={`${btn} bg-blue-700 text-white`}>
              Notu kaydet
            </button>
          </form>
        </Modal>
      )}
      {modal === 'payment' && (
        <Modal title="Poliçe tahsilatı" onClose={() => setModal(null)}>
          <form onSubmit={savePayment} className="space-y-3">
            <Field label="Poliçe *">
              <select
                className={input}
                value={form.policy_id || ''}
                onChange={(e) => set('policy_id', e.target.value)}
                required
              >
                <option value="">Poliçe seç</option>
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {customerMap[p.customer_id || '']?.full_name} · {p.branch} ·{' '}
                    {p.policy_number || p.plate}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tahsilat tutarı *">
              <input
                className={input}
                type="text"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                required
                value={form.amount || ''}
                onChange={(e) =>
                  set('amount', formatThousandsInput(e.target.value))
                }
              />
            </Field>
            <Field label="Tahsilat tarihi">
              <input
                className={input}
                type="date"
                value={form.payment_date || today()}
                onChange={(e) => set('payment_date', e.target.value)}
              />
            </Field>
            <Field label="Ödeme yöntemi">
              <select
                className={input}
                value={form.payment_method || ''}
                onChange={(e) => set('payment_method', e.target.value)}
              >
                <option value="">Seç</option>
                <option>Nakit</option>
                <option>Havale/EFT</option>
                <option>Kredi kartı</option>
                <option>Diğer</option>
              </select>
            </Field>
            <Field label="Not">
              <textarea
                className={input}
                value={form.notes || ''}
                onChange={(e) => set('notes', e.target.value)}
              />
            </Field>
            <button className={`${btn} bg-blue-700 text-white`}>
              Tahsilatı kaydet
            </button>
          </form>
        </Modal>
      )}
      {modal === 'endorsement' && (
        <Modal
          title="Ana poliçeye bağlı zeyil ekle"
          onClose={() => setModal(null)}
        >
          <form
            onSubmit={saveEndorsement}
            className="grid gap-3 md:grid-cols-2"
          >
            <Field label="Ana poliçe *">
              <select
                className={input}
                value={form.policy_id || ''}
                onChange={(e) => set('policy_id', e.target.value)}
                required
              >
                <option value="">Ana poliçe seç</option>
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {customerMap[p.customer_id || '']?.full_name} ·{' '}
                    {p.plate || p.policy_number}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Zeyil türü *">
              <select
                className={input}
                value={form.endorsement_type || ''}
                onChange={(e) => set('endorsement_type', e.target.value)}
                required
              >
                <option value="">Seç</option>
                <option>Araç satışı</option>
                <option>Plaka değişikliği</option>
                <option>Teminat değişikliği</option>
                <option>Adres değişikliği</option>
                <option>Prim değişikliği</option>
                <option>Diğer</option>
              </select>
            </Field>
            <Field label="Yeni poliçe / zeyil numarası">
              <input
                className={input}
                value={form.endorsement_number || ''}
                onChange={(e) => set('endorsement_number', e.target.value)}
              />
            </Field>
            <Field label="İşlem tarihi">
              <input
                type="date"
                className={input}
                value={form.endorsement_date || today()}
                onChange={(e) => set('endorsement_date', e.target.value)}
              />
            </Field>
            <Field label="Yeni plaka (varsa)">
              <input
                className={input}
                value={form.plate || ''}
                onChange={(e) => set('plate', e.target.value)}
              />
            </Field>
            <Field label="Prim farkı">
              <input
                type="number"
                step="0.01"
                className={input}
                value={form.premium_difference || ''}
                onChange={(e) =>
                  set(
                    'premium_difference',
                    formatThousandsInput(e.target.value)
                  )
                }
              />
            </Field>
            {form.endorsement_type === 'Araç satışı' && (
              <p className="md:col-span-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                Araç satışı seçildiğinde zeyil kaydı ana poliçeye bağlanır ve
                ana poliçe yenileme takibinden çıkarılır. Kayıt silinmez.
              </p>
            )}
            <div className="md:col-span-2">
              <Field label="Zeyil açıklaması">
                <textarea
                  className={input}
                  rows={3}
                  value={form.description || ''}
                  onChange={(e) => set('description', e.target.value)}
                />
              </Field>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button className={`${btn} bg-blue-700 text-white`}>
                Zeyili kaydet
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'reminder' && (
        <Modal title="Müşteri hatırlatması" onClose={() => setModal(null)}>
          <form onSubmit={saveReminder} className="space-y-3">
            <Field label="Başlık">
              <input
                required
                className={input}
                value={form.title || ''}
                onChange={(e) => set('title', e.target.value)}
              />
            </Field>
            <Field label="Hatırlatma tarihi">
              <input
                required
                type="date"
                className={input}
                value={form.reminder_date || today()}
                onChange={(e) => set('reminder_date', e.target.value)}
              />
            </Field>
            <Field label="Tür">
              <select
                className={input}
                value={form.reminder_type || 'custom'}
                onChange={(e) => set('reminder_type', e.target.value)}
              >
                <option value="custom">Genel</option>
                <option value="birthday">Doğum günü</option>
                <option value="anniversary">Özel gün</option>
                <option value="renewal">Yenileme</option>
                <option value="follow_up">Geri arama</option>
              </select>
            </Field>
            <Field label="Mesaj / not">
              <textarea
                className={input}
                value={form.message || ''}
                onChange={(e) => set('message', e.target.value)}
              />
            </Field>
            <button className={`${btn} bg-blue-700 text-white`}>
              Hatırlatmayı kaydet
            </button>
          </form>
        </Modal>
      )}
      {modal === 'task' && (
        <Modal title="Ajanda görevi" onClose={() => setModal(null)}>
          <form onSubmit={saveTask} className="space-y-3">
            <Field label="Görev">
              <input
                required
                className={input}
                value={form.title || ''}
                onChange={(e) => set('title', e.target.value)}
              />
            </Field>
            <Field label="Açıklama">
              <textarea
                className={input}
                value={form.description || ''}
                onChange={(e) => set('description', e.target.value)}
              />
            </Field>
            <Field label="Son tarih">
              <input
                type="datetime-local"
                className={input}
                value={form.due_at || ''}
                onChange={(e) => set('due_at', e.target.value)}
              />
            </Field>
            <Field label="Öncelik">
              <select
                className={input}
                value={form.priority || 'normal'}
                onChange={(e) => set('priority', e.target.value)}
              >
                <option value="low">Düşük</option>
                <option value="normal">Normal</option>
                <option value="high">Yüksek</option>
              </select>
            </Field>
            <button className={`${btn} bg-blue-700 text-white`}>
              Görevi kaydet
            </button>
          </form>
        </Modal>
      )}
      {modal === 'document' && (
        <Modal title="Poliçe PDF arşivine yükle" onClose={() => setModal(null)}>
          <form onSubmit={uploadDocument} className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <Field label="PDF hangi kayda bağlanacak?">
                <select
                  className={input}
                  value={
                    form.document_policy_mode ||
                    (form.policy_id ? 'existing' : 'new')
                  }
                  onChange={(e) => {
                    set('document_policy_mode', e.target.value);
                    if (e.target.value === 'new') set('policy_id', '');
                  }}
                >
                  <option value="existing">Mevcut poliçeye bağla</option>
                  <option value="new">
                    Yeni poliçe oluştur ve PDF'yi bağla
                  </option>
                </select>
              </Field>
            </div>
            {(form.document_policy_mode ||
              (form.policy_id ? 'existing' : 'new')) === 'existing' ? (
              <div className="md:col-span-2">
                <Field label="Mevcut poliçe *">
                  <select
                    required
                    className={input}
                    value={form.policy_id || ''}
                    onChange={(e) => {
                      const p = policies.find((x) => x.id === e.target.value);
                      setForm((old) => ({
                        ...old,
                        policy_id: e.target.value,
                        customer_id: p?.customer_id || '',
                        branch: p?.branch || '',
                        plate: p?.plate || '',
                        policy_number: p?.policy_number || '',
                      }));
                    }}
                  >
                    <option value="">Poliçe seç</option>
                    {policies.map((p) => (
                      <option key={p.id} value={p.id}>
                        {customerMap[p.customer_id || '']?.full_name} ·{' '}
                        {p.branch} · {p.plate || p.policy_number || 'No yok'}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            ) : (
              <>
                <Field label="Müşteri *">
                  <select
                    required
                    className={input}
                    value={form.customer_id || ''}
                    onChange={(e) => set('customer_id', e.target.value)}
                  >
                    <option value="">Müşteri seç</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Branş *">
                  <select
                    required
                    className={input}
                    value={form.branch || ''}
                    onChange={(e) => set('branch', e.target.value)}
                  >
                    <option value="">Branş seç</option>
                    {BRANCHES.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Poliçe numarası">
                  <input
                    className={input}
                    value={form.policy_number || ''}
                    onChange={(e) => set('policy_number', e.target.value)}
                  />
                </Field>
                <Field label="Sigorta şirketi">
                  <input
                    className={input}
                    value={form.company || ''}
                    onChange={(e) => set('company', e.target.value)}
                  />
                </Field>
                {(form.branch === 'Trafik' || form.branch === 'Kasko') && (
                  <Field label="Plaka">
                    <input
                      className={input}
                      value={form.plate || ''}
                      onChange={(e) =>
                        set('plate', e.target.value.toLocaleUpperCase('tr-TR'))
                      }
                    />
                  </Field>
                )}
                <Field label="Poliçe başlangıç tarihi">
                  <input
                    type="date"
                    className={input}
                    value={form.start_date || ''}
                    onChange={(e) => set('start_date', e.target.value)}
                  />
                </Field>
                <Field label="Poliçe bitiş tarihi">
                  <input
                    type="date"
                    className={input}
                    value={form.end_date || ''}
                    onChange={(e) => set('end_date', e.target.value)}
                  />
                </Field>
                <Field label="Prim (₺)">
                  <input
                    type="number"
                    step="0.01"
                    className={input}
                    value={form.premium || ''}
                    onChange={(e) =>
                      set('premium', formatThousandsInput(e.target.value))
                    }
                  />
                </Field>
                <Field label="Poliçe türü / tarife">
                  <input
                    className={input}
                    value={form.policy_type || ''}
                    onChange={(e) => set('policy_type', e.target.value)}
                  />
                </Field>
              </>
            )}
            <Field label="Belge türü">
              <select
                className={input}
                value={form.document_type || 'policy'}
                onChange={(e) => set('document_type', e.target.value)}
              >
                <option value="policy">Poliçe</option>
                <option value="endorsement">Zeyil</option>
                <option value="other">Diğer</option>
              </select>
            </Field>
            <Field label="PDF dosyası *">
              <input
                id="sky-pdf-file"
                required
                type="file"
                accept="application/pdf"
                className={input}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Not">
                <input
                  className={input}
                  value={form.notes || ''}
                  onChange={(e) => set('notes', e.target.value)}
                />
              </Field>
            </div>
            <p className="md:col-span-2 text-xs text-slate-500">
              PDF özel depolama alanında saklanır. Yeni yükleme önceki PDF'nin
              üzerine yazmaz; her sürüm ayrı belge olarak tutulur. En fazla 20
              MB.
            </p>
            <div className="md:col-span-2 flex justify-end">
              <button
                disabled={busy}
                className={`${btn} bg-blue-700 text-white`}
              >
                {busy ? 'Yükleniyor...' : 'PDF yükle ve eşleştir'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showReminderPopup && allReminders.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-reminders-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2
                id="customer-reminders-title"
                className="text-xl font-bold text-slate-800"
              >
                🔔 Müşteri Hatırlatmaları
              </h2>

              <button
                type="button"
                onClick={() => setShowReminderPopup(false)}
                className="rounded-lg bg-slate-100 px-3 py-1 text-slate-600"
              >
                Kapat ✕
              </button>
            </div>

            <p className="mb-4 text-sm text-slate-500">
              Yenileme tarihi yaklaşan poliçeleri ve müşterilerinizin doğum günü
              / özel günlerini buradan takip edebilirsiniz.
            </p>

            <div className="max-h-80 space-y-3 overflow-y-auto">
              {allReminders.map((item, index) => (
                <div
                  key={`${item.customer.id}-${item.title}-${item.days}-${index}`}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="font-semibold text-slate-800">
                    {item.customer.full_name}
                  </div>

                  <div className="mt-1 text-sm text-slate-600">
                    {item.title}
                  </div>

                  {item.kind === 'policy' && item.policy.end_date && (
                    <div className="mt-1 text-xs text-slate-500">
                      Bitiş tarihi: {dateTR(item.policy.end_date)}
                    </div>
                  )}

                  <div
                    className={`mt-1 text-sm font-semibold ${
                      item.days === 0
                        ? 'text-red-600'
                        : item.days <= 3
                        ? 'text-red-600'
                        : item.days <= 7
                        ? 'text-orange-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {item.days === 0 ? 'Bugün!' : `${item.days} gün kaldı`}
                  </div>

                  {whatsappNumber(item.customer.phone) && (
                    <a
                      href={`https://wa.me/${whatsappNumber(
                        item.customer.phone
                      )}?text=${encodeURIComponent(item.message)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white"
                    >
                      WhatsApp Mesajı Hazırla
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export function CRMApp({ view = 'home' }: { view?: CRMView }) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setAuthError(error.message);
      const s = data.session;
      if (s?.user.id === ADMIN_USER_ID) setSession(s);
      else if (s) void supabase.auth.signOut();
      setChecking(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!alive) return;
      setSession(s?.user.id === ADMIN_USER_ID ? s : null);
      setChecking(false);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) setAuthError(error.message);
    else if (data.user?.id !== ADMIN_USER_ID) {
      await supabase.auth.signOut();
      setAuthError('Bu hesap yönetici olarak yetkili değil.');
    } else setSession(data.session);
    setAuthBusy(false);
  }
  async function resetPassword() {
    setAuthBusy(true);
    setAuthError('');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    setAuthError(
      error
        ? 'Sıfırlama bağlantısı gönderilemedi: ' + error.message
        : 'Sıfırlama bağlantısı gönderildiyse e-postanı kontrol et.'
    );
    setAuthBusy(false);
  }
  if (checking)
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        SKY Sigorta oturumu kontrol ediliyor...
      </main>
    );
  if (!session)
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <form
          onSubmit={login}
          className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-xl"
        >
          <h1 className="text-center text-3xl font-black">
            SKY <span className="text-blue-700">SİGORTA</span>
          </h1>
          <p className="text-center text-slate-500">Yönetici girişi</p>
          <Field label="E-posta">
            <input
              className={input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field label="Şifre">
            <input
              className={input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>
          {authError && (
            <p className="rounded bg-red-50 p-3 text-sm text-red-700">
              {authError}
            </p>
          )}
          <button
            disabled={authBusy}
            className={`${btn} w-full bg-blue-700 py-3 text-white`}
          >
            Giriş yap
          </button>
          <button
            type="button"
            onClick={resetPassword}
            disabled={authBusy}
            className="w-full text-sm text-blue-700"
          >
            Şifremi unuttum
          </button>
        </form>
      </main>
    );
  return (
    <>
      <div className="sticky top-0 z-50 flex justify-between border-b bg-white px-4 py-2 text-xs text-slate-600">
        <span>Yönetici: {session.user.email}</span>
        <button
          onClick={() => void supabase.auth.signOut()}
          className="font-semibold"
        >
          Güvenli çıkış
        </button>
      </div>
      <CRM view={view} />
    </>
  );
}
