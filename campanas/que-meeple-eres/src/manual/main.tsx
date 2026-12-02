import { render } from 'preact';
import { Manual } from './Manual';
import '../styles.css';
import './manual.css';

const root = document.getElementById('manual');
if (root) render(<Manual />, root);
