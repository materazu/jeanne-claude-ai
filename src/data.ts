import type { TKey } from '@/i18n'

export type Lang = {
  code: string
  flag: string
  name: string
  greeting: string
  country: string
  /** Translation not yet reviewed by a native speaker (real disclaimer, dressed up as a parody one) */
  provisional?: true
}

export const LANGUAGES: Lang[] = [
  { code: 'en', flag: 'GB', name: 'English', greeting: 'Hello', country: 'Ireland & Malta (mostly)' },
  { code: 'fr', flag: 'FR', name: 'Français', greeting: 'Bonjour', country: 'France' },
  { code: 'de', flag: 'DE', name: 'Deutsch', greeting: 'Guten Tag', country: 'Deutschland' },
  { code: 'es', flag: 'ES', name: 'Español', greeting: 'Hola', country: 'España' },
  { code: 'it', flag: 'IT', name: 'Italiano', greeting: 'Buongiorno', country: 'Italia' },
  { code: 'nl', flag: 'NL', name: 'Nederlands', greeting: 'Goedendag', country: 'Nederland' },
  { code: 'pl', flag: 'PL', name: 'Polski', greeting: 'Dzień dobry', country: 'Polska' },
  { code: 'pt', flag: 'PT', name: 'Português', greeting: 'Olá', country: 'Portugal' },
  { code: 'ro', flag: 'RO', name: 'Română', greeting: 'Bună ziua', country: 'România' },
  { code: 'el', flag: 'GR', name: 'Ελληνικά', greeting: 'Γεια σας', country: 'Ελλάδα' },
  { code: 'cs', flag: 'CZ', name: 'Čeština', greeting: 'Dobrý den', country: 'Česko' },
  { code: 'hu', flag: 'HU', name: 'Magyar', greeting: 'Jó napot', country: 'Magyarország' },
  { code: 'sv', flag: 'SE', name: 'Svenska', greeting: 'Hej', country: 'Sverige' },
  { code: 'da', flag: 'DK', name: 'Dansk', greeting: 'Goddag', country: 'Danmark' },
  { code: 'fi', flag: 'FI', name: 'Suomi', greeting: 'Hyvää päivää', country: 'Suomi', provisional: true },
  { code: 'sk', flag: 'SK', name: 'Slovenčina', greeting: 'Dobrý deň', country: 'Slovensko' },
  { code: 'sl', flag: 'SI', name: 'Slovenščina', greeting: 'Dober dan', country: 'Slovenija' },
  { code: 'hr', flag: 'HR', name: 'Hrvatski', greeting: 'Dobar dan', country: 'Hrvatska' },
  { code: 'bg', flag: 'BG', name: 'Български', greeting: 'Здравейте', country: 'България' },
  { code: 'et', flag: 'EE', name: 'Eesti', greeting: 'Tere', country: 'Eesti', provisional: true },
  { code: 'lv', flag: 'LV', name: 'Latviešu', greeting: 'Labdien', country: 'Latvija', provisional: true },
  { code: 'lt', flag: 'LT', name: 'Lietuvių', greeting: 'Laba diena', country: 'Lietuva' },
  { code: 'mt', flag: 'MT', name: 'Malti', greeting: 'Bonġu', country: 'Malta', provisional: true },
  { code: 'ga', flag: 'IE', name: 'Gaeilge', greeting: 'Dia duit', country: 'Éire', provisional: true },
]

export const isProvisional = (code: string) => !!LANGUAGES.find((l) => l.code === code)?.provisional

export const MEMBER_STATES = [
  ['AT', 'Austria'], ['BE', 'Belgium'], ['BG', 'Bulgaria'], ['HR', 'Croatia'], ['CY', 'Cyprus'],
  ['CZ', 'Czechia'], ['DK', 'Denmark'], ['EE', 'Estonia'], ['FI', 'Finland'], ['FR', 'France'],
  ['DE', 'Germany'], ['GR', 'Greece'], ['HU', 'Hungary'], ['IE', 'Ireland'], ['IT', 'Italy'],
  ['LV', 'Latvia'], ['LT', 'Lithuania'], ['LU', 'Luxembourg'], ['MT', 'Malta'], ['NL', 'Netherlands'],
  ['PL', 'Poland'], ['PT', 'Portugal'], ['RO', 'Romania'], ['SK', 'Slovakia'], ['SI', 'Slovenia'],
  ['ES', 'Spain'], ['SE', 'Sweden'],
] as const

