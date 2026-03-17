import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, ArrowLeft, Layers } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function ProjectsScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchProjects = async () => {
        try {
            // Fetching from the existing web API
            const data = await mobileApi.get('/projects');
            setProjects(data);
        } catch (error) {
            console.error("Failed to fetch projects");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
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
                        <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Operational Registry</Text>
                        <Text className="text-3xl font-serif italic tracking-tighter mt-1">Active Projects</Text>
                    </View>
                </View>

                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator color="black" />
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {projects.length > 0 ? (
                            projects.map((project) => (
                                <TouchableOpacity
                                    key={project.id}
                                    className="p-8 bg-white border border-black/5 mb-6 group active:bg-black/5"
                                    onPress={() => {
                                        // Potential navigation to details
                                    }}
                                >
                                    <View className="flex-row justify-between items-start mb-6">
                                        <View className="flex-1 mr-4">
                                            <Text className="text-xl font-serif italic text-black/90">{project.name}</Text>
                                            <Text className="text-[9px] font-mono text-black/40 uppercase tracking-widest mt-2">{project.department?.name || 'General'}</Text>
                                        </View>
                                        <View className={`h-2 w-2 rounded-full ${project.status === 'ACTIVE' ? 'bg-green-500' : 'bg-orange-400'}`} />
                                    </View>

                                    <View className="h-[1px] bg-black/5 w-full mb-6" />

                                    <View className="flex-row justify-between items-end">
                                        <View>
                                            <Text className="text-[8px] font-mono text-black/20 uppercase tracking-widest mb-1">Status</Text>
                                            <Text className="text-[10px] font-mono font-bold text-black/70">{project.status}</Text>
                                        </View>
                                        <ChevronRight size={16} color="black" opacity={0.2} />
                                    </View>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <View className="p-12 items-center justify-center border border-dashed border-black/10">
                                <Layers size={32} color="black" opacity={0.05} />
                                <Text className="text-[10px] font-mono text-black/20 uppercase tracking-widest mt-6 italic">
                                    No active initiatives found.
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
