import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../App';

// Мокаем axios
vi.mock('../api', () => ({
    default: {
        get: vi.fn(() => Promise.resolve({ data: [] })),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        interceptors: {
            request: { use: vi.fn() },
        },
    },
}));

// Мокаем CSS импорты для MUI
vi.mock('@mui/x-data-grid', () => ({
    DataGrid: () => <div data-testid="data-grid">DataGrid</div>,
}));

describe('App Component', () => {
    let queryClient: QueryClient;

    beforeEach(() => {
        queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    retry: false,
                },
            },
        });
        // Очищаем localStorage перед каждым тестом
        localStorage.clear();
    });

    it('should render login page when not authenticated', () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <App />
                </QueryClientProvider>
            </BrowserRouter>
        );

        expect(screen.getByText('Login')).toBeInTheDocument();
        expect(screen.getByLabelText('Username')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
    });

    it('should redirect to cars page when token exists', async () => {
        localStorage.setItem('token', 'test-token');

        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <App />
                </QueryClientProvider>
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Car List')).toBeInTheDocument();
        });
    });
});

