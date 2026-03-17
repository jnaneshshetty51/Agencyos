import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Send, MessageSquare } from 'lucide-react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { mobileApi } from '../services/api';
import { authService } from '../services/auth';

export default function MessagesScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const [messages, setMessages] = useState<any[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const flatListRef = useRef<FlatList>(null);

    // Initial Load & User Setup
    useEffect(() => {
        loadUser();
        fetchMessages();
    }, []);

    // Polling for "Realtime" effect (every 3s)
    useEffect(() => {
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, []);

    const loadUser = async () => {
        const user = await authService.getUser();
        setCurrentUser(user);
    };

    const fetchMessages = async () => {
        try {
            // Defaulting to "COMPANY" context for the main HQ chat
            const data = await mobileApi.get('/messages?contextType=COMPANY');
            setMessages(data);
            if (loading) setLoading(false);
        } catch (error) {
            console.error("Failed to fetch messages");
        }
    };

    const sendMessage = async () => {
        if (!inputText.trim()) return;

        const textToSend = inputText;
        setInputText(''); // Optimistic clear
        setSending(true);

        try {
            await mobileApi.post('/messages', {
                content: textToSend,
                contextType: 'COMPANY'
            });
            await fetchMessages(); // Immediate refresh

            // Scroll to bottom
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        } catch (error) {
            console.error("Failed to send message");
            setInputText(textToSend); // Revert on failure
        } finally {
            setSending(false);
        }
    };

    const isMyMessage = (senderId: string) => {
        return currentUser?.id === senderId;
    };

    const renderItem = ({ item }: { item: any }) => {
        const isMine = isMyMessage(item.senderId);

        return (
            <View className={`mb-4 max-w-[80%] ${isMine ? 'self-end' : 'self-start'}`}>
                {!isMine && (
                    <Text className="text-[9px] font-mono text-black/40 mb-1 ml-1">{item.sender?.name}</Text>
                )}
                <View
                    className={`p-4 rounded-2xl ${isMine
                        ? 'bg-black rounded-tr-none'
                        : 'bg-white border border-black/5 rounded-tl-none'
                        }`}
                >
                    <Text className={`font-serif text-[15px] ${isMine ? 'text-white' : 'text-black/80'}`}>
                        {item.content}
                    </Text>
                </View>
                <Text className={`text-[8px] font-mono text-black/20 mt-1 mx-1 ${isMine ? 'text-right' : 'text-left'}`}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#FAF9F6]">
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1"
            >
                <View className="px-8 pt-6 pb-4 border-b border-black/5 bg-[#FAF9F6] z-10">
                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : router.replace('/')} className="mr-6 p-2 -ml-2">
                                <ArrowLeft size={20} color="black" strokeWidth={1.5} />
                            </TouchableOpacity>
                            <View>
                                <Text className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Secure Channel</Text>
                                <Text className="text-xl font-serif italic tracking-tighter mt-1">Headquarters</Text>
                            </View>
                        </View>
                        <MessageSquare size={20} color="black" opacity={0.1} />
                    </View>
                </View>

                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator color="black" />
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={{ padding: 32, paddingBottom: 20 }}
                        className="flex-1"
                        showsVerticalScrollIndicator={false}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    />
                )}

                {/* Input Area */}
                <View className="p-4 bg-white border-t border-black/5 pb-8">
                    <View className="flex-row items-center gap-4">
                        <TextInput
                            className="flex-1 bg-[#FAF9F6] p-4 rounded-xl font-serif text-black border border-black/5"
                            placeholder="Type a message..."
                            placeholderTextColor="#9CA3AF"
                            value={inputText}
                            onChangeText={setInputText}
                            multiline
                            maxLength={500}
                        />
                        <TouchableOpacity
                            onPress={sendMessage}
                            disabled={!inputText.trim() || sending}
                            className={`p-4 rounded-full ${!inputText.trim() ? 'bg-black/5' : 'bg-black'}`}
                        >
                            {sending ? (
                                <ActivityIndicator size="small" color="white" />
                            ) : (
                                <Send size={20} color={!inputText.trim() ? "black" : "white"} opacity={!inputText.trim() ? 0.2 : 1} strokeWidth={1.5} />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
