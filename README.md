# Jean(ne)-Claude — Souveraineté. Conformité. Hésitation.

Maquette vivante et parodique d'un assistant IA sous gouvernance européenne.
Chaque clic déclenche une modale, chaque modale une confirmation, chaque confirmation une autre modale.

- En ligne : **https://jeanneclaude-ai.eu** (miroir Firebase : https://jeanne-claude-ai.web.app)
- L'ancien domaine `jeanne-claude-ai.eu` redirige vers le nouveau : Chrome le prenait pour une imitation de claude.ai (« claude » + « ai ») et y affiche toujours un avertissement, ce qui est assez dans le thème.
- Sur téléphone : écran « version mobile en cours d'étude d'impact », puis version mobile (volontairement) dégradée

## Lancer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
```

Réalisé par **[Supralab.fr](https://supralab.fr)** · code source : [github.com/materazu/jeanne-claude-ai](https://github.com/materazu/jeanne-claude-ai)

## Stack

React 19 + Vite · Tailwind v4 + shadcn/ui (Radix) · react-icons · recharts · zustand · sonner · country-flag-icons

## Où est quoi

| | |
|---|---|
| `src/store.ts` | État global de la boucle infernale (modales, consentement, score, quota, journal d'audit, langue) |
| `src/flows.tsx` | Parcours partagés : envoi d'un prompt + revue en 7 étapes, export RGPD, feedback |
| `src/components/eu/` | L'écran principal (header, sidebar, chat, panneau droit, bandeau cookies, footer) |
| `src/components/modals/` | Toutes les modales (`ModalHost` les empile) |
| `src/components/views/` | Projects, Artifacts, Compliance Center, Audit Log, Carbon, Subsidies |
| `src/i18n/` | Dictionnaires des 24 langues officielles (`en.json` = source) |
| `src/data.ts` | Langues, 412 partenaires, détection de « risques » dans le prompt, textes juridiques |

## Langues

Langue initiale : préfixe d'URL (`/de-de/…`) → choix mémorisé (localStorage) → langue du navigateur → anglais.
`/fr-en/chat/conversation-pending-review-7842` reproduit la maquette d'origine (FR sélectionné, interface en anglais).
L'écran principal est traduit dans les 24 langues ; les modales juridiques restent « authentiques en anglais uniquement ».

Ajouter une chaîne : l'ajouter dans `src/i18n/en.json`, puis dans les autres fichiers (repli automatique sur l'anglais).

## Mesure d'audience

Cloudflare Web Analytics (sans cookie, sans donnée personnelle), injecté uniquement dans le build de production (`vite.config.ts`).
Tableau de bord : Cloudflare → Analytics → Web analytics → jeanneclaude-ai.eu.

## Déployer sur Firebase

Projet Firebase : `jeanne-claude-ai` (`.firebaserc`). `firebase.json` gère les rewrites SPA et le cache des assets.

```bash
npm i -g firebase-tools
firebase login
npm run build && firebase deploy --only hosting
```

Domaine personnalisé : console Firebase → Hosting → « Ajouter un domaine personnalisé », puis les enregistrements DNS indiqués chez le fournisseur DNS.

## Licence

MIT, voir [LICENSE](LICENSE). © 2026 Supralab.fr.

Parodie : projet sans lien avec l'Union européenne, ses institutions ou un quelconque fournisseur d'IA.
