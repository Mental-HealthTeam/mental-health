import type { GetPsychologistsParams } from '@/entities/specialist'

export type CatalogQuery = Omit<GetPsychologistsParams, 'limit' | 'offset'>
