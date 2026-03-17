import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Briefcase, AlertCircle, Plus, LogIn, LogOut, ChevronRight, Target, DollarSign, User, MessageSquare, Calendar } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { mobileApi } from '../services/api';
import { authService } from '../services/auth';

export default function DashboardScreen() {
    const router = useRouter();
    const [status, setStatus] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchStatus = async () => {
        try {
            const [attendanceData, activityData] = await Promise.all([
                mobileApi.get('/attendance'),
                mobileApi.get('/user/activity')
            ]);
            setStatus({ ...attendanceData, activities: activityData });
        } catch (error) {
            console.error("Failed to fetch status");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    const handleClockIn = async () => {
        setLoading(true);
        try {
            const data = await mobileApi.post('/attendance', { location: 'Mobile' });
            setStatus(data);
            Alert.alert("Clocked In", "Your mobile presence is recorded.");
        } catch (error) {
            Alert.alert("Error", "Failed to clock in.");
        } finally {
            setLoading(false);
        }
    };

    const handleClockOut = async () => {
        setLoading(true);
        try {
            const data = await mobileApi.patch('/attendance');
            setStatus(data);
            Alert.alert("Clocked Out", "Safe travels!");
        } catch (error) {
            Alert.alert("Error", "Failed to clock out.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);
        try {
            await authService.logout();
            router.replace('/login');
        } catch (error) {
            Alert.alert("Error", "Failed to logout.");
        } finally {
            setLoading(false);
        }
    };

    const isClockedIn = status && !status.clockOut;

    return (
        <SafeAreaView className="flex-1 bg-[#FAF9F6]">
            <StatusBar style="dark" />
            <ScrollView className="flex-1 px-8 py-12">
                {/* Header */}
                <View className="mb-16">
                    <View className="flex-row justify-between items-start">
                        <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Mobile Environment</Text>
                        <TouchableOpacity
                            onPress={() => router.push('/profile')}
                            className="bg-black/5 px-3 py-1.5 rounded-full flex-row items-center"
                        >
                            <User size={10} color="black" opacity={0.5} />
                            <Text className="text-[8px] font-mono text-black/50 uppercase tracking-widest ml-2">Profile</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="flex-row justify-between items-center mt-2">
                        <Text className="text-4xl font-serif italic tracking-tighter">Agency OS</Text>
                        <View className="h-10 w-10 border border-black/10 rounded-full items-center justify-center bg-white/50">
                            <View className="h-1.5 w-1.5 bg-green-500 rounded-full" />
                        </View>
                    </View>
                </View>

                {/* Quick Stats */}
                <View className="flex-row gap-6 mb-16">
                    <TouchableOpacity
                        onPress={() => router.push('/work')}
                        className="flex-1 p-6 bg-white border border-black/5 rounded-sm"
                    >
                        <Text className="text-[8px] font-mono uppercase tracking-widest text-black/20 mb-2">Active Work</Text>
                        <Text className="text-2xl font-mono font-bold">04</Text>
                    </TouchableOpacity>
                    <View className="flex-1 p-6 bg-white border border-black/5 rounded-sm">
                        <Text className="text-[8px] font-mono uppercase tracking-widest text-black/20 mb-2">Effort Today</Text>
                        <Text className="text-2xl font-mono font-bold">06h</Text>
                    </View>
                </View>

                {/* Primary Actions */}
                <View className="space-y-6 mb-16">
                    <Text className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/20 mb-4">Core Protocols</Text>

                    <TouchableOpacity
                        onPress={isClockedIn ? handleClockOut : handleClockIn}
                        disabled={loading}
                        className={`flex-row items-center p-8 border border-black/[0.03] mb-4 ${isClockedIn ? 'bg-rose/10' : 'bg-sage/20'}`}
                    >
                        {loading ? <ActivityIndicator color="black" size="small" /> : (
                            isClockedIn ? <LogOut size={20} color="black" strokeWidth={1} /> : <LogIn size={20} color="black" strokeWidth={1} />
                        )}
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">{isClockedIn ? 'Clock Out' : 'Clock In'}</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">
                                {isClockedIn ? 'Terminate Shift Pulse' : 'Initialize Daily Presence'}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/updates')}
                        className="flex-row items-center p-8 bg-lavender/20 border border-black/[0.03] mb-4"
                    >
                        <Clock size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">Daily Updates</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Broadcast Operational Flux</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/messages')}
                        className="flex-row items-center p-8 bg-black/5 border border-black/[0.03] mb-4"
                    >
                        <MessageSquare size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">Headquarters</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Secure Messaging</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/projects')}
                        className="flex-row items-center p-8 bg-sand/20 border border-black/[0.03] mb-4"
                    >
                        <Briefcase size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">My Projects</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Review Active Initiatives</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/timelogs')}
                        className="flex-row items-center p-8 bg-zinc-100 border border-black/[0.03] mb-4"
                    >
                        <Calendar size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">Billable Hours</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Log Project Time</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/issues')}
                        className="flex-row items-center p-8 bg-orange-50 border border-black/[0.03] mb-4"
                    >
                        <AlertCircle size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">Issues & Tickets</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Quality Control Registry</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/intake')}
                        className="flex-row items-center p-8 bg-blue-50/50 border border-black/[0.03] mb-4"
                    >
                        <Target size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">Intake & Leads</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Client Acquisition Flow</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/invoices')}
                        className="flex-row items-center p-8 bg-emerald-50/50 border border-black/[0.03]"
                    >
                        <DollarSign size={20} color="black" strokeWidth={1} />
                        <View className="ml-6 flex-1">
                            <Text className="text-lg font-serif italic">Invoices</Text>
                            <Text className="text-[9px] font-mono text-black/30 uppercase mt-1">Financial Records</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Recent Updates */}
                <View className="space-y-8 pb-20">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/20">Operational Pulse</Text>
                        <Text className="text-[8px] font-mono text-black/10">Live</Text>
                    </View>
                    <View className="h-[1px] bg-black/5 w-full mb-8" />

                    {status?.activities?.length > 0 ? (
                        status.activities.map((activity: any) => (
                            <View key={activity.id} className="flex-row gap-6 mb-8">
                                <View className="h-2 w-2 rounded-full bg-black/10 mt-2" />
                                <View className="flex-1">
                                    <Text className="text-sm font-serif italic text-black/70 italic">{activity.action}</Text>
                                    <Text className="text-[8px] font-mono text-black/20 uppercase mt-2">
                                        {activity.actor?.name || 'System'} // {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View className="flex-row gap-6 mb-8">
                            <View className="h-2 w-2 rounded-full bg-black/10 mt-2" />
                            <View className="flex-1">
                                <Text className="text-sm font-serif italic text-black/70 italic">System systems nominal. Waiting for activity...</Text>
                                <Text className="text-[8px] font-mono text-black/20 uppercase mt-2">Now // System</Text>
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
