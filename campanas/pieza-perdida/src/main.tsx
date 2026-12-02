import { render } from 'preact';
import { App } from './app';
import { CONFIG } from './config';
import './styles.css';

const root = document.getElementById('app');
if (root) render(<App showDemoBadge={CONFIG.showDemoBadge} />, root);
