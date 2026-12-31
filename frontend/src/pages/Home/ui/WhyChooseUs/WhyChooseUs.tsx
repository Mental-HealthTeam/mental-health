import { useTranslation } from 'react-i18next'

import { whyChooseUsData } from './whyChooseUs.data.ts'
import { useDispatch } from 'react-redux'
import { openAiChat } from '@/features/ai-chat'

import { PrimaryButton } from '@/shared/ui/Buttons'
import { ArrowIcon } from '@/shared/ui/Icons'
import { SectionIndex } from '@/shared/ui/SectionIndex'

import './WhyChooseUs.scss'

export const WhyChooseUs = () => {
    const { t } = useTranslation('whyChooseUs')
    const dispatch = useDispatch()

    const handleOpenChat = () => {
        dispatch(openAiChat())
    }

    return (
        <section className="why-choose-platform" id="about">
            <div className="container why-choose-platform__container">
                <SectionIndex index={2} className="why-choose-platform__section-index" />

                <div className="why-choose-platform__content">
                    <div className="why-choose-platform__intro">
                        <h2 className="why-choose-platform__title">
                            {t('titleStart')}{' '}
                            <br className="why-choose-platform__title-break--desktop" />
                            {t('titleChoose')}{' '}
                            <br className="why-choose-platform__title-break--stacked" />
                            {t('titleBrand')}{' '}
                            <br className="why-choose-platform__title-break--desktop" />
                            {t('titleHealth')}
                        </h2>
                        <p className="why-choose-platform__description">{t('description')}</p>

                        <PrimaryButton
                            className="why-choose-platform__button"
                            endIcon={<ArrowIcon />}
                            aria-label={t('cta')}
                            onClick={handleOpenChat}
                        >
                            {t('cta')}
                        </PrimaryButton>
                    </div>

                    <ul className="why-choose-platform__list">
                        {whyChooseUsData.map(({ id, labelKey, titleKey, Icon }) => (
                            <li className="why-choose-platform__item" key={id}>
                                <div className="why-choose-platform__item-label">
                                    <Icon
                                        className="why-choose-platform__item-icon"
                                        aria-hidden="true"
                                    />

                                    <span>{t(labelKey)}</span>
                                </div>

                                <h3 className="why-choose-platform__item-title">{t(titleKey)}</h3>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    )
}
