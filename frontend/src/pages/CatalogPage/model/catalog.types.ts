import type { GetPsychologistsParams } from '../../../entities/specialist/modal/psychologist.ts'

export type CatalogQuery = Omit<GetPsychologistsParams, 'limit' | 'offset'>
