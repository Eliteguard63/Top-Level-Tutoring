import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Static pages load this same bundle only when an embedded lab approaches.
const lab = document.querySelector('#calculus-root, #chemistry-root');
if (lab) {
  const chemistry = lab.id === 'chemistry-root';
  const component = chemistry
    ? import('./components/lab/Laboratory.jsx')
    : import('./components/lab/Experiments.jsx');
  component.then(({ default: Lab }) => {
    ReactDOM.createRoot(lab).render(<Lab subject={chemistry ? "Chemistry" : "Math"} standalone />);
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
