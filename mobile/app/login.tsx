import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { authService } from '../services/auth';

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Required", "Please provide both email and password.");
            return;
        }

        setLoading(true);
        try {
            await authService.login(email, password);
            router.replace('/');
        } catch (error) {
            Alert.alert("Auth Error", "Invalid credentials or server unreachable.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1 px-12 justify-center"
            >
                <View className="mb-16">
                    <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20 mb-2">Security Protocol</Text>
                    <Text className="text-4xl font-serif italic tracking-tighter">Login</Text>
                    <View className="h-[1px] bg-black/5 w-12 mt-6" />
                </View>

                <View className="space-y-8">
                    <View>
                        <Text className="text-[9px] font-mono uppercase tracking-widest text-black/30 mb-3">Email Address</Text>
                        <TextInput
                            value={email}
                            onChangeText={setEmail}
                            placeholder="agency@monk.com"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            className="text-lg font-serif italic border-b border-black/5 pb-4"
                        />
                    </View>

                    <View className="mt-8">
                        <Text className="text-[9px] font-mono uppercase tracking-widest text-black/30 mb-3">Password</Text>
                        <TextInput
                            value={password}
                            onChangeText={setPassword}
                            placeholder="••••••••"
                            secureTextEntry
                            className="text-lg font-serif italic border-b border-black/5 pb-4"
                        />
                    </View>

                    <TouchableOpacity
                        onPress={handleLogin}
                        disabled={loading}
                        className="mt-12 p-8 bg-black items-center rounded-sm"
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text className="text-white font-mono uppercase tracking-[0.3em] text-[10px]">Execute Access</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View className="mt-20 self-center">
                    <Text className="text-[8px] font-mono text-black/10 uppercase tracking-widest">
                        Agency OS // Mobile Environment v1.0
                    </Text>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
