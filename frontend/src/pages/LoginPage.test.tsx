import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { ApiError } from '../api/client';
import { AuthProvider } from '../auth/AuthContext';
import { ToastProvider } from '../components/ui/ToastProvider';
import { LoginPage } from './LoginPage';

vi.mock('../api', () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

const mockedLogin = vi.mocked(api.login);

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>Home page</div>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    mockedLogin.mockReset();
  });

  it('shows clear validation messages when submitted empty', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it('rejects a malformed email and a short password', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email address'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      screen.getByText('Enter a valid email address, like you@example.com.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it('surfaces the API error message when credentials are rejected', async () => {
    const user = userEvent.setup();
    mockedLogin.mockRejectedValue(new ApiError('Invalid email or password', 401));
    renderLogin();

    await user.type(screen.getByLabelText('Email address'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'WrongPass123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const messages = await screen.findAllByText('Invalid email or password');
    expect(messages.length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });

  it('signs in and redirects to the dashboard on success', async () => {
    const user = userEvent.setup();
    mockedLogin.mockResolvedValue({
      token: 'test-token',
      user: { id: 1, email: 'sam@example.com', role: 'user' },
    });
    renderLogin();

    await user.type(screen.getByLabelText('Email address'), '  sam@example.com ');
    await user.type(screen.getByLabelText('Password'), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(mockedLogin).toHaveBeenCalledWith('sam@example.com', 'StrongPass123!');
    expect(window.localStorage.getItem('eventide.token')).toBe('test-token');
  });
});
