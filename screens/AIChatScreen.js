// AI 学习助手 — v2.3 状态记忆 + 分类展示
import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../lib/theme-context';
import { RADIUS, RADIUS_SM, FONT } from '../theme';
import { chatWithAI, isAIConfigured } from '../lib/ai-service';
import {
  getChatHistoryList, saveChatSession, deleteChatSession,
} from '../storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORE_MODE = '@jp_gaokao/ai_mode';

function generateId() {
  return 'chat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const MODES = [
  { label: '单词', mode: 'word', hint: '输入要查询的日语单词', desc: '查询单词读音、释义、例句' },
  { label: '语法', mode: 'grammar', hint: '输入要讲解的语法点', desc: '解析语法结构、接续方式' },
  { label: '作文', mode: 'writing', hint: '粘贴日语作文获取批改', desc: '语法纠错、结构优化、评分' },
  { label: '自由', mode: 'free', hint: '随意提问日语学习相关问题', desc: '任何日语学习话题' },
];

const MODE_LABELS = { word: '单词', grammar: '语法', writing: '作文', free: '自由' };

export default function AIChatScreen({ navigation }) {
  const { colors, shadows } = useTheme();
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('free');
  const [showHistory, setShowHistory] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('all');
  const scrollRef = useRef(null);

  // 状态记忆（同 WordScreen 模式）
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useFocusEffect(
    useCallback(() => {
      loadSessions();
      // 恢复上次模式
      (async () => {
        try {
          const savedMode = await AsyncStorage.getItem(STORE_MODE);
          if (savedMode) setMode(savedMode);
        } catch (e) {}
      })();
      return () => {
        AsyncStorage.setItem(STORE_MODE, modeRef.current).catch(() => {});
      };
    }, [])
  );

  const loadSessions = async () => {
    const list = await getChatHistoryList();
    setSessions(list);
  };

  const newSession = () => {
    const id = generateId();
    setActiveSessionId(id);
    setMessages([]);
    setShowHistory(false);
  };

  const openSession = (session) => {
    setActiveSessionId(session.id);
    setMessages(session.messages || []);
    // 恢复该会话的模式
    if (session.mode) setMode(session.mode);
    setShowHistory(false);
  };

  const saveCurrentSession = async (msgs) => {
    if (!activeSessionId || msgs.length === 0) return;
    const title = msgs.find(m => m.role === 'user')?.content?.slice(0, 30) || '新对话';
    const session = {
      id: activeSessionId,
      title,
      messages: msgs.slice(-100),
      mode,
    };
    await saveChatSession(session);
    await loadSessions();
  };

  const removeSession = async (id) => {
    await deleteChatSession(id);
    if (activeSessionId === id) {
      setActiveSessionId(null);
      setMessages([]);
    }
    await loadSessions();
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    // 切换模式时新建会话
    const id = generateId();
    setActiveSessionId(id);
    setMessages([]);
  };

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const checkConfig = await isAIConfigured();
    if (!checkConfig) {
      Alert.alert('未配置 AI', '请先在设置页面配置 AI API Key', [
        { text: '取消' },
        { text: '去设置', onPress: () => navigation.navigate('Settings') },
      ]);
      return;
    }

    let sid = activeSessionId;
    if (!sid) {
      sid = generateId();
      setActiveSessionId(sid);
    }

    const userMsg = { role: 'user', content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const aiReply = await chatWithAI([...history, userMsg], { systemPrompt: null });
      const final = [...updated, { role: 'assistant', content: aiReply }];
      setMessages(final);
      saveCurrentSession(final);
    } catch (err) {
      const final = [...updated, { role: 'assistant', content: `错误：${err.message}`, isError: true }];
      setMessages(final);
      saveCurrentSession(final);
    } finally {
      setLoading(false);
    }
  };

  // 历史列表按模式筛选
  const filteredSessions = historyFilter === 'all'
    ? sessions
    : sessions.filter(s => s.mode === historyFilter);

  // ─── 历史会话列表 ───
  if (showHistory) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
          <TouchableOpacity onPress={() => setShowHistory(false)}>
            <Text style={styles.headerBackText}>返回</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>对话记录</Text>
          <TouchableOpacity onPress={newSession}>
            <Text style={styles.headerActionText}>新建</Text>
          </TouchableOpacity>
        </View>

        {/* 历史分类筛选 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {['all', 'free', 'word', 'grammar', 'writing'].map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterBtn, historyFilter === f && { backgroundColor: colors.primary }]}
              onPress={() => setHistoryFilter(f)}
            >
              <Text style={[styles.filterText, historyFilter === f && { color: '#FFF' }]}>
                {f === 'all' ? '全部' : MODE_LABELS[f]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filteredSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>暂无对话记录</Text>
          </View>
        ) : (
          <FlatList
            data={filteredSessions}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.historyItem, { backgroundColor: colors.cardBg, ...shadows }]}
                onPress={() => openSession(item)}
                onLongPress={() => {
                  Alert.alert('删除对话', '确定要删除这条对话记录吗？', [
                    { text: '取消', style: 'cancel' },
                    { text: '删除', style: 'destructive', onPress: () => removeSession(item.id) },
                  ]);
                }}
              >
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={[styles.modeTag, { backgroundColor: colors.primaryLight + '30' }]}>
                      <Text style={[styles.modeTagText, { color: colors.primary }]}>
                        {MODE_LABELS[item.mode] || '自由'}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.historyTitle, { color: colors.text }]} numberOfLines={1}>
                    {item.title || '新对话'}
                  </Text>
                  <Text style={[styles.historyMeta, { color: colors.textSecondary }]}>
                    {item.messages?.length || 0} 条消息 · {item.updatedAt?.slice(0, 10) || ''}
                  </Text>
                </View>
                <Text style={[styles.historyArrow, { color: colors.textLight }]}>进入</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    );
  }

  // ─── 主界面 ───
  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <TouchableOpacity onPress={() => setShowHistory(true)}>
          <Text style={styles.headerActionText}>历史</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI 学习助手</Text>
        <TouchableOpacity onPress={newSession}>
          <Text style={styles.headerActionText}>新建</Text>
        </TouchableOpacity>
      </View>

      {/* 模式选择 — 2x2 网格 */}
      <View style={styles.modeGrid}>
        {MODES.map(m => (
          <TouchableOpacity
            key={m.mode}
            style={[
              styles.modeCard,
              { backgroundColor: colors.cardBg, ...shadows },
              mode === m.mode && { borderColor: colors.primary, borderWidth: 2 },
            ]}
            onPress={() => changeMode(m.mode)}
          >
            <Text style={[styles.modeLabel, mode === m.mode && { color: colors.primary }]}>
              {m.label}
            </Text>
            <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>{m.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 当前模式指示 */}
      <View style={[styles.currentModeBar, { backgroundColor: colors.primaryLight + '20' }]}>
        <Text style={[styles.currentModeText, { color: colors.primary }]}>
          当前：{MODE_LABELS[mode]}模式
        </Text>
      </View>

      {/* 聊天区域 */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.chatArea}
          contentContainerStyle={{ flexGrow: 1 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>
                {MODES.find(m => m.mode === mode)?.hint || '我是你的日语学习AI助手'}
              </Text>
            </View>
          )}
          {messages.map((msg, i) => (
            <View
              key={i}
              style={[
                styles.bubble,
                msg.role === 'user'
                  ? [styles.userBubble, { backgroundColor: colors.primary }]
                  : [styles.aiBubble, { backgroundColor: colors.cardBg, ...shadows }],
              ]}
            >
              <Text style={[
                styles.bubbleText,
                msg.role === 'user' ? { color: '#FFF' } : { color: colors.text },
                msg.isError && { color: colors.error },
              ]}>
                {msg.content}
              </Text>
            </View>
          ))}
          {loading && (
            <View style={[styles.bubble, styles.aiBubble, { backgroundColor: colors.cardBg }]}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.bubbleText, { color: colors.textSecondary, marginLeft: 8 }]}>
                AI 正在思考...
              </Text>
            </View>
          )}
        </ScrollView>

        {/* 输入栏 */}
        <View style={[styles.inputBar, { backgroundColor: colors.cardBg, borderTopColor: colors.border }]}>
          <TextInput
            style={[styles.chatInput, { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }]}
            placeholder={
              mode === 'word' ? '输入单词，如：食べる' :
              mode === 'grammar' ? '输入语法，如：ている' :
              mode === 'writing' ? '粘贴作文...' :
              '提问日语学习问题...'
            }
            placeholderTextColor={colors.textLight}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: (!input.trim() || loading) ? 0.5 : 1 }]}
            onPress={() => sendMessage(input)}
            disabled={loading || !input.trim()}
          >
            <Text style={styles.sendBtnText}>发送</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 55, paddingBottom: 20, paddingHorizontal: 16,
  },
  headerTitle: { fontSize: FONT.xl, fontWeight: '700', color: '#FFF' },
  headerBackText: { fontSize: FONT.sm, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  headerActionText: { fontSize: FONT.sm, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },

  // 模式网格
  modeGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 12, paddingTop: 10, gap: 8,
  },
  modeCard: {
    width: '47%', padding: 14, borderRadius: RADIUS_SM,
    borderWidth: 2, borderColor: 'transparent',
  },
  modeLabel: { fontSize: FONT.md, fontWeight: '700' },
  modeDesc: { fontSize: FONT.xs, marginTop: 4 },
  currentModeBar: {
    marginHorizontal: 12, marginTop: 8, paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: 12, alignSelf: 'flex-start',
  },
  currentModeText: { fontSize: FONT.xs, fontWeight: '600' },

  // 聊天
  chatArea: { flex: 1, paddingHorizontal: 16 },
  emptyState: { alignItems: 'center', marginTop: 60, padding: 20 },
  emptyHint: { fontSize: FONT.md, textAlign: 'center', lineHeight: 24 },
  emptyText: { fontSize: FONT.md, textAlign: 'center', marginTop: 20 },
  bubble: {
    marginVertical: 4, padding: 14, borderRadius: 18, maxWidth: '85%',
  },
  userBubble: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  aiBubble: { alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: FONT.sm, lineHeight: 22 },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    padding: 12, borderTopWidth: 1,
  },
  chatInput: {
    flex: 1, padding: 12, borderRadius: RADIUS_SM, borderWidth: 1,
    fontSize: FONT.sm, maxHeight: 100,
  },
  sendBtn: {
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: RADIUS_SM,
  },
  sendBtnText: { fontSize: FONT.sm, fontWeight: '700', color: '#FFF' },

  // 历史列表
  filterRow: { paddingHorizontal: 12, paddingVertical: 8, maxHeight: 44 },
  filterBtn: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.05)', marginRight: 8,
  },
  filterText: { fontSize: FONT.xs, fontWeight: '600' },
  historyItem: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginVertical: 4,
    padding: 16, borderRadius: RADIUS_SM,
  },
  historyTitle: { fontSize: FONT.md, fontWeight: '600', marginTop: 4 },
  historyMeta: { fontSize: FONT.xs, marginTop: 4 },
  historyArrow: { fontSize: FONT.sm, marginLeft: 8 },
  modeTag: {
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
  },
  modeTagText: { fontSize: 10, fontWeight: '600' },
});
