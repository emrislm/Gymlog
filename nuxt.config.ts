import Material from "@primevue/themes/material";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: "2024-11-01",
	devtools: { enabled: true },
	modules: ["@primevue/nuxt-module", "@vite-pwa/nuxt"],
	primevue: {
		options: {
			theme: {
				preset: Material,
				darkMode: true,
			},
		},
	},
	css: ["~/assets/css/main.css", "~/node_modules/primeicons/primeicons.css"],
	postcss: {
		plugins: {
			tailwindcss: {},
			autoprefixer: {},
		},
	},
	pwa: {
		registerType: "autoUpdate",
		manifest: {
			name: "Gymlog",
			short_name: "Gymlog",
			description: "Track your workouts seamlessly",
			icons: [
				{
					src: "pwa-64x64.png",
					sizes: "64x64",
					type: "image/png",
				},
				{
					src: "pwa-144x144.png",
					sizes: "144x144",
					type: "image/png",
				},
				{
					src: "pwa-192x192.png",
					sizes: "192x192",
					type: "image/png",
				},
				{
					src: "pwa-512x512.png",
					sizes: "512x512",
					type: "image/png",
				},
			],
		},
		workbox: {
			navigateFallback: "/",
		},
		devOptions: {
			enabled: false, // Highly recommended to keep false to prevent hydration errors during dev mode
			type: "module",
		},
	},
});
