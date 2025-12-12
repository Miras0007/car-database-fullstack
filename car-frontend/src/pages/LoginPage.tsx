import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Paper, Container } from '@mui/material';
import api from '../api';
import { useQueryClient } from '@tanstack/react-query';

export default function LoginPage() {
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin123');
    const [loginError, setLoginError] = useState('');
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post<{ token: string }>('/login', {
                username,
                password,
            });
            const newToken = res.data.token;
            localStorage.setItem('token', newToken);
            setLoginError('');
            queryClient.invalidateQueries({ queryKey: ['cars'] });
            navigate('/cars');
        } catch (err) {
            console.error(err);
            setLoginError('Неверный логин или пароль');
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#f5f5f5',
                backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
        >
            <Container maxWidth="xs">
                <Paper
                    elevation={8}
                    component="form"
                    onSubmit={handleLogin}
                    sx={{
                        p: 4,
                        borderRadius: 3,
                        bgcolor: 'white',
                    }}
                >
                    <Typography 
                        variant="h4" 
                        mb={1}
                        sx={{ 
                            fontWeight: 600,
                            color: '#1976d2',
                            textAlign: 'center',
                        }}
                    >
                        Car Database
                    </Typography>
                    <Typography 
                        variant="body2" 
                        mb={3}
                        sx={{ 
                            textAlign: 'center',
                            color: 'text.secondary',
                        }}
                    >
                        Sign in to continue
                    </Typography>

                    <TextField
                        fullWidth
                        label="Username"
                        margin="normal"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        margin="normal"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                    />

                    {loginError && (
                        <Typography color="error" mt={2} mb={1} sx={{ textAlign: 'center' }}>
                            {loginError}
                        </Typography>
                    )}

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        sx={{ 
                            mt: 3,
                            mb: 2,
                            py: 1.5,
                            textTransform: 'none',
                            fontWeight: 600,
                        }}
                    >
                        Sign In
                    </Button>
                </Paper>
            </Container>
        </Box>
    );
}

