import './app.css';
import { mount } from 'svelte';
import { openSound } from './lib/sound';
import App from './ui/App.svelte';

const target = document.getElementById('app')!;
target.innerHTML = '';
openSound();
mount(App, { target });
