// main.jsx
// Starting point: picks which page to show from the address in the browser.
//   /stableford -> the Stableford page
//   anything else -> the scorecard
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import StablefordPage from './StablefordPage.jsx';
import './styles.css';

const isStableford = window.location.pathname.startsWith('/stableford');

createRoot(document.getElementById('root')).render(
  <React.StrictMode>{isStableford ? <StablefordPage /> : <App />}</React.StrictMode>
);
