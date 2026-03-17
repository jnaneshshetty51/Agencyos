import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function WorkScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [workItems, setWorkItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchWork = async () => {
        try {
            const data = await mobileApi.get('/work?assignedToMe=true'); // Filter for my work
            setWorkItems(data);
        } catch (error) {
            console.error("Failed to fetch work items");
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE';
        // Optimistic update
        setWorkItems(prev => prev.map(item =>
            item.id === id ? { ...item, status: newStatus } : item
        ));

        try {
            await mobileApi.patch(`/work/${id}`, { status: newStatus });
        } catch (error) {
            console.error("Failed to update status");
            fetchWork(); // Revert on error
        }
    };

    useEffect(() => {
        fetchWork();
    }, []);

    return (
        <SafeAreaView className="flex-1 bg-[#FAF9F6]">
            <View className="flex-1 px-8 py-12">
                {/* Header */}
                <View className="flex-row items-center mb-16">
                    <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : router.replace('/')} className="mr-6 p-2 -ml-2">
                        <ArrowLeft size={20} color="black" strokeWidth={1.5} />
                    </TouchableOpacity>
                    <View>
                        <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Task Environment</Text>
                        <Text className="text-3xl font-serif italic tracking-tighter mt-1">Active Work</Text>
                    </View>
                </View>

                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator color="black" />
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {workItems.length > 0 ? (
                            workItems.map((item) => (
                                <View
                                    key={item.id}
                                    className="p-8 bg-white border border-black/5 mb-6"
                                >
                                    <View className="flex-row items-start gap-6">
                                        <TouchableOpacity onPress={() => toggleStatus(item.id, item.status)}>
                                            {item.status === 'DONE' ? (
                                                <CheckCircle2 size={18} color="#10B981" opacity={0.6} />
                                            ) : (
                                                <Circle size={18} color="black" opacity={0.1} />
                                            )}
                                        </TouchableOpacity>
                                        <View className="flex-1">
                                            <View className="flex-row justify-between items-start">
                                                <Text className={`text-lg font-serif italic ${item.status === 'DONE' ? 'text-black/30' : 'text-black/80'}`}>
                                                    {item.title}
                                                </Text>
                                            </View>

                                            <View className="flex-row items-center gap-3 mt-4">
                                                <View className="px-2 py-0.5 bg-black/5 rounded-full">
                                                    <Text className="text-[8px] font-mono text-black/40 uppercase tracking-tighter">
                                                        {item.priority}
                                                    </Text>
                                                </View>
                                                <Text className="text-[9px] font-mono text-black/20 uppercase tracking-widest">
                                                    {item.project?.name || 'General'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View className="p-12 items-center justify-center border border-dashed border-black/10">
                                <Text className="text-[10px] font-mono text-black/20 uppercase tracking-widest italic">
                                    Queue state: Empty.
                                </Text>
                            </View>
                        )}
                        <View className="h-20" />
                    </ScrollView>
                )}
            </View>
        </SafeAreaView>
    );
}
