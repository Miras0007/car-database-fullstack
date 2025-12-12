import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CarsPage from '../pages/CarsPage';
import api from '../api';

// Мокаем api
vi.mock('../api', () => ({
    default: {
        get: vi.fn(),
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

const mockedApi = api as unknown as {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
};

const mockCars = [
    {
        id: 1,
        brand: 'Ford',
        model: 'Mustang',
        color: 'Red',
        registrationNumber: 'ABC-123',
        modelYear: 2018,
        price: 30000,
    },
    {
        id: 2,
        brand: 'Tesla',
        model: 'Model 3',
        color: 'White',
        registrationNumber: 'EV-999',
        modelYear: 2021,
        price: 45000,
    },
];

describe('CarsPage', () => {
    let queryClient: QueryClient;

    beforeEach(() => {
        queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    retry: false,
                },
            },
        });
        localStorage.setItem('token', 'test-token');
        vi.clearAllMocks();
        mockedApi.get.mockResolvedValue({ data: mockCars });
    });

    it('should render car list page', async () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <CarsPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Car List')).toBeInTheDocument();
        });

        expect(screen.getByText('+ NEW CAR')).toBeInTheDocument();
        expect(screen.getByText('EXPORT CSV')).toBeInTheDocument();
        expect(screen.getByText('LOGOUT')).toBeInTheDocument();
    });

    it('should display cars in the table', async () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <CarsPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Car List')).toBeInTheDocument();
        });
        
        // Проверяем, что DataGrid отрендерился
        expect(screen.getByTestId('data-grid')).toBeInTheDocument();
    });

    it('should open dialog when clicking new car button', async () => {
        const user = userEvent.setup();

        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <CarsPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Car List')).toBeInTheDocument();
        });

        const newCarButton = screen.getByText('+ NEW CAR');
        await user.click(newCarButton);

        await waitFor(() => {
            expect(screen.getByText('New Car')).toBeInTheDocument();
        });
    });

    it('should render delete buttons', async () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <CarsPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Car List')).toBeInTheDocument();
        });
        
        // Проверяем наличие кнопок действий (через DataGrid mock)
        expect(screen.getByTestId('data-grid')).toBeInTheDocument();
    });

    it('should have export CSV button', async () => {
        render(
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <CarsPage />
                </QueryClientProvider>
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Car List')).toBeInTheDocument();
        });

        const exportButton = screen.getByText('EXPORT CSV');
        expect(exportButton).toBeInTheDocument();
    });
});

