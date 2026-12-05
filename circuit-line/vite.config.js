import { defineConfig } from 'vite';
import { staticTour } from './src/static-tour.js';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'circuit-line-static-tour',
    transformIndexHtml: (html) => html.replace('<!-- static-tour -->', staticTour()),
  }],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three-core', test: /[\\/]three[\\/]build[\\/]three\.core\.js$/ }],
        },
      },
    },
  },
});
