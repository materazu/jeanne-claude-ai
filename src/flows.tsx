/* Shared "infernal loop" flows used from several places */
import { toast } from 'sonner'
import { ANSWER_COUNT, REVIEW_STEPS } from '@/data'
import { t } from '@/i18n'
import { eu, nextMsgId, now, ref, sleep, type ReviewStep } from '@/store'

export function requireConsent(reason = 'Sending a message requires consent') {
  const s = eu()
  s.set((st) => ({ consentToast: true, consentShake: st.consentShake + 1 }))
  toast.error(reason, { description: 'Please use the consent notice below the prompt field.' })
  s.log('Attempted action without valid consent', 'GDPR Art. 7(1)')
}

export async function submitPrompt(text: string) {
  const s = eu()
  if (s.reviewing) {
    toast.warning('A review is already in progress', {
      description: 'Parallel processing of prompts requires a separate DPIA (Art. 35 GDPR).',
    })
    return false
  }
  if (s.promptsLeft <= 0) {
    s.confirm({
      title: 'Daily prompt allowance exhausted',
      icon: 'clock',
      body: (
        <>
          You have used your 5 daily prompts (Directive 2024/0204 on Reasonable AI Use).
          <br />
          <br />
          You may apply for an <b>exceptional additional prompt allowance</b> using Form AI-P/7. Processing time: 45 days.
        </>
      ),
      confirmLabel: 'Apply via Subsidies',
      onConfirm: () => eu().setView('subsidies'),
    })
    return false
  }
  if (!s.consent) {
    requireConsent()
    return false
  }

  const time = now()
  const userId = nextMsgId()
  const reviewId = nextMsgId()
  const reviewRef = ref('REV')
  const steps: ReviewStep[] = REVIEW_STEPS.map((_, i) => ({ i, state: 'todo' }))

  s.set((st) => ({ consent: false, consentId: null, reviewing: true, promptsLeft: st.promptsLeft - 1 }))
  s.log(`Prompt submitted: "${text.slice(0, 60)}${text.length > 60 ? '…' : ''}"`, 'AI Act Art. 12 (record-keeping)')
  s.log(`Single-use consent consumed`, 'GDPR Art. 7(3)')
  s.addMessage({ id: userId, role: 'user', text, time, status: 'pending' })
  s.addMessage({ id: reviewId, role: 'review', time, ref: reviewRef, steps })

  for (let i = 0; i < steps.length; i++) {
    steps[i] = { ...steps[i], state: 'doing' }
    eu().updateMessage(reviewId, { steps: [...steps] } as never)
    await sleep(900 + Math.random() * 1100)
    steps[i] = { ...steps[i], state: i === 4 ? 'warn' : 'done' }
    eu().updateMessage(reviewId, { steps: [...steps] } as never)
    eu().log(`Review step completed: ${REVIEW_STEPS[i].label}`, 'AI Act Art. 14 (human oversight)')
  }
  await sleep(700)

  eu().updateMessage(userId, { status: 'read' } as never)
  const word = (text.split(/\s+/).find((w) => w.length > 4) ?? 'hello').replace(/[^\p{L}]/gu, '')
  eu().addMessage({ id: nextMsgId(), role: 'assistant', answer: Math.floor(Math.random() * ANSWER_COUNT), word, time: now() })
  eu().set({ reviewing: false })
  eu().bumpScore(+0.4)
  eu().log(`Response delivered after review ${reviewRef}`, 'AI Act Art. 50 (transparency)')

  setTimeout(() => {
    eu().set((st) => ({ consentToast: true, consentShake: st.consentShake + 1 }))
    toast.info(t('toast.consentExpired'), { description: t('toast.consentExpired.desc') })
  }, 2500)
  return true
}

export function feedback(kind: 'up' | 'down') {
  eu().chain([
    {
      title: 'Submit feedback?',
      icon: 'law',
      body: (
        <>
          Your {kind === 'up' ? 'positive' : 'negative'} feedback constitutes an <b>opinion</b>, which may reveal your
          philosophical beliefs — a special category of personal data (Art. 9 GDPR).
        </>
      ),
      checkbox: 'I explicitly consent to the processing of my opinion about this answer',
      confirmLabel: 'Submit opinion',
    },
    {
      title: 'Feedback anonymised',
      icon: 'success',
      body: `To protect your privacy, your feedback has been anonymised to "neutral" (${kind === 'up' ? '👍' : '👎'} → 😐). Thank you!`,
      confirmLabel: 'Thanks',
      cancelLabel: null,
    },
  ])
}

export function exportRequest() {
  eu().chain(
    [
      {
        title: 'Confirm export request',
        icon: 'info',
        body: 'You are about to exercise your right to data portability (Art. 20 GDPR). Please confirm your request.',
        confirmLabel: 'Confirm',
      },
      {
        title: 'Confirm your confirmation',
        icon: 'warning',
        body: 'For your security, please confirm that you confirmed the export request above.',
        checkbox: 'I confirm that I confirmed',
        confirmLabel: 'Confirm confirmation',
      },
      {
        title: 'Identity verification',
        icon: 'law',
        body: (
          <>
            To prevent unauthorised disclosure, please send a <b>certified copy</b> of a valid identity document, apostilled
            under the Hague Convention of 5 October 1961, to:
            <div className="mt-2 rounded-md border bg-muted/50 p-2 font-mono text-[12px]">
              Jean(ne)-Claude EU SA — Service des Droits des Personnes
              <br />
              Bureau 4.12B, Rue de la Loi 200
              <br />
              1049 Bruxelles, Belgique
            </div>
          </>
        ),
        confirmLabel: "I'll go to the post office",
      },
    ],
    () => {
      const r = ref('EXP')
      eu().log(`Data export request ${r} registered`, 'GDPR Art. 20')
      toast.success(`Export request ${r} registered`, {
        description: 'Delivery within 30 days (extendable by 60 days under Art. 12(3)), on CD-ROM.',
      })
      eu().setCard('export', false)
      setTimeout(() => eu().setCard('export', true), 40000)
    },
  )
}