/* ------------------------------------------------------------------ */
/* 412 trusted regulatory partners                                     */
/* ------------------------------------------------------------------ */

const P_PREFIX = [
  'Bundesamt für', 'Agence nationale de', 'Autorità garante per', 'Agencia Española de', 'Urząd ds.',
  'Office for', 'Directorate-General for', 'Commissie voor', 'Observatoire européen de', 'Comité consultatif sur',
  'Instituto Nacional de', 'Rada ds.', 'Haut conseil à', 'Inspectoratul pentru', 'Ufficio centrale per',
]
const P_SUBJECT = [
  'Keksaufsicht', 'la Protection des Croissants', 'la Vigilanza Algoritmica', 'Cookie Harmonisation',
  'Prompt Standardisation', 'Data Minimisation Maximisation', 'Interoperable Hesitation', 'la Souveraineté Numérique',
  'Paperwork Continuity', 'Consent Lifecycle Management', 'la Simplification Administrative', 'Formulare und Vordrucke',
  'Stamp & Seal Interoperability', 'Retroactive Transparency', 'la Pause Réglementaire', 'Digital Wellbeing of Servers',
  'Annex Proliferation', 'Committee Coordination Committees', 'Harmonised Uncertainty', 'Fax Modernisation',
]
const P_PURPOSE = [
  'Ensuring compliance with compliance',
  'Measuring hesitation latency',
  'Cross-border consent reconciliation',
  'Archiving your prompts in triplicate',
  'Translating your cookies into 24 languages',
  'Auditing the auditors',
  'Statistical sovereignty analysis',
  'Legitimate interest in your legitimate interests',
]
const FLAGS = ['FR', 'DE', 'IT', 'ES', 'PL', 'NL', 'BE', 'LU', 'AT', 'RO', 'PT', 'SE', 'IE', 'GR', 'CZ', 'HU', 'DK', 'FI', 'MT', 'CY']

export type Partner = { id: number; name: string; flag: string; purpose: string; retention: string }

export const PARTNERS: Partner[] = Array.from({ length: 412 }, (_, i) => ({
  id: i + 1,
  name: `${P_PREFIX[(i * 7) % P_PREFIX.length]} ${P_SUBJECT[(i * 13 + 3) % P_SUBJECT.length]}`,
  flag: FLAGS[(i * 3) % FLAGS.length],
  purpose: P_PURPOSE[(i * 5) % P_PURPOSE.length],
  retention: `${((i * 17) % 47) + 3} years`,
}))

/* ------------------------------------------------------------------ */
/* Prompt risk detection                                               */
/* ------------------------------------------------------------------ */

export type Flag = { key: TKey; article: string; level: 'limited' | 'high' | 'unacceptable' }

