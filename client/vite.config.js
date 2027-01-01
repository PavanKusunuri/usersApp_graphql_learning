import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // During development, forward API calls to the Node server.
    proxy: { '/graphql': `http://localhost:${process.env.PORT || 4000}` },
  },
});
