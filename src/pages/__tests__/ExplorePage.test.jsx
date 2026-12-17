import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ExplorePage from '../ExplorePage';
import { WelforaProvider } from '../../context/WelforaContext';
import { useWelforaStore } from '../../store/useWelforaStore';

describe('ExplorePage Search, Filter, Pagination & Infinite Scroll Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    useWelforaStore.getState().loadScenario('default');
    useWelforaStore.setState({
      exploreQuery: '',
      exploreCategory: 'All categories',
      exploreState: 'All states',
    });
  });

  test('filters by category and supports debounced search + reset', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WelforaProvider>
          <ExplorePage />
        </WelforaProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/16 schemes shown/i)).toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/filter by category/i), 'Healthcare');
    expect(screen.getByText(/1 scheme shown/i)).toBeInTheDocument();
    expect(screen.getByText('Ayushman Bharat PM-JAY')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(screen.getByText(/16 schemes shown/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/search schemes/i), 'Vidyalakshmi');
    await waitFor(() => {
      expect(screen.getByText(/1 scheme shown/i)).toBeInTheDocument();
    });
    expect(screen.getByText('PM Vidyalakshmi Education Loan')).toBeInTheDocument();
  });

  test('switches between Pagination and Infinite Scroll browsing modes', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WelforaProvider>
          <ExplorePage />
        </WelforaProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/16 schemes shown/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/showing 1–9 of 16/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /infinite scroll/i }));
    const loadMoreBtn = screen.getByRole('button', { name: /load more schemes \(6 of 16\)/i });
    expect(loadMoreBtn).toBeInTheDocument();

    await user.click(loadMoreBtn);
    expect(screen.getByRole('button', { name: /load more schemes \(12 of 16\)/i })).toBeInTheDocument();
  });
});