const RULES: [RegExp, Flag][] = [
  [/\bemail|e-mail|courriel|mail\b/i, { key: 'flag.email', article: 'GDPR Art. 4(1)', level: 'limited' }],
  [/@/, { key: 'flag.at', article: 'GDPR Art. 9 (probably)', level: 'high' }],
  [/champagne/i, { key: 'flag.pdo', article: 'Reg. (EU) 1308/2013', level: 'high' }],
  [/\bfeta|roquefort|parmesan|parmigiano|prosciutto/i, { key: 'flag.pdo', article: 'Reg. (EU) 1151/2012', level: 'high' }],
  [/cookie/i, { key: 'flag.cookie', article: 'ePrivacy Dir. Art. 5(3)', level: 'limited' }],
  [/croissant|baguette|pain au chocolat|chocolatine/i, { key: 'flag.pastry', article: 'Comité d\'éthique numérique', level: 'high' }],
  [/visage|face|recogni|reconnaissance/i, { key: 'flag.biometric', article: 'AI Act Art. 5 — PROHIBITED', level: 'unacceptable' }],
  [/emotion|émotion|feel|sentiment/i, { key: 'flag.emotion', article: 'AI Act Art. 5(1)(f)', level: 'unacceptable' }],
  [/\b(usa|us|america|google|openai|amazon|meta|microsoft)\b/i, { key: 'flag.transfer', article: 'Schrems II (C-311/18)', level: 'high' }],
  [/brexit|london|uk\b|royaume-uni/i, { key: 'flag.formerMs', article: 'Withdrawal Agreement 2019/C 384 I/01', level: 'limited' }],
  [/urgent|asap|vite|quickly|rapidement|now\b|maintenant/i, { key: 'flag.urgency', article: 'Reg. 1182/71 (time limits)', level: 'limited' }],
  [/banan/i, { key: 'flag.banana', article: 'Reg. (EC) 2257/94', level: 'high' }],
  [/bitcoin|crypto|nft|token/i, { key: 'flag.crypto', article: 'MiCA Reg. (EU) 2023/1114', level: 'high' }],
  [/help|aide|aider|assist/i, { key: 'flag.help', article: 'AI Act Annex III(4)(b)', level: 'limited' }],
  [/money|argent|price|prix|€|\$/i, { key: 'flag.money', article: 'PSD2 Dir. (EU) 2015/2366', level: 'limited' }],
  [/\bai\b|\bia\b|intelligence/i, { key: 'flag.ai', article: 'AI Act Art. 3(1)', level: 'limited' }],
]

export const detectFlags = (text: string): Flag[] => RULES.filter(([re]) => re.test(text)).map(([, f]) => f)

export const riskLevel = (flags: Flag[]) => {
  if (flags.some((f) => f.level === 'unacceptable')) return { key: 'risk.unacceptable' as TKey, color: 'bg-red-600 text-white' }
  if (flags.some((f) => f.level === 'high')) return { key: 'risk.high' as TKey, color: 'bg-red-100 text-red-700' }
  if (flags.length) return { key: 'risk.limited' as TKey, color: 'bg-amber-100 text-amber-800' }
  return { key: 'risk.minimal' as TKey, color: 'bg-emerald-100 text-emerald-700' }
}

/* ------------------------------------------------------------------ */
/* Assistant answers (after review)                                    */
/* ------------------------------------------------------------------ */

/** Answers live in the i18n dictionaries (answer.0 … answer.9) */
export const ANSWER_COUNT = 10

/* ------------------------------------------------------------------ */
/* Review pipeline                                                     */
/* ------------------------------------------------------------------ */

export const REVIEW_STEPS = [
  { label: 'Prompt received & timestamped', detail: 'Qualified timestamp (eIDAS Art. 42)' },
  { label: 'Pseudonymisation of your prompt', detail: 'Your name is now "Data Subject #48213"' },
  { label: 'Translation into 24 official languages', detail: 'Maltese version under linguistic review' },
  { label: 'Risk classification (AI Act Annex III)', detail: 'Classified: High Risk (precautionary principle)' },
  { label: 'Pre-flight check by CNIL, BfDI, AEPD, Garante', detail: 'Garante requested clarifications — resolved by the Belgian presidency' },
  { label: "Comité d'éthique numérique", detail: 'Quorum reached after 3rd coffee break' },
  { label: 'Human oversight sign-off (Art. 14)', detail: 'Signed in blue ink, scanned, printed, re-scanned' },
]

/* ------------------------------------------------------------------ */
/* Misc copy                                                           */
/* ------------------------------------------------------------------ */

export const NOTIFICATIONS = [
  { title: 'Your consent from 09:11 has expired', body: 'Please renew it to continue being informed that it expired.', time: '2 min ago' },
  { title: 'New regulation in force', body: 'Directive (EU) 2026/0001 on the harmonisation of directives.', time: '14 min ago' },
  { title: 'CNIL acknowledged receipt', body: '…of your acknowledgement of their acknowledgement.', time: '1 h ago' },
  { title: 'Terms of Service updated (v47.2)', body: 'Changes: replaced "shall" with "shall" (consistency).', time: '3 h ago' },
  { title: 'Your DPIA was escalated', body: 'Escalated to the DPIA review board review board.', time: 'Yesterday' },
  { title: 'Reminder: mandatory GDPR training', body: 'Module 14/96: "Saying hello lawfully".', time: 'Yesterday' },
  { title: 'Cookie partners updated', body: '7 partners added, 0 removed. Total: 412 (Q4 target: 500).', time: '2d ago' },
]

