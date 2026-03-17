import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, DollarSign, Target } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function IntakeScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [opportunities, setOpportunities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOpportunities = async () => {
        try {
            const data = await mobileApi.get('/opportunities');
            setOpportunities(data);
        } catch (error) {
            console.error("Failed to fetch opportunities");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOpportunities();
    }, []);

    const getStageColor = (stage: string) => {
        switch (stage) {
            case 'NEW': return 'text-blue-500';
            case 'CONTACTED': return 'text-orange-500';
            case 'PROPOSAL': return 'text-purple-500';
            case 'WON': return 'text-green-600';
            case 'LOST': return 'text-red-500';
            default: return 'text-black/50';
        }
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
                            <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Client Acquisition</Text>
                            <Text className="text-3xl font-serif italic tracking-tighter mt-1">Intake</Text>
                        </View>
                    </View>
                </View>

                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator color="black" />
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {opportunities.length > 0 ? (
                            opportunities.map((opp) => (
                                <TouchableOpacity
                                    key={opp.id}
                                    className="p-6 bg-white border border-black/5 mb-4 group active:bg-black/5"
                                >
                                    <View className="flex-row justify-between items-start mb-4">
                                        <View className="flex-1 mr-4">
                                            <Text className="text-xl font-serif italic text-black/90 leading-6">{opp.name}</Text>
                                            <Text className="text-[10px] font-mono text-black/40 uppercase tracking-widest mt-1">
                                                {opp.company || 'Individual'}
                                            </Text>
                                        </View>
                                        <View className="bg-black/5 px-2 py-1 rounded-sm">
                                            <Text className={`text-[8px] font-mono font-bold uppercase tracking-wider ${getStageColor(opp.stage)}`}>
                                                {opp.stage}
                                            </Text>
                                        </View>
                                    </View>

                                    <View className="h-[1px] bg-black/5 w-full mb-4" />

                                    <View className="flex-row justify-between items-center">
                                        <Text className="text-[9px] font-mono text-black/30 uppercase tracking-widest">
                                            {opp.serviceInterest || 'General Inquiry'}
                                        </Text>
                                        {opp.value && (
                                            <Text className="text-sm font-mono font-bold text-black/60">
                                                ₹{Number(opp.value).toLocaleString()}
                                            </Text>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <View className="p-12 items-center justify-center border border-dashed border-black/10">
                                <Target size={32} color="black" opacity={0.05} />
                                <Text className="text-[10px] font-mono text-black/20 uppercase tracking-widest mt-6 italic">
                                    No active leads.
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
