import classNames from 'classnames'
import { LearnIcon } from '@/shared/ui/Icons/WhyChoosePlatform'
import { SectionLabel } from '@/shared/ui/SectionLabel'
import './EducationCard.scss'
import { useTranslation } from 'react-i18next'

type Props = {
    className?: string
    certificates?: string[]
}

export const EducationCard = ({ className, certificates }: Props) => {
    const { t } = useTranslation('specialistProfile')

    return (
        <section
            className={classNames('education-card', className)}
            aria-labelledby="education-title"
        >
            <SectionLabel className="education-card__section-label" startIcon={<LearnIcon />}>
                {t('education.title')}
            </SectionLabel>
            {!certificates || certificates.length === 0 ? (
                <p className="education-card__text-no-education">{t('education.empty')}</p>
            ) : (
                <ul className="education-card__list">
                    {certificates.map((item, i) => (
                        <li className="education-card__item" key={`${item}--${i}`}>
                            {item}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
