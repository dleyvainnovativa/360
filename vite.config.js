import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/scss/app.scss', 'resources/js/app.js',
                'resources/js/script.js', 'resources/js/navigate.js', 'resources/js/hotspots.js', 'resources/js/add.js',
                'resources/css/style.css', 'resources/js/buttons.js'
            ],
            refresh: true,
        }),
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
