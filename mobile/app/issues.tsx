import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function IssuesScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [issues, setIssues] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchIssues = async () => {
        try {
            const data = await mobileApi.get('/issues');
            setIssues(data);
        } catch (error) {
            console.error("Failed to fetch issues");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'HIGH': return 'text-red-500';
            case 'MEDIUM': return 'text-orange-500';
            case 'LOW': return 'text-blue-500';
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
                            <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Quality Control</Text>
                            <Text className="text-3xl font-serif italic tracking-tighter mt-1">Issues</Text>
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
                        {issues.length > 0 ? (
                            issues.map((issue) => (
                                <TouchableOpacity
                                    key={issue.id}
                                    className="p-6 bg-white border border-black/5 mb-4 group active:bg-black/5"
                                >
                                    <View className="flex-row justify-between items-start mb-3">
                                        <View className="flex-1 mr-4">
                                            <Text className="text-lg font-serif italic text-black/90 leading-6">{issue.title}</Text>
                                            <Text className={`text-[9px] font-mono uppercase tracking-widest mt-2 ${getSeverityColor(issue.severity)}`}>
                                                {issue.severity} // {issue.status}
                                            </Text>
                                        </View>
                                        {issue.status === 'DONE' ? (
                                            <CheckCircle size={16} color="green" strokeWidth={1.5} />
                                        ) : (
                                            <AlertCircle size={16} color="black" opacity={0.2} strokeWidth={1.5} />
                                        )}
                                    </View>

                                    {issue.project && (
                                        <Text className="text-[10px] font-mono text-black/30 mt-2">
                                            {issue.project.name}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            ))
                        ) : (
                            <View className="p-12 items-center justify-center border border-dashed border-black/10">
                                <AlertCircle size={32} color="black" opacity={0.05} />
                                <Text className="text-[10px] font-mono text-black/20 uppercase tracking-widest mt-6 italic">
                                    No issues reported.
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
