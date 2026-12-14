import { defineConfig } from 'vite';

// base './' -> rutas relativas, funciona en GitHub Pages bajo /repo/
export default defineConfig({
    base: './',
    build: {
        outDir: 'docs',
        emptyOutDir: true,
        target: 'es2020',
    },
});
