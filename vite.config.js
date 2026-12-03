import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' 덕분에 GitHub Pages의 어떤 저장소 주소(/repo-name/)에서도 그대로 동작합니다.
export default defineConfig({
  plugins: [react()],
  base: './',
});
