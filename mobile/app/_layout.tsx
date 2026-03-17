import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { authService } from '../services/auth';
import '../global.css';

export default function RootLayout() {
    const router = useRouter();
    const [init, setInit] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            const isAuth = await authService.isAuthenticated();
            if (!isAuth) {
                // We'll give it a tiny delay to ensure router is ready
                setTimeout(() => router.replace('/login'), 100);
            }
            setInit(true);
        };
        checkAuth();
    }, []);

    if (!init) return null;

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="projects" />
            <Stack.Screen name="work" />
        </Stack>
    );
}
