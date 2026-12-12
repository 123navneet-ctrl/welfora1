import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthScreen from '../AuthScreen';

describe('AuthScreen (Login & Sign Up) UI and Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders Sign Up mode by default with accessible fields and helpline info', () => {
    render(<AuthScreen onComplete={jest.fn()} />);

    expect(screen.getByRole('heading', { name: /create your account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/age/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/state \/ ut/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByText(/helpline: 1800-11-4000/i)).toBeInTheDocument();
  });

  test('switches cleanly between Sign Up and Log In tabs', async () => {
    const user = userEvent.setup();
    render(<AuthScreen onComplete={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: /^log in$/i }));
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/confirm password/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in →/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^sign up$/i }));
    expect(screen.getByRole('heading', { name: /create your account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
  });

  test('shows validation errors on empty Sign Up submission and blocks onComplete', async () => {
    const user = userEvent.setup();
    const onComplete = jest.fn();
    render(<AuthScreen onComplete={onComplete} />);

    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/age is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/^password is required\.$/i)).toBeInTheDocument();
    expect(screen.getByText(/^confirm password is required\.$/i)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
  });

  test('validates email format, password strength, and password confirmation match', async () => {
    const user = userEvent.setup();
    render(<AuthScreen onComplete={jest.fn()} />);

    const emailInput = screen.getByLabelText(/email address/i);
    await user.type(emailInput, 'not-an-email');
    await user.tab();
    expect(await screen.findByText(/please enter a valid email address/i)).toBeInTheDocument();

    const passwordInput = screen.getByLabelText(/^password/i);
    await user.type(passwordInput, 'weak');
    await user.tab();
    expect(await screen.findByText(/password must be at least 8 characters/i)).toBeInTheDocument();

    await user.clear(passwordInput);
    await user.type(passwordInput, 'Welfora2026');

    const confirmInput = screen.getByLabelText(/confirm password/i);
    await user.type(confirmInput, 'Different2026');
    await user.tab();
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
  });

  test('toggles password visibility with accessible Show/Hide button', async () => {
    const user = userEvent.setup();
    render(<AuthScreen onComplete={jest.fn()} />);

    const passwordInput = screen.getByLabelText(/^password/i);
    const toggleBtn = screen.getAllByRole('button', { name: /show password/i })[0];

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
    expect(toggleBtn).toHaveAttribute('aria-label', 'Hide password');
  });

  test('completes Sign Up, stores account in localStorage, and prevents duplicate email', async () => {
    const user = userEvent.setup();
    const onComplete = jest.fn();
    const { unmount } = render(<AuthScreen onComplete={onComplete} />);

    await user.type(screen.getByLabelText(/full name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/age/i), '21');
    await user.type(screen.getByLabelText(/email address/i), 'Aarav@Example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Welfora2026');
    await user.type(screen.getByLabelText(/confirm password/i), 'Welfora2026');

    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledWith({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        profile: expect.objectContaining({
          age: '21',
          state: 'Punjab',
          occupation: 'Student',
        }),
      });
    });

    const stored = JSON.parse(localStorage.getItem('welfora-demo-accounts') || '{}');
    expect(stored['aarav@example.com']).toBeDefined();

    // Remount to verify duplicate account rejection
    unmount();
    const secondComplete = jest.fn();
    render(<AuthScreen onComplete={secondComplete} />);

    await user.type(screen.getByLabelText(/full name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/age/i), '21');
    await user.type(screen.getByLabelText(/email address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Welfora2026');
    await user.type(screen.getByLabelText(/confirm password/i), 'Welfora2026');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/an account with this email already exists/i)
    ).toBeInTheDocument();
    expect(secondComplete).not.toHaveBeenCalled();
  });

  test('validates Log In credentials and authenticates registered citizen', async () => {
    const user = userEvent.setup();
    const onComplete = jest.fn();

    localStorage.setItem(
      'welfora-demo-accounts',
      JSON.stringify({
        'citizen@welfora.in': {
          name: 'Meera Kaur',
          email: 'citizen@welfora.in',
          password: 'Password123',
          profile: {
            age: '24',
            state: 'Punjab',
            occupation: 'Employed',
            income: '₹2.5–5 lakh',
            education: '',
            interests: ['Healthcare'],
          },
        },
      })
    );

    render(<AuthScreen onComplete={onComplete} />);
    await user.click(screen.getByRole('button', { name: /^log in$/i }));

    // Empty login submit triggers validation
    await user.click(screen.getByRole('button', { name: /log in →/i }));
    expect(await screen.findByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/^password is required\.$/i)).toBeInTheDocument();

    // Incorrect password triggers auth error
    await user.type(screen.getByLabelText(/email address/i), 'citizen@welfora.in');
    await user.type(screen.getByLabelText(/^password/i), 'WrongPass99');
    await user.click(screen.getByRole('button', { name: /log in →/i }));
    expect(
      await screen.findByText(/account not found or password incorrect/i)
    ).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();

    // Valid credentials log in successfully
    const passwordInput = screen.getByLabelText(/^password/i);
    await user.clear(passwordInput);
    await user.type(passwordInput, 'Password123');
    await user.click(screen.getByRole('button', { name: /log in →/i }));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledWith({
        name: 'Meera Kaur',
        email: 'citizen@welfora.in',
        profile: expect.objectContaining({ state: 'Punjab' }),
      });
    });
  });
});
