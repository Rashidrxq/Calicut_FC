import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({mode}) => ({
  base: '/admin/',
  plugins:[tailwindcss()],
  server:{
    host:'127.0.0.1',port:5174,strictPort:true,
    proxy:mode==='cms-admin'?{'/api':'http://127.0.0.1:3001'}:undefined
  }
}));
