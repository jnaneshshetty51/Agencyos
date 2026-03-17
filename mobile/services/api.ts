import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const API_URL = 'http://localhost:3000/api';
const AUTH_KEY = 'agency_os_session_token';

export async function getToken() {
    if (Platform.OS === 'web') {
        return localStorage.getItem(AUTH_KEY);
    }
    return await SecureStore.getItemAsync(AUTH_KEY);
}

export async function setToken(token: string) {
    if (Platform.OS === 'web') {
        localStorage.setItem(AUTH_KEY, token);
    } else {
        await SecureStore.setItemAsync(AUTH_KEY, token);
    }
}

export async function removeToken() {
    if (Platform.OS === 'web') {
        localStorage.removeItem(AUTH_KEY);
    } else {
        await SecureStore.deleteItemAsync(AUTH_KEY);
    }
}

export const mobileApi = {
    async get(endpoint: string) {
        try {
            const token = await getToken();
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
            });
            return await response.json();
        } catch (error) {
            console.error(`Mobile API GET Error [${endpoint}]:`, error);
            throw error;
        }
    },

    async post(endpoint: string, body: any) {
        try {
            const token = await getToken();
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify(body),
            });
            return await response.json();
        } catch (error) {
            console.error(`Mobile API POST Error [${endpoint}]:`, error);
            throw error;
        }
    },

    async patch(endpoint: string, body?: any) {
        try {
            const token = await getToken();
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: body ? JSON.stringify(body) : undefined,
            });
            return await response.json();
        } catch (error) {
            console.error(`Mobile API PATCH Error [${endpoint}]:`, error);
            throw error;
        }
    }
};
