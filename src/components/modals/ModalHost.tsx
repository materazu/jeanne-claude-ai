import { ConfirmModal } from './base'
import { ConsentWizard } from './ConsentWizard'
import { LangConfirmModal } from './LangConfirm'
import { CookieCustomize, CookieReject } from './CookieModals'
import {
  A11yModal,
  BreakModal,
  CertificateModal,
  FootnotesModal,
  GovernanceModal,
  HelpModal,
  LegalModal,
  ModelCardModal,
  ScoreInfoModal,
  StatusModal,
  SurveyModal,
  VoteModal,
} from './InfoModals'
import { ConsultationModal, DpiaModal, EraseModal, ExportModal, InvoiceModal, LegalReviewModal, RedactedModal } from './RightsModals'
import { useEU, type ModalEntry } from '@/store'

function Modal({ m }: { m: ModalEntry }) {
  const p = m.props ?? {}
  switch (m.kind) {
    case 'confirm':
      return <ConfirmModal id={m.id} step={p} />
    case 'consent':
      return <ConsentWizard id={m.id} />
    case 'cookieCustomize':
      return <CookieCustomize id={m.id} />
    case 'cookieReject':
      return <CookieReject id={m.id} />
    case 'dpia':
      return <DpiaModal id={m.id} />
    case 'export':
      return <ExportModal id={m.id} />
    case 'erase':
      return <EraseModal id={m.id} />
    case 'governance':
      return <GovernanceModal id={m.id} />
    case 'legal':
      return <LegalModal id={m.id} doc={p.doc} title={p.title} />
    case 'invoice':
      return <InvoiceModal id={m.id} />
    case 'a11y':
      return <A11yModal id={m.id} />
    case 'help':
      return <HelpModal id={m.id} />
    case 'certificate':
      return <CertificateModal id={m.id} />
    case 'modelCard':
      return <ModelCardModal id={m.id} />
    case 'footnotes':
      return <FootnotesModal id={m.id} />
    case 'vote':
      return <VoteModal id={m.id} project={p.project} />
    case 'break':
      return <BreakModal id={m.id} />
    case 'survey':
      return <SurveyModal id={m.id} />
    case 'status':
      return <StatusModal id={m.id} />
    case 'redacted':
      return <RedactedModal id={m.id} title={p.title} intro={p.intro} />
    case 'consultation':
      return <ConsultationModal id={m.id} title={p.title} />
    case 'legalReview':
      return <LegalReviewModal id={m.id} title={p.title} />
    case 'scoreInfo':
      return <ScoreInfoModal id={m.id} />
    case 'langConfirm':
      return <LangConfirmModal id={m.id} code={p.code} />
  }
}

export function ModalHost() {
  const modals = useEU((s) => s.modals)
  return (
    <>
      {modals.map((m) => (
        <Modal key={m.id} m={m} />
      ))}
    </>
  )
}
