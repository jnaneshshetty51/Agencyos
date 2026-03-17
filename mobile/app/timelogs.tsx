import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Clock, Save, Calendar } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect } from 'react';
import { mobileApi } from '../services/api';

export default function TimeLogsScreen() {
    const router = useRouter();
    const navigation = useNavigation();

    const [projects, setProjects] = useState<any[]>([]);
    const [recentLogs, setRecentLogs] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [selectedProject, setSelectedProject] = useState<string>('');
    const [duration, setDuration] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [projData, logsData] = await Promise.all([
                mobileApi.get('/projects?status=ACTIVE'),
                mobileApi.get('/timelogs')
            ]);
            setProjects(projData);
            setRecentLogs(logsData);

            if (projData.length > 0) {
                setSelectedProject(projData[0].id);
            }
        } catch (error) {
            console.error("Failed to load time data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!duration || !selectedProject) {
            Alert.alert("Missing Fields", "Please enter duration and select a project.");
            return;
        }

        setSubmitting(true);
        try {
            await mobileApi.post('/timelogs', {
                duration,
                projectId: selectedProject,
                description: description || "Mobile Log",
                date: new Date().toISOString()
            });

            setDuration('');
            setDescription('');
            Alert.alert("Success", "Time logged successfully.");

            // Refresh logs
            const newLogs = await mobileApi.get('/timelogs');
            setRecentLogs(newLogs);
        } catch (error) {
            Alert.alert("Error", "Failed to save time log.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#FAF9F6]">
            <ScrollView className="flex-1 px-8 py-12">
                {/* Header */}
                <View className="flex-row items-center mb-12">
                    <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : router.replace('/')} className="mr-6 p-2 -ml-2">
                        <ArrowLeft size={20} color="black" strokeWidth={1.5} />
                    </TouchableOpacity>
                    <View>
                        <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Billable Hours</Text>
                        <Text className="text-3xl font-serif italic tracking-tighter mt-1">Time Logs</Text>
                    </View>
                </View>

                {loading ? (
                    <ActivityIndicator color="black" />
                ) : (
                    <>
                        {/* Entry Form */}
                        <View className="bg-white p-6 border border-black/5 mb-12">
                            <Text className="text-[10px] font-mono uppercase tracking-widest text-black/30 mb-4">New Entry</Text>

                            {/* Project Selector (Simple Scroll for now) */}
                            <Text className="text-sm font-serif mb-2">Project</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6 -mx-2 px-2 pb-2">
                                {projects.map(p => (
                                    <TouchableOpacity
                                        key={p.id}
                                        onPress={() => setSelectedProject(p.id)}
                                        className={`mr-3 px-4 py-2 border ${selectedProject === p.id ? 'bg-black border-black' : 'bg-white border-black/10'}`}
                                    >
                                        <Text className={`text-xs font-mono font-bold ${selectedProject === p.id ? 'text-white' : 'text-black/60'}`}>
                                            {p.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            <Text className="text-sm font-serif mb-2">Duration (Hours)</Text>
                            <TextInput
                                value={duration}
                                onChangeText={setDuration}
                                keyboardType="numeric"
                                placeholder="e.g. 1.5"
                                className="bg-[#FAF9F6] border border-black/5 p-4 mb-4 font-mono text-lg"
                            />

                            <Text className="text-sm font-serif mb-2">Description</Text>
                            <TextInput
                                value={description}
                                onChangeText={setDescription}
                                placeholder="What did you work on?"
                                className="bg-[#FAF9F6] border border-black/5 p-4 mb-6 font-serif"
                            />

                            <TouchableOpacity
                                onPress={handleSave}
                                disabled={submitting}
                                className="bg-black p-4 items-center justify-center flex-row"
                            >
                                {submitting ? (
                                    <ActivityIndicator color="white" size="small" />
                                ) : (
                                    <>
                                        <Save size={16} color="white" />
                                        <Text className="text-white font-mono text-xs uppercase tracking-widest ml-2 font-bold">Log Time</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Recent Logs */}
                        <Text className="text-[10px] font-mono uppercase tracking-widest text-black/30 mb-6">Recent Activity</Text>
                        {recentLogs.map((log: any) => (
                            <View key={log.id} className="flex-row items-center justify-between py-4 border-b border-black/5">
                                <View>
                                    <Text className="text-base font-serif italic text-black/80">{log.project?.name || 'Unknown'}</Text>
                                    <Text className="text-xs text-black/40 mt-1">{log.description || 'No description'}</Text>
                                </View>
                                <View className="items-end">
                                    <Text className="text-lg font-mono font-bold">{log.duration} h</Text>
                                    <Text className="text-[8px] font-mono text-black/20 uppercase">{new Date(log.date).toLocaleDateString()}</Text>
                                </View>
                            </View>
                        ))}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
