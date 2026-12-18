import { useTranslation } from 'react-i18next'

import { PrimaryButton } from '@/shared/ui/Buttons'
import { Modal } from '@/shared/ui/Modal'

import './LegalDocumentModal.scss'

export type LegalDocumentKey = 'privacy' | 'cookiePolicy' | 'userAgreement'

type Props = {
    documentKey: LegalDocumentKey
    open: boolean
    onClose: () => void
    onExited: () => void
}

export const LegalDocumentModal = ({ documentKey, open, onClose, onExited }: Props) => {
    const { t } = useTranslation('footer')
    const title = t(`legalDocuments.${documentKey}.title`)
    const paragraphs = t(`legalDocuments.${documentKey}.body`)
        .split('\n\n')
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)

    return (
        <Modal
            open={open}
            title={title}
            closeLabel={t('legalDocuments.close')}
            className="legal-document-modal"
            onClose={onClose}
            onExited={onExited}
        >
            <div
                className="legal-document-modal__body"
                role="region"
                aria-label={title}
                tabIndex={0}
            >
                {documentKey === 'userAgreement' ? (
                    <ol className="legal-document-modal__list">
                        {paragraphs.map((paragraph, index) => (
                            <li key={index}>{paragraph}</li>
                        ))}
                    </ol>
                ) : (
                    paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
                )}
            </div>

            <div className="legal-document-modal__actions">
                <PrimaryButton onClick={onClose}>{t('legalDocuments.understood')}</PrimaryButton>
            </div>
        </Modal>
    )
}
