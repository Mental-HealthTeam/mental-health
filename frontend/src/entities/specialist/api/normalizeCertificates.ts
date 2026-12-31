import type { CertificateItem } from '@/entities/specialist/model/specialist.ts'

export const normalizeCertificates = (items?: CertificateItem[] | null): string[] =>
    (items ?? [])
        .map((item) => (typeof item === 'string' ? item : item.title))
        .filter((title) => title.trim() !== '')
