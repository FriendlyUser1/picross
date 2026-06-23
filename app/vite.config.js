import { defineConfig } from "vite";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";

dotenv.config({
	path: fileURLToPath(new URL("../.env", import.meta.url)),
	quiet: true,
});

export default defineConfig(() => {
	const backendTarget = `http://localhost:${process.env.BACKEND_PORT || 3000}`;

	return {
		plugins: [react()],
		server: {
			proxy: {
				"/api": {
					target: backendTarget,
					changeOrigin: true,
				},
			},
		},
		preview: {
			proxy: {
				"/api": {
					target: backendTarget,
					changeOrigin: true,
				},
			},
			port: process.env.FRONTEND_PORT || 3000,
		},
	};
});
