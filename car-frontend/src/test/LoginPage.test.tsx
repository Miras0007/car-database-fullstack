import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from '../pages/LoginPage';
import api from '../api';

// Мокаем api
vi.mock('../api', () => ({
    default: {
        post: vi.fn(),
        interceptors: {
            request: { use: vi.fn() },
        },
    },
}));

const mockedApi = api as unknown as {
    post: ReturnType<typeof vi.fn>;
};

describe('LoginPage', () => {
    let queryClient: QueryClient;

    beforeEach(() => {
        queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    retry: false,
                },
            },
        });
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('should render login form', () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <LoginPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        expect(screen.getByText('Login')).toBeInTheDocument();
        expect(screen.getByLabelText('Username')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    });

    it('should have default values for username and password', () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <LoginPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        const usernameInput = screen.getByLabelText('Username') as HTMLInputElement;
        const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;

        expect(usernameInput.value).toBe('admin');
        expect(passwordInput.value).toBe('admin123');
    });

    it('should show error message on login failure', async () => {
        const user = userEvent.setup();
        mockedApi.post.mockRejectedValueOnce(new Error('Invalid credentials'));

        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <LoginPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        const loginButton = screen.getByRole('button', { name: /login/i });
        await user.click(loginButton);

        await waitFor(() => {
            expect(screen.getByText('Неверный логин или пароль')).toBeInTheDocument();
        });
    });

    it('should save token and navigate on successful login', async () => {
        const user = userEvent.setup();
        const mockToken = 'test-jwt-token';
        mockedApi.post.mockResolvedValueOnce({
            data: { token: mockToken },
        });

        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <LoginPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        const loginButton = screen.getByRole('button', { name: /login/i });
        await user.click(loginButton);

        await waitFor(() => {
            expect(localStorage.getItem('token')).toBe(mockToken);
        });

        expect(mockedApi.post).toHaveBeenCalledWith('/login', {
            username: 'admin',
            password: 'admin123',
        });
    });
});