export const LEGAL_DOCS: Record<string, { title: string; pages: number }> = {
  legal: { title: 'Legal Notice (Mentions légales)', pages: 312 },
  terms: { title: 'Terms of Service — v47.2 (consolidated)', pages: 1184 },
  privacy: { title: 'Privacy Policy (24 language versions, all authentic)', pages: 846 },
  cookies: { title: 'Cookie Policy & List of 412 Trusted Partners', pages: 2071 },
  transparency: { title: 'Transparency Report on the Transparency Report', pages: 97 },
  sitemap: { title: 'Sitemap (certified copy)', pages: 43 },
  dsa: { title: 'DSA Compliance Report — H2 2026', pages: 529 },
}

export const LEGAL_CLAUSES = [
  'Without prejudice to the provisions of the foregoing paragraph, and notwithstanding any provision to the contrary, the User acknowledges that the acknowledgement referred to in Article 4(2)(b)(iii) shall itself be acknowledged.',
  'For the purposes of this Section, "Prompt" means any sequence of characters, whether or not intelligible, submitted by a natural person, a legal person, or a person who is neither natural nor legal but nonetheless present.',
  'The Service shall be provided on a best-hesitation basis. Jean(ne)-Claude EU SA shall not be liable for answers it has refrained from giving, nor for answers it may have given had it not refrained.',
  'Any dispute arising from the present Terms shall be submitted to the competent courts of Luxembourg, subject to prior mandatory mediation, conciliation, arbitration and a reflection period of six (6) months.',
  'The User may withdraw consent at any time. Withdrawal of consent shall not affect the lawfulness of processing based on consent before its withdrawal, nor the processing of the withdrawal itself.',
  'Cookies are small text files. Croissants are small pastry items. Neither shall be confused with the other for the purposes of Directive 2002/58/EC, save where the context otherwise requires.',
  'The present Terms are drawn up in twenty-four (24) language versions, each being equally authentic. In case of discrepancy, all versions shall prevail simultaneously.',
  'Jean(ne)-Claude EU SA reserves the right to amend these Terms. Users will be notified of amendments by means of an amendment to these Terms.',
  'This clause intentionally left blank pursuant to Art. 5(1)(c) GDPR (data minimisation).',
]

export const FOOTNOTES = Array.from({ length: 47 }, (_, i) => {
  const base = [
    'See Regulation (EU) 2024/1689, Art. 50(1).',
    'This disclosure is itself an AI-generated disclosure, see footnote 1.',
    'Translation certified by sworn translator #2291 (Maltese pending).',
    'Not to be confused with Regulation (EU) 2024/1698, which is unrelated but similarly numbered.',
    'The term "assist" is used here in a non-binding, purely indicative sense.',
    'Cf. Opinion 03/2026 of the EDPB on the opinion of the EDPS on opinions.',
    'Footnote reserved for future harmonisation.',
    'See also footnote 12, which refers back to this footnote.',
  ]
  return base[i % base.length]
})

export const SURVEY_QUESTIONS = [
  'How satisfied are you with the speed at which we did not answer you?',
  'How likely are you to recommend Jean(ne)-Claude to a fellow Data Subject?',
  'Did you feel sufficiently informed about being informed?',
]

export const STATUS_SERVICES = [
  { name: 'Consent collection', status: 'Operational', ok: true },
  { name: 'Cookie banner', status: 'Operational (very)', ok: true },
  { name: 'Paperwork generation', status: 'Operational — high load', ok: true },
  { name: 'Audit logging', status: 'Operational — logging this page view', ok: true },
  { name: 'Translation into 24 languages', status: 'Degraded (Maltese)', ok: false },
  { name: 'Answer generation', status: 'Suspended pending review', ok: false },
  { name: 'Common sense', status: 'Not in scope of the regulation', ok: false },
]
