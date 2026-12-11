import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { AuthProvider } from '../auth/AuthContext';
import { ToastProvider } from '../components/ui/ToastProvider';
import { RegisterPage } from './RegisterPage';

vi.mock('../api', () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

const mockedRegister = vi.mocked(api.register);
const mockedLogin = vi.mocked(api.login);

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<div>Home page</div>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('RegisterPage', () => {
  beforeEach(() => {
    mockedRegister.mockReset();
    mockedLogin.mockReset();
  });

  it('requires an email, an 8 character password and a matching confirmation', async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText('Email address'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.type(screen.getByLabelText('Confirm password'), 'different');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('registers, signs in and redirects to the dashboard', async () => {
    const user = userEvent.setup();
    mockedRegister.mockResolvedValue({ id: 2, email: 'sam@example.com', role: 'user' });
    mockedLogin.mockResolvedValue({
      token: 'new-token',
      user: { id: 2, email: 'sam@example.com', role: 'user' },
    });
    renderRegister();

    await user.type(screen.getByLabelText('Email address'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'StrongPass123!');
    await user.type(screen.getByLabelText('Confirm password'), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(mockedRegister).toHaveBeenCalledWith('sam@example.com', 'StrongPass123!');
    expect(mockedLogin).toHaveBeenCalledWith('sam@example.com', 'StrongPass123!');
    expect(window.localStorage.getItem('eventide.token')).toBe('new-token');
  });
});
