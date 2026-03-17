import { mobileApi, setToken, removeToken, getToken } from './api';

const API_URL = 'http://localhost:3000/api';

export const authService = {
    async login(email: string, password: string) {
        try {
            // hitting the custom mobile login endpoint
            const response = await fetch(`${API_URL}/mobile-login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            if (response.ok) {
                const data = await response.json();
                // data.token is the userId in our simple implementation
                await setToken(data.token);
                return data;
            } else {
                throw new Error('Authentication failed');
            }
        } catch (error) {
            console.error('Login Error:', error);
            throw error;
        }
    },

    async logout() {
        await removeToken();
    },

    async isAuthenticated() {
        const token = await getToken();
        return !!token;
    },

    async getUser() {
        const token = await getToken();
        if (!token) return null;
        try {
            const response = await fetch(`${API_URL}/users/${token}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) return await response.json();
            return null;
        } catch {
            return null;
        }
    }
};
