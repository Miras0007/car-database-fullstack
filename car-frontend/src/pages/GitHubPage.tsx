import { useState } from 'react';
import type { FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import {
    Box,
    Button,
    Container,
    Paper,
    TextField,
    Typography,
    List,
    ListItem,
    ListItemText,
    CircularProgress,
    Alert,
    Link,
} from '@mui/material';
import axios from 'axios';

// Тип для репозитория GitHub
type GitHubRepository = {
    id: number;
    full_name: string;
    html_url: string;
    description: string | null;
    stargazers_count: number;
    language: string | null;
};

type GitHubSearchResponse = {
    items: GitHubRepository[];
    total_count: number;
};

export default function GitHubPage() {
    const [keyword, setKeyword] = useState('react');
    const [searchKeyword, setSearchKeyword] = useState('react');

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        setSearchKeyword(keyword);
    };

    // Загрузка репозиториев через React Query
    const {
        data: repositories = [],
        isLoading,
        isError,
        error,
    } = useQuery<GitHubRepository[]>({
        queryKey: ['github-repos', searchKeyword],
        queryFn: async () => {
            // Используем GitHub REST API напрямую (не через наш backend)
            const response = await axios.get<GitHubSearchResponse>(
                `https://api.github.com/search/repositories?q=${encodeURIComponent(searchKeyword)}`
            );
            return response.data.items;
        },
        enabled: !!searchKeyword, // Запрос выполняется только если есть ключевое слово
        staleTime: 60000, // Данные считаются свежими 1 минуту
    });

    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: '#f5f5f5',
                py: 4,
            }}
        >
            <Container maxWidth="md">
                <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Box>
                            <Typography
                                variant="h4"
                                sx={{ fontWeight: 600, color: '#1976d2' }}
                            >
                                GitHub Repository Search
                            </Typography>
                            <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary' }}>
                                Демонстрация работы с GitHub REST API (Лабораторная работа 8)
                            </Typography>
                        </Box>
                        <Button
                            component={RouterLink}
                            to="/cars"
                            variant="outlined"
                            sx={{ textTransform: 'none' }}
                        >
                            ← Назад к машинам
                        </Button>
                    </Box>

                    {/* Форма поиска */}
                    <Box
                        component="form"
                        onSubmit={handleSearch}
                        sx={{ mb: 3, display: 'flex', gap: 2 }}
                    >
                        <TextField
                            fullWidth
                            label="Поиск репозиториев"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Введите ключевое слово (например: react, spring, java)"
                            variant="outlined"
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            sx={{ minWidth: 120, textTransform: 'none' }}
                        >
                            Поиск
                        </Button>
                    </Box>

                    {/* Состояние загрузки */}
                    {isLoading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    {/* Ошибка */}
                    {isError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            Ошибка при загрузке данных: {error instanceof Error ? error.message : 'Неизвестная ошибка'}
                            <br />
                            <small>
                                GitHub API имеет лимит 10 запросов в минуту. Подождите немного и попробуйте снова.
                            </small>
                        </Alert>
                    )}

                    {/* Список репозиториев */}
                    {!isLoading && !isError && repositories.length > 0 && (
                        <Box>
                            <Typography variant="h6" sx={{ mb: 2 }}>
                                Найдено репозиториев: {repositories.length}
                            </Typography>
                            <List>
                                {repositories.map((repo) => (
                                    <Paper
                                        key={repo.id}
                                        elevation={1}
                                        sx={{ mb: 2, p: 2 }}
                                    >
                                        <ListItem disablePadding>
                                            <ListItemText
                                                primary={
                                                    <Link
                                                        href={repo.html_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        sx={{ fontWeight: 600 }}
                                                    >
                                                        {repo.full_name}
                                                    </Link>
                                                }
                                                secondary={
                                                    <Box>
                                                        {repo.description && (
                                                            <Typography
                                                                variant="body2"
                                                                sx={{ mb: 1 }}
                                                            >
                                                                {repo.description}
                                                            </Typography>
                                                        )}
                                                        <Box
                                                            sx={{
                                                                display: 'flex',
                                                                gap: 2,
                                                                mt: 1,
                                                            }}
                                                        >
                                                            {repo.language && (
                                                                <Typography
                                                                    variant="caption"
                                                                    sx={{
                                                                        bgcolor: '#e3f2fd',
                                                                        px: 1,
                                                                        py: 0.5,
                                                                        borderRadius: 1,
                                                                    }}
                                                                >
                                                                    {repo.language}
                                                                </Typography>
                                                            )}
                                                            <Typography variant="caption" color="text.secondary">
                                                                ⭐ {repo.stargazers_count} stars
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                }
                                            />
                                        </ListItem>
                                    </Paper>
                                ))}
                            </List>
                        </Box>
                    )}

                    {/* Нет результатов */}
                    {!isLoading && !isError && repositories.length === 0 && searchKeyword && (
                        <Alert severity="info">
                            Репозитории не найдены. Попробуйте другой поисковый запрос.
                        </Alert>
                    )}

                    {/* Информация */}
                    <Box sx={{ mt: 4, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                            <strong>Примечание:</strong> Используется публичный GitHub REST API.
                            Лимит: 10 запросов в минуту без аутентификации.
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
}

