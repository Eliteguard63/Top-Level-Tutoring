import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Static pages load this same bundle only when an embedded lab approaches.
const lab = document.getElementById('calculus-root');
if (lab) {
  import('./components/lab/Experiments.jsx').then(({ default: Experiments }) => {
    ReactDOM.createRoot(lab).render(<Experiments subject="Math" />);
  }).catch(() => {
    lab.textContent = 'The graph couldn’t load. Refresh to try again.';
  });
} else {
  require('./index.css');
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
