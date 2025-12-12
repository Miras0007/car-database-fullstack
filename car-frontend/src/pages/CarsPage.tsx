import { useState, useEffect } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';

import {
    Box,
    Button,
    Container,
    Paper,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Typography,
} from '@mui/material';

import api from '../api';

// ===== типы =====
export type Car = {
    id: number;
    brand: string;
    model: string;
    color: string;
    registrationNumber: string;
    modelYear: number;
    price: number;
};

type CarFormState = {
    brand: string;
    model: string;
    color: string;
    registrationNumber: string;
    modelYear: string;
    price: string;
};

type CarFormErrors = {
    brand?: string;
    model?: string;
    color?: string;
    registrationNumber?: string;
    modelYear?: string;
    price?: string;
    global?: string;
};

export default function CarsPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    // ===== состояние диалога машины =====
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [editingCarId, setEditingCarId] = useState<number | null>(null);
    const [form, setForm] = useState<CarFormState>({
        brand: '',
        model: '',
        color: '',
        registrationNumber: '',
        modelYear: String(new Date().getFullYear()),
        price: '0',
    });
    const [formErrors, setFormErrors] = useState<CarFormErrors>({});

    // Проверка токена при загрузке
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    // ===== загрузка машин =====
    const {
        data: cars = [],
        isLoading,
        isError,
    } = useQuery<Car[]>({
        queryKey: ['cars'],
        queryFn: async () => {
            const res = await api.get<Car[]>('/api/cars');
            return res.data;
        },
    });

    // ===== логаут =====
    const handleLogout = () => {
        localStorage.removeItem('token');
        queryClient.clear();
        navigate('/login');
    };

    // ===== валидация формы машины =====
    const validateForm = (): boolean => {
        const errors: CarFormErrors = {};

        if (!form.brand.trim()) {
            errors.brand = 'Brand is required';
        }
        if (!form.model.trim()) {
            errors.model = 'Model is required';
        }
        if (!form.color.trim()) {
            errors.color = 'Color is required';
        }
        if (!form.registrationNumber.trim()) {
            errors.registrationNumber = 'Registration number is required';
        }

        const year = Number(form.modelYear);
        if (Number.isNaN(year)) {
            errors.modelYear = 'Year must be a number';
        } else if (year < 1900 || year > 2100) {
            errors.modelYear = 'Year must be between 1900 and 2100';
        }

        const price = Number(form.price);
        if (Number.isNaN(price)) {
            errors.price = 'Price must be a number';
        } else if (price < 0) {
            errors.price = 'Price cannot be negative';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // ===== открытие диалога: новая машина =====
    const handleNewCarClick = () => {
        setEditingCarId(null);
        setForm({
            brand: '',
            model: '',
            color: '',
            registrationNumber: '',
            modelYear: String(new Date().getFullYear()),
            price: '0',
        });
        setFormErrors({});
        setDialogOpen(true);
    };

    // ===== открытие диалога: редактирование =====
    const handleEdit = (car: Car) => {
        setEditingCarId(car.id);
        setForm({
            brand: car.brand,
            model: car.model,
            color: car.color,
            registrationNumber: car.registrationNumber,
            modelYear: String(car.modelYear),
            price: String(car.price),
        });
        setFormErrors({});
        setDialogOpen(true);
    };

    // ===== закрыть диалог =====
    const handleDialogClose = () => {
        setDialogOpen(false);
    };

    // ===== изменение полей формы =====
    const handleFormChange =
        (field: keyof CarFormState) =>
            (e: ChangeEvent<HTMLInputElement>) => {
                setForm((prev) => ({
                    ...prev,
                    [field]: e.target.value,
                }));
            };

    // ===== сохранение (create / update) =====
    const handleSaveCar = async () => {
        if (!validateForm()) return;

        const payload = {
            brand: form.brand.trim(),
            model: form.model.trim(),
            color: form.color.trim(),
            registrationNumber: form.registrationNumber.trim(),
            modelYear: Number(form.modelYear),
            price: Number(form.price),
        };

        try {
            if (editingCarId == null) {
                await api.post('/api/cars', payload);
            } else {
                await api.put(`/api/cars/${editingCarId}`, payload);
            }

            setDialogOpen(false);
            await queryClient.invalidateQueries({ queryKey: ['cars'] });
        } catch (err) {
            console.error(err);
            setFormErrors((prev) => ({
                ...prev,
                global: 'Ошибка при сохранении машины',
            }));
        }
    };

    // ===== удаление =====
    const handleDelete = async (id: number) => {
        const ok = window.confirm('Удалить эту машину?');
        if (!ok) return;

        try {
            await api.delete(`/api/cars/${id}`);
            await queryClient.invalidateQueries({ queryKey: ['cars'] });
        } catch (err) {
            console.error(err);
            alert('Ошибка при удалении');
        }
    };

    // ===== экспорт в CSV =====
    const handleExportCSV = () => {
        if (cars.length === 0) {
            alert('Нет данных для экспорта');
            return;
        }

        // Заголовки CSV
        const headers = ['Brand', 'Model', 'Color', 'Registration Number', 'Year', 'Price'];
        const csvRows = [headers.join(',')];

        // Данные
        cars.forEach((car) => {
            const row = [
                car.brand,
                car.model,
                car.color,
                car.registrationNumber,
                car.modelYear,
                car.price,
            ];
            csvRows.push(row.join(','));
        });

        // Создание файла с BOM для правильного отображения в Excel
        const csvContent = csvRows.join('\n');
        // BOM (Byte Order Mark) для UTF-8 - помогает Excel правильно открыть файл
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { 
            type: 'text/csv;charset=utf-8;' 
        });
        
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `cars_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        
        // Очистка через небольшую задержку
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 100);
        
        // Уведомление пользователю
        console.log('CSV файл успешно экспортирован! Файл: cars_export_' + new Date().toISOString().split('T')[0] + '.csv');
    };

    // ===== колонки таблицы =====
    const columns: GridColDef<Car>[] = [
        { field: 'brand', headerName: 'Brand', flex: 1 },
        { field: 'model', headerName: 'Model', flex: 1 },
        { field: 'color', headerName: 'Color', flex: 1 },
        {
            field: 'registrationNumber',
            headerName: 'Reg. Number',
            flex: 1,
        },
        {
            field: 'modelYear',
            headerName: 'Year',
            type: 'number',
            flex: 0.6,
        },
        {
            field: 'price',
            headerName: 'Price',
            type: 'number',
            flex: 0.8,
            valueFormatter: (value: number) => {
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 0,
                }).format(value);
            },
        },
        {
            field: 'actions',
            headerName: 'Actions',
            flex: 1,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<Car>) => (
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        size="small"
                        variant="outlined"
                        color="primary"
                        onClick={() => handleEdit(params.row)}
                        sx={{ textTransform: 'none' }}
                    >
                        Edit
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleDelete(params.row.id)}
                        sx={{ textTransform: 'none' }}
                    >
                        Delete
                    </Button>
                </Box>
            ),
        },
    ];

    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: '#f5f5f5',
                py: 4,
            }}
        >
            <Container maxWidth="xl">
                {/* Заголовок и кнопки */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 3,
                        flexWrap: 'wrap',
                        gap: 2,
                    }}
                >
                    <Typography 
                        variant="h4" 
                        sx={{ 
                            fontWeight: 600,
                            color: '#1976d2',
                        }}
                    >
                        Car Database
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            onClick={handleNewCarClick}
                            sx={{ 
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                            }}
                        >
                            + New Car
                        </Button>
                        <Button
                            variant="contained"
                            color="success"
                            size="large"
                            onClick={handleExportCSV}
                            sx={{ 
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                            }}
                        >
                            Export CSV
                        </Button>
                        <Button
                            component={Link}
                            to="/github"
                            variant="outlined"
                            color="info"
                            size="large"
                            sx={{ 
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                            }}
                        >
                            GitHub API
                        </Button>
                        <Button
                            variant="outlined"
                            color="error"
                            size="large"
                            onClick={handleLogout}
                            sx={{ 
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                            }}
                        >
                            Logout
                        </Button>
                    </Box>
                </Box>

                {/* Таблица в карточке */}
                <Paper
                    elevation={3}
                    sx={{
                        height: 600,
                        width: '100%',
                        overflow: 'hidden',
                    }}
                >
                    {isLoading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <Typography>Loading cars...</Typography>
                        </Box>
                    )}
                    {isError && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <Typography color="error">
                                Error loading cars. Please try again.
                            </Typography>
                        </Box>
                    )}
                    {!isLoading && !isError && (
                        <DataGrid
                            rows={cars}
                            columns={columns}
                            pageSizeOptions={[5, 10, 25, 50]}
                            initialState={{
                                pagination: {
                                    paginationModel: { pageSize: 10 },
                                },
                            }}
                            disableRowSelectionOnClick
                            getRowId={(row) => row.id}
                            sx={{
                                border: 'none',
                                '& .MuiDataGrid-cell': {
                                    borderBottom: '1px solid #e0e0e0',
                                },
                                '& .MuiDataGrid-columnHeaders': {
                                    backgroundColor: '#f5f5f5',
                                    fontWeight: 600,
                                },
                            }}
                        />
                    )}
                </Paper>
            </Container>

            {/* диалог создания / редактирования машины */}
            <Dialog 
                open={isDialogOpen} 
                onClose={handleDialogClose} 
                fullWidth
                maxWidth="sm"
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                    }
                }}
            >
                <DialogTitle sx={{ pb: 1, fontWeight: 600 }}>
                    {editingCarId == null ? 'Add New Car' : 'Edit Car'}
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    {formErrors.global && (
                        <Typography color="error" mb={1}>
                            {formErrors.global}
                        </Typography>
                    )}

                    <TextField
                        fullWidth
                        label="Brand"
                        margin="dense"
                        value={form.brand}
                        onChange={handleFormChange('brand')}
                        error={!!formErrors.brand}
                        helperText={formErrors.brand}
                    />
                    <TextField
                        fullWidth
                        label="Model"
                        margin="dense"
                        value={form.model}
                        onChange={handleFormChange('model')}
                        error={!!formErrors.model}
                        helperText={formErrors.model}
                    />
                    <TextField
                        fullWidth
                        label="Color"
                        margin="dense"
                        value={form.color}
                        onChange={handleFormChange('color')}
                        error={!!formErrors.color}
                        helperText={formErrors.color}
                    />
                    <TextField
                        fullWidth
                        label="Registration number"
                        margin="dense"
                        value={form.registrationNumber}
                        onChange={handleFormChange('registrationNumber')}
                        error={!!formErrors.registrationNumber}
                        helperText={formErrors.registrationNumber}
                    />
                    <TextField
                        fullWidth
                        label="Year"
                        margin="dense"
                        value={form.modelYear}
                        onChange={handleFormChange('modelYear')}
                        error={!!formErrors.modelYear}
                        helperText={formErrors.modelYear}
                    />
                    <TextField
                        fullWidth
                        label="Price"
                        margin="dense"
                        value={form.price}
                        onChange={handleFormChange('price')}
                        error={!!formErrors.price}
                        helperText={formErrors.price}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 1 }}>
                    <Button 
                        onClick={handleDialogClose}
                        sx={{ textTransform: 'none' }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        variant="contained" 
                        onClick={handleSaveCar}
                        sx={{ textTransform: 'none', px: 3 }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

