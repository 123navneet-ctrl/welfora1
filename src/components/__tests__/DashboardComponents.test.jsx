import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Metric from '../Metric';
import QuickStat from '../QuickStat';
import SchemeCard from '../SchemeCard';
import Empty from '../Empty';
import Footer from '../Footer';
import ErrorBoundary from '../ErrorBoundary';
import Topbar from '../Topbar';
import { WelforaProvider } from '../../context/WelforaContext';

const sampleScheme = {
  id: 1,
  name: 'PM Vidyalakshmi Education Loan',
  category: 'Education',
  color: 'violet',
  match: 90,
  fit: { score: 88, reasons: ['Student match'] },
  description: 'Centralised portal support for eligible higher education loans.',
  deadline: '10 Dec 2026',
};

describe('Dashboard Component Set (Unit & UI Tests)', () => {
  test('Metric renders label, numeric value, and icon container', () => {
    render(<Metric icon={<span data-testid="metric-svg" />} color="violet" value="15" label="Available Schemes" />);

    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('Available Schemes')).toBeInTheDocument();
    expect(screen.getByTestId('metric-svg')).toBeInTheDocument();
  });

  test('QuickStat renders title, number, and fires onClick handler', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(
      <QuickStat
        icon={<span data-testid="quick-svg" />}
        title="Saved Schemes"
        number={3}
        color="mint"
        onClick={handleClick}
      />
    );

    expect(screen.getByText('Saved Schemes')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /saved schemes/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('SchemeCard displays scheme metadata, link to detail route, save toggle, and details button', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    const onOpen = jest.fn();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SchemeCard scheme={sampleScheme} saved={false} onSave={onSave} onOpen={onOpen} />
      </MemoryRouter>
    );

    expect(screen.getByText('PM Vidyalakshmi Education Loan')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
    expect(screen.getByText(/88% potential fit/i)).toBeInTheDocument();
    expect(screen.getByText('10 Dec 2026')).toBeInTheDocument();

    const detailLink = screen.getByRole('link', { name: /view full details/i });
    expect(detailLink).toHaveAttribute('href', '/scheme/1');

    const saveBtn = screen.getByRole('button', { name: /save pm vidyalakshmi education loan/i });
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(saveBtn);
    expect(onSave).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole('button', { name: /^details$/i }));
    expect(onOpen).toHaveBeenCalledWith(sampleScheme);
  });

  test('Empty renders title, description, and action callback', async () => {
    const user = userEvent.setup();
    const onAction = jest.fn();

    render(
      <Empty
        title="No matching schemes"
        text="Try clearing active filters."
        action="Reset filters"
        onAction={onAction}
      />
    );

    expect(screen.getByRole('heading', { name: /no matching schemes/i })).toBeInTheDocument();
    expect(screen.getByText(/try clearing active filters/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('Footer renders helpline numbers, navigation columns, Important Notice, and non-linked social buttons', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText('1800-11-4000')).toBeInTheDocument();
    expect(screen.getByText('14447')).toBeInTheDocument();
    expect(screen.getByText(/important notice:/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /all schemes/i })).toHaveAttribute('href', '/explore');
    expect(screen.getByRole('link', { name: /ask the ai assistant/i })).toHaveAttribute('href', '/chatbot');

    // Social media controls must be plain buttons with no anchor/href links
    const socialGroup = screen.getByRole('group', { name: /social media/i });
    const socialButtons = socialGroup.querySelectorAll('button');
    expect(socialButtons).toHaveLength(5);
    expect(socialGroup.querySelectorAll('a')).toHaveLength(0);

    // Ensure bottom-right tech badge from reference screenshot is NOT included
    expect(screen.queryByText(/java 17 jdbc backend/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/student practical demo/i)).not.toBeInTheDocument();
  });

  test('ErrorBoundary isolates render exceptions and recovers on retry', async () => {
    const user = userEvent.setup();
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    function BuggyWidget({ shouldThrow }) {
      if (shouldThrow) {
        throw new Error('Simulated widget failure');
      }
      return <div>Widget recovered</div>;
    }

    const { rerender } = render(
      <ErrorBoundary>
        <BuggyWidget shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/simulated widget failure/i)).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <BuggyWidget shouldThrow={false} />
      </ErrorBoundary>
    );

    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(screen.getByText('Widget recovered')).toBeInTheDocument();

    spy.mockRestore();
  });

  test('Topbar dropdown menu opens on click and closes on Escape', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WelforaProvider>
          <Topbar />
        </WelforaProvider>
      </MemoryRouter>
    );

    const trigger = screen.getByRole('button', { name: /citizen account menu/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: /citizen quick menu/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /saved & application tracker/i })).toHaveAttribute('href', '/saved');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
