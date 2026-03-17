import { View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Bell, Moon, LogOut, ChevronRight, Shield } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { authService } from '../services/auth';

export default function ProfileScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [user, setUser] = useState<any>(null);
    const [darkMode, setDarkMode] = useState(false);
    const [notifications, setNotifications] = useState(true);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        const userData = await authService.getUser();
        setUser(userData);
    };

    const handleLogout = async () => {
        await authService.logout();
        router.replace('/login');
    };

    return (
        <SafeAreaView className="flex-1 bg-[#FAF9F6]">
            <View className="flex-1 px-8 py-12">
                {/* Header */}
                <View className="flex-row items-center mb-12">
                    <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : router.replace('/')} className="mr-6 p-2 -ml-2">
                        <ArrowLeft size={20} color="black" strokeWidth={1.5} />
                    </TouchableOpacity>
                    <View>
                        <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">System ID</Text>
                        <Text className="text-3xl font-serif italic tracking-tighter mt-1">Profile</Text>
                    </View>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* User Card */}
                    <View className="bg-white border border-black/5 p-8 mb-8">
                        <View className="flex-row items-center gap-6">
                            <View className="h-16 w-16 bg-black/5 rounded-full items-center justify-center">
                                <User size={32} color="black" opacity={0.5} />
                            </View>
                            <View>
                                <Text className="text-xl font-serif italic text-black/90">{user?.name || 'Loading...'}</Text>
                                <Text className="text-[10px] font-mono text-black/40 uppercase tracking-widest mt-1">{user?.email}</Text>
                                <View className="flex-row items-center mt-3 bg-black/5 self-start px-3 py-1 rounded-full">
                                    <Shield size={10} color="black" opacity={0.4} />
                                    <Text className="text-[8px] font-mono text-black/50 ml-2 uppercase tracking-widest">{user?.role || 'User'}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Settings Group */}
                    <View className="mb-8">
                        <Text className="text-[10px] font-mono uppercase tracking-widest text-black/30 mb-4 px-2">Preferences</Text>

                        <View className="bg-white border border-black/5">
                            <View className="flex-row items-center justify-between p-6 border-b border-black/5">
                                <View className="flex-row items-center gap-4">
                                    <Bell size={18} color="black" opacity={0.6} />
                                    <Text className="font-serif text-black/80">Notifications</Text>
                                </View>
                                <Switch
                                    value={notifications}
                                    onValueChange={setNotifications}
                                    trackColor={{ false: '#f4f3f4', true: '#000' }}
                                    thumbColor={'#fff'}
                                />
                            </View>
                            <View className="flex-row items-center justify-between p-6">
                                <View className="flex-row items-center gap-4">
                                    <Moon size={18} color="black" opacity={0.6} />
                                    <Text className="font-serif text-black/80">Dark Mode</Text>
                                </View>
                                <Switch
                                    value={darkMode}
                                    onValueChange={setDarkMode}
                                    trackColor={{ false: '#f4f3f4', true: '#000' }}
                                    thumbColor={'#fff'}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        className="flex-row items-center justify-center p-6 bg-rose-50 border border-rose-100 mt-4 active:bg-rose-100"
                    >
                        <LogOut size={18} color="#E11D48" strokeWidth={1.5} />
                        <Text className="ml-3 font-mono text-xs uppercase tracking-widest text-rose-600 font-bold">Disconnect Session</Text>
                    </TouchableOpacity>

                    <Text className="text-center text-[8px] font-mono text-black/20 mt-12 mb-8">
                        AGENCY OS MOBILE v1.0.0 (BETA)
                    </Text>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
