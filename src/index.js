import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Static pages load this same bundle only when an embedded lab approaches.
const lab = document.querySelector('#lab [data-bundle]');
if (lab) {
  const { subject } = lab.dataset;
  const component = subject === 'Chemistry'
    ? import('./components/lab/Laboratory.jsx')
    : import('./components/lab/Experiments.jsx');
  component.then(({ default: Lab }) => {
    ReactDOM.createRoot(lab).render(<Lab subject={subject} standalone />);
  }).catch(() => {
    lab.textContent = 'The lab couldn’t load. Refresh to try again.';
  });
} else {
  require('./index.css');
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
