import { createElement, Fragment, type ReactNode } from 'react'
import { eu, useEU } from '@/store'
import en from './en.json'

export type TKey = keyof typeof en
type Dict = Partial<Record<TKey, string>>

const modules = import.meta.glob<{ default: Dict }>('./*.json', { eager: true })
const DICTS: Record<string, Dict> = Object.fromEntries(
  Object.entries(modules).map(([path, mod]) => [path.replace(/^\.\/|\.json$/g, ''), mod.default]),
)

export function translate(lang: string, key: TKey, vars?: Record<string, string | number>) {
  let s: string = DICTS[lang]?.[key] ?? en[key] ?? key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

/** Hook: re-renders on interface language change */
export function useT() {
  const ui = useEU((s) => s.uiLang)
  return (key: TKey, vars?: Record<string, string | number>) => translate(ui, key, vars)
}

/** Imperative (outside React) */
export const t = (key: TKey, vars?: Record<string, string | number>) => translate(eu().uiLang, key, vars)

/** Renders "text [link text] text" with the bracketed part passed to `link` */
export function rich(str: string, link: (text: string) => ReactNode) {
  const parts = str.split(/(?<!\[)\[([^[\]]+)\](?!\])/)
  return createElement(
    Fragment,
    null,
    ...parts.map((p, i) => (i % 2 ? createElement(Fragment, { key: i }, link(p)) : p)),
  )
}

export const hasKey = (key: string): key is TKey => key in en
