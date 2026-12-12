import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SavedSchemesPage from '../SavedSchemesPage';
import { WelforaProvider } from '../../context/WelforaContext';
import { useWelforaStore } from '../../store/useWelforaStore';

describe('SavedSchemesPage CRUD Application Tracker Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    useWelforaStore.getState().loadScenario('clean');
    useWelforaStore.setState({ saved: [1] });
  });

  test('supports full Create, Read, Update, and Delete workflow in Application Tracker tab', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WelforaProvider>
          <SavedSchemesPage />
        </WelforaProvider>
      </MemoryRouter>
    );

    // Saved tab displays saved scheme
    expect(screen.getByRole('tab', { name: /saved schemes \(1\)/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('PM Vidyalakshmi Education Loan')).toBeInTheDocument();

    // Switch to Application Tracker tab (initially empty)
    await user.click(screen.getByRole('tab', { name: /application tracker \(0\)/i }));
    expect(screen.getByRole('heading', { name: /no applications tracked yet/i })).toBeInTheDocument();

    // CREATE: Track a scheme using the selector + button
    const trackSelect = screen.getByLabelText(/select scheme to track/i);
    await user.selectOptions(trackSelect, '1');
    await user.click(screen.getByRole('button', { name: /\+ track scheme/i }));

    // READ: Application card and initial progress appear
    expect(screen.getByRole('tab', { name: /application tracker \(1\)/i })).toBeInTheDocument();
    const card = screen.getByRole('article');
    expect(within(card).getByText('PM Vidyalakshmi Education Loan')).toBeInTheDocument();
    expect(within(card).getByText(/0 of 5 documents ready \(0%\)/i)).toBeInTheDocument();

    // UPDATE: Change application status, check a document, and save a note
    const statusSelect = within(card).getByLabelText(/application status for pm vidyalakshmi education loan/i);
    await user.selectOptions(statusSelect, 'Submitted');
    expect(within(card).getByText('Submitted', { selector: '.status-pill' })).toBeInTheDocument();

    const firstCheckbox = within(card).getAllByRole('checkbox')[0];
    await user.click(firstCheckbox);
    expect(within(card).getByText(/1 of 5 documents ready \(20%\)/i)).toBeInTheDocument();

    const noteInput = within(card).getByLabelText(/application note for pm vidyalakshmi education loan/i);
    await user.type(noteInput, 'Uploaded admission letter');
    await user.click(within(card).getByRole('button', { name: /save note/i }));
    expect(useWelforaStore.getState().applicationNotes[1]).toBe('Uploaded admission letter');

    // DELETE: Remove the tracked application
    await user.click(within(card).getByRole('button', { name: /remove pm vidyalakshmi education loan from tracker/i }));
    expect(screen.getByRole('heading', { name: /no applications tracked yet/i })).toBeInTheDocument();
  });
});
