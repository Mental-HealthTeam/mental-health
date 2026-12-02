import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
    plugins: [react()],

    server: {
        proxy: {
            '^/contact$': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/api': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/media': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/ai': {
                target: 'http://localhost:8001',
                rewrite: (path) => path.replace(/^\/ai/, ''),
            },
        },
    },
})
