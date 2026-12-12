import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Dashboard from '../Dashboard';
import Layout from '../../components/Layout';
import { WelforaProvider } from '../../context/WelforaContext';
import { useWelforaStore } from '../../store/useWelforaStore';

describe('Dashboard Page Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    useWelforaStore.getState().loadScenario('student');
  });

  test('renders hero, metrics, quick stats, recommendations, deadlines, categories, and how-it-works', async () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WelforaProvider>
          <Dashboard />
        </WelforaProvider>
      </MemoryRouter>
    );

    // Hero section intact
    expect(screen.getByRole('heading', { name: /find\. understand\./i })).toBeInTheDocument();

    // Wait for async scheme catalog load
    await waitFor(() => {
      expect(screen.getAllByText('Available Schemes').length).toBeGreaterThanOrEqual(2);
    });

    expect(screen.getByText(/states & uts covered/i)).toBeInTheDocument();
    expect(screen.getByText('36')).toBeInTheDocument();
    expect(screen.getByText(/scheme categories/i)).toBeInTheDocument();

    // Welcome & personalized student profile
    expect(screen.getByRole('heading', { name: /welcome, aarav sharma/i })).toBeInTheDocument();

    // Lower panels & category tiles
    expect(screen.getByRole('heading', { name: /top recommended for you/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /upcoming deadlines/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /explore by category/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /how welfora works/i })).toBeInTheDocument();
  });

  test('renders persistent footer inside Layout, opens SchemeModal from Dashboard, and recovers from API error', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WelforaProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
            </Route>
          </Routes>
        </WelforaProvider>
      </MemoryRouter>
    );

    // Wait for catalog load
    const firstRecommendation = await screen.findByRole('button', {
      name: /view details for pm vidyalakshmi education loan/i,
    });

    // Global Footer is present on the page with helpline
    expect(screen.getByText('1800-11-4000')).toBeInTheDocument();

    // Clicking a recommended scheme opens SchemeModal dialog
    await user.click(firstRecommendation);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /pm vidyalakshmi education loan/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close scheme details/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Simulated API error banner and retry button recovery
    act(() => {
      useWelforaStore.getState().simulateApiError();
    });
    const retryBtn = await screen.findByRole('button', { name: /retry/i });
    expect(screen.getByRole('alert')).toHaveTextContent(/simulated connection error/i);

    await user.click(retryBtn);
    await waitFor(() => {
      expect(screen.queryByText(/simulated connection error/i)).not.toBeInTheDocument();
    });
  });
});
