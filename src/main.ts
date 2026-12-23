import './app.css';
import { mount } from 'svelte';
import App from './ui/App.svelte';
import { installFit } from './ui/scene/fit';

// Legacy screens only: the fit rule sets the art pixel density before the first paint (see src/ui/scene/fit.ts).
installFit();

const target = document.getElementById('app')!;
target.innerHTML = '';
mount(App, { target });
