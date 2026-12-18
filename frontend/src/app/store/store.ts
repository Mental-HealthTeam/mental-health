import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'

import { psychologistsApi } from '@/entities/review/api/psychologistsApi.ts'

import { specialistProfileReducer } from './slices/specialistProfileSlice'
import { authReducer } from './slices/authSlice'
import { authApi } from '@/shared/api/authApi.ts'
import { bookingReducer } from '../../features/book-session/model/bookingSlice.ts'
import { bookingsApi } from '@/features/book-session/api/bookingsApi.ts'
import { reviewsApi } from '@/entities/specialist/api/reviewsApi.ts'
import { aiChatReducer } from '@/features/ai-chat'

export const store = configureStore({
    reducer: {
        aiChat: aiChatReducer,
        auth: authReducer,
        booking: bookingReducer,
        specialistProfile: specialistProfileReducer,
        [psychologistsApi.reducerPath]: psychologistsApi.reducer,
        [authApi.reducerPath]: authApi.reducer,
        [bookingsApi.reducerPath]: bookingsApi.reducer,
        [reviewsApi.reducerPath]: reviewsApi.reducer,
    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(
            psychologistsApi.middleware,
            bookingsApi.middleware,
            authApi.middleware,
            reviewsApi.middleware,
        ),
})

setupListeners(store.dispatch)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
