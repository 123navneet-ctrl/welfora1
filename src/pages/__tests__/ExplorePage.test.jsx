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
      expect(screen.getByText(/15 schemes shown/i)).toBeInTheDocument();
    });

    // Category filter
    await user.selectOptions(screen.getByLabelText(/filter by category/i), 'Healthcare');
    expect(screen.getByText(/1 scheme shown/i)).toBeInTheDocument();
    expect(screen.getByText('Ayushman Bharat PM-JAY')).toBeInTheDocument();

    // Reset filters restores all schemes
    await user.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(screen.getByText(/15 schemes shown/i)).toBeInTheDocument();

    // Debounced search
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
      expect(screen.getByText(/15 schemes shown/i)).toBeInTheDocument();
    });

    // Pagination visible by default (9 per page)
    expect(screen.getByText(/showing 1–9 of 15/i)).toBeInTheDocument();

    // Switch to Infinite Scroll (starts at 6 and expands on click/intersection)
    await user.click(screen.getByRole('button', { name: /infinite scroll/i }));
    const loadMoreBtn = screen.getByRole('button', { name: /load more schemes \(6 of 15\)/i });
    expect(loadMoreBtn).toBeInTheDocument();

    await user.click(loadMoreBtn);
    expect(screen.getByRole('button', { name: /load more schemes \(12 of 15\)/i })).toBeInTheDocument();
  });
});
