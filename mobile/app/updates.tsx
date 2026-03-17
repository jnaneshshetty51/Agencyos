import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, ArrowLeft, Calendar, FileText } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function UpdatesScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [updates, setUpdates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUpdates = async () => {
        try {
            const data = await mobileApi.get('/updates');
            setUpdates(data);
        } catch (error) {
            console.error("Failed to fetch updates");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUpdates();
    }, []);

    const getConfidenceColor = (score: number) => {
        if (score >= 8) return 'text-green-600';
        if (score >= 5) return 'text-orange-500';
        return 'text-red-500';
    };

    return (
        <SafeAreaView className="flex-1 bg-[#FAF9F6]">
            <View className="flex-1 px-8 py-12">
                {/* Header */}
                <View className="flex-row items-center justify-between mb-12">
                    <View className="flex-row items-center">
                        <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : router.replace('/')} className="mr-6 p-2 -ml-2">
                            <ArrowLeft size={20} color="black" strokeWidth={1.5} />
                        </TouchableOpacity>
                        <View>
                            <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Daily Sync</Text>
                            <Text className="text-3xl font-serif italic tracking-tighter mt-1">Updates</Text>
                        </View>
                    </View>

                    {/* Placeholder for Add Button */}
                    <TouchableOpacity className="bg-black h-10 w-10 items-center justify-center rounded-full">
                        <Text className="text-white text-xl font-light">+</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator color="black" />
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {updates.length > 0 ? (
                            updates.map((update) => (
                                <View key={update.id} className="p-6 bg-white border border-black/5 mb-6">
                                    <View className="flex-row justify-between items-start mb-4">
                                        <View className="flex-row items-center">
                                            <Calendar size={12} color="black" opacity={0.3} />
                                            <Text className="text-[10px] font-mono text-black/40 ml-2 uppercase tracking-widest">
                                                {new Date(update.date).toLocaleDateString()}
                                            </Text>
                                        </View>
                                        <Text className={`text-[10px] font-mono font-bold ${getConfidenceColor(update.confidence)}`}>
                                            CONFIDENCE: {update.confidence}/10
                                        </Text>
                                    </View>

                                    <View className="mb-4">
                                        <Text className="text-[9px] font-mono text-black/20 uppercase tracking-widest mb-1">Yesterday</Text>
                                        <Text className="text-sm font-serif text-black/80 leading-5">{update.yesterday}</Text>
                                    </View>

                                    <View className="mb-4">
                                        <Text className="text-[9px] font-mono text-black/20 uppercase tracking-widest mb-1">Today</Text>
                                        <Text className="text-sm font-serif text-black/80 leading-5">{update.today}</Text>
                                    </View>

                                    {update.issues && (
                                        <View>
                                            <Text className="text-[9px] font-mono text-red-400 uppercase tracking-widest mb-1">Blockers</Text>
                                            <Text className="text-xs font-serif text-red-500/80 italic">{update.issues}</Text>
                                        </View>
                                    )}
                                </View>
                            ))
                        ) : (
                            <View className="p-12 items-center justify-center border border-dashed border-black/10">
                                <FileText size={32} color="black" opacity={0.05} />
                                <Text className="text-[10px] font-mono text-black/20 uppercase tracking-widest mt-6 italic">
                                    No updates found.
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
