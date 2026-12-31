import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { OutlineButton, PrimaryButton } from '@/shared/ui/Buttons'
import { AvatarFallbackIcon } from '@/shared/ui/Icons'

import './SpecialistAvatarField.scss'
import { AVATAR_ACCEPT, useAvatar } from '@/features/edit-avatar'

type Props = {
    avatar: ReturnType<typeof useAvatar>
}

export const SpecialistAvatarField = ({ avatar }: Props) => {
    const { t } = useTranslation('specialistProfileSettings')
    const errorId = useId()
    const fileInputRef = useRef<HTMLInputElement>(null)

    return (
        <div className="specialist-profile-form__avatar" aria-busy={avatar.isValidating}>
            <div className="specialist-profile-form__photo">
                {avatar.imageSrc ? (
                    <img
                        key={avatar.imageSrc}
                        src={avatar.imageSrc}
                        alt=""
                        onError={avatar.handleImageError}
                    />
                ) : (
                    <AvatarFallbackIcon />
                )}
            </div>

            <input
                ref={fileInputRef}
                className="specialist-profile-form__file"
                type="file"
                accept={AVATAR_ACCEPT}
                disabled={avatar.isValidating}
                aria-label={t('addPhoto')}
                aria-invalid={Boolean(avatar.error)}
                aria-describedby={avatar.error ? errorId : undefined}
                onChange={(event) => void avatar.handleChange(event)}
            />

            <div className="specialist-profile-form__photo-actions">
                <PrimaryButton
                    type="button"
                    fullWidth
                    disabled={avatar.isValidating}
                    onClick={() => fileInputRef.current?.click()}
                >
                    {avatar.hasAvatar ? t('changePhoto') : t('addPhoto')}
                </PrimaryButton>

                {avatar.hasAvatar && (
                    <OutlineButton type="button" fullWidth onClick={avatar.handleRemove}>
                        {t('deletePhoto')}
                    </OutlineButton>
                )}
            </div>

            {avatar.error && (
                <p className="specialist-profile-form__error" id={errorId} role="alert">
                    {t(`errors.${avatar.error}`)}
                </p>
            )}
        </div>
    )
}
