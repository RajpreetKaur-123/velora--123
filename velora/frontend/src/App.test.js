import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

jest.mock('./components/router', () => () => <div>Velora routes</div>);

test('renders the Velora home page', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getAllByText(/VELORA/i).length).toBeGreaterThan(0);
});
