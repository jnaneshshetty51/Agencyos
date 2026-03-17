import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, FileText, Check, Clock } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function InvoicesScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [data, setData] = useState<{ invoices: any[], stats: any } | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchInvoices = async () => {
        try {
            const response = await mobileApi.get('/invoices');
            setData(response);
        } catch (error) {
            console.error("Failed to fetch invoices");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const getStatusStyle = (status: string, paymentStatus: string) => {
        if (paymentStatus === 'PAID') return { color: 'text-green-600', icon: <Check size={12} color="green" /> };
        if (status === 'SENT') return { color: 'text-blue-500', icon: <Clock size={12} color="blue" /> };
        if (status === 'DRAFT') return { color: 'text-black/40', icon: <FileText size={12} color="gray" /> };
        return { color: 'text-red-500', icon: <Clock size={12} color="red" /> }; // Overdue?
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
                            <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Finance Registry</Text>
                            <Text className="text-3xl font-serif italic tracking-tighter mt-1">Invoices</Text>
                        </View>
                    </View>
                </View>

                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator color="black" />
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Stats Row */}
                        {data?.stats && (
                            <View className="flex-row mb-8 space-x-4">
                                <View className="flex-1 p-4 bg-white border border-black/5">
                                    <Text className="text-[8px] font-mono uppercase tracking-widest text-black/30 mb-2">Total Paid</Text>
                                    <Text className="text-lg font-mono font-bold">₹{(data.stats.totalPaid / 1000).toFixed(1)}k</Text>
                                </View>
                                <View className="flex-1 p-4 bg-white border border-black/5">
                                    <Text className="text-[8px] font-mono uppercase tracking-widest text-black/30 mb-2">Outstanding</Text>
                                    <Text className="text-lg font-mono font-bold text-red-500">₹{(data.stats.outstanding / 1000).toFixed(1)}k</Text>
                                </View>
                            </View>
                        )}

                        {data?.invoices && data.invoices.length > 0 ? (
                            data.invoices.map((inv) => {
                                const style = getStatusStyle(inv.status, inv.paymentStatus);
                                return (
                                    <TouchableOpacity
                                        key={inv.id}
                                        className="p-6 bg-white border border-black/5 mb-4 group active:bg-black/5"
                                    >
                                        <View className="flex-row justify-between items-start mb-4">
                                            <View className="flex-1 mr-4">
                                                <Text className="text-lg font-serif italic text-black/90 leading-6">{inv.clientName}</Text>
                                                <Text className="text-[10px] font-mono text-black/40 uppercase tracking-widest mt-1">
                                                    #{inv.invoiceNumber || 'DRAFT'}
                                                </Text>
                                            </View>
                                            <View className="flex-row items-center space-x-2">
                                                <Text className="text-sm font-mono font-bold mr-2">
                                                    ₹{Number(inv.totalAmount).toLocaleString()}
                                                </Text>
                                                {style.icon}
                                            </View>
                                        </View>

                                        <View className="flex-row justify-between items-center">
                                            <Text className="text-[9px] font-mono text-black/30 uppercase tracking-widest">
                                                Due: {new Date(inv.dueDate).toLocaleDateString()}
                                            </Text>
                                            <Text className={`text-[8px] font-mono font-bold uppercase tracking-wider ${style.color}`}>
                                                {inv.paymentStatus === 'PAID' ? 'PAID' : inv.status}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        ) : (
                            <View className="p-12 items-center justify-center border border-dashed border-black/10">
                                <FileText size={32} color="black" opacity={0.05} />
                                <Text className="text-[10px] font-mono text-black/20 uppercase tracking-widest mt-6 italic">
                                    No invoices found.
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
