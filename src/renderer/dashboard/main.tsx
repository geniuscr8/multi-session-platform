import { render } from 'preact';
import '../shared/theme.css';
import './styles/dashboard.css';
import { App } from './App.js';

const root = document.getElementById('root');
if (root !== null) {
  render(<App />, root);
}
