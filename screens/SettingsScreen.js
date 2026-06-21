// 设置页 — API Key 配置 + 深色模式 + 数据管理
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Switch, Alert,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { RADIUS, RADIUS_SM, RADIUS_XS, FONT } from '../theme';
import {
  getAIConfig, saveAIConfig, getProviders, isAIConfigured,
} from '../lib/ai-service';
import { exportAllData, importAllData, clearAllUserData, getFullStats } from '../storage';

export default function SettingsScreen({ navigation }) {
  const { colors, shadows, isDark, mode, setThemeMode } = useTheme();

  // AI Config
  const [aiProvider, setAiProvider] = useState('deepseek');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState('deepseek-chat');
  const [aiConfigured, setAiConfigured] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    const config = await getAIConfig();
    if (config) {
      setAiProvider(config.provider || 'deepseek');
      setAiApiKey(config.apiKey || '');
      setAiModel(config.model || 'deepseek-chat');
    }
    const ready = await isAIConfigured();
    setAiConfigured(ready);
  };

  const saveConfig = async () => {
    if (!aiApiKey.trim()) {
      Alert.alert('错误', '请输入 API Key');
      return;
    }
    await saveAIConfig({ provider: aiProvider, apiKey: aiApiKey.trim(), model: aiModel });
    setAiConfigured(true);
    Alert.alert('成功', 'AI 配置已保存');
  };

  const providers = getProviders();
  const providerNames = Object.keys(providers);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <Text style={styles.headerTitle}>设置</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 深色模式 */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, ...shadows }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>外观</Text>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>深色模式</Text>
            <View style={styles.toggleRow}>
              {[
                { key: 'light', label: '浅色' },
                { key: 'dark', label: '深色' },
                { key: 'system', label: '系统' },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.toggleBtn, mode === opt.key && { backgroundColor: colors.primary }]}
                  onPress={() => setThemeMode(opt.key)}
                >
                  <Text style={[styles.toggleText, mode === opt.key && { color: '#FFF' }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* AI 配置 */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, ...shadows }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            AI 配置 {aiConfigured ? '(已配置)' : '(未配置)'}
          </Text>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            接入 AI 后可使用单词详解、作文批改、语法问答等功能。API Key 仅存储在本地。
          </Text>

          <Text style={[styles.label, { color: colors.text, marginTop: 12 }]}>提供商</Text>
          <View style={styles.chipRow}>
            {providerNames.map(p => (
              <TouchableOpacity
                key={p}
                style={[styles.chip, aiProvider === p && { backgroundColor: colors.primary }]}
                onPress={() => { setAiProvider(p); setAiModel(providers[p].models[0]); }}
              >
                <Text style={[styles.chipText, aiProvider === p && { color: '#FFF' }]}>
                  {providers[p].name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.text, marginTop: 12 }]}>API Key</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }]}
            placeholder="输入你的 API Key"
            placeholderTextColor={colors.textLight}
            value={aiApiKey}
            onChangeText={setAiApiKey}
            secureTextEntry
          />

          <Text style={[styles.label, { color: colors.text, marginTop: 12 }]}>模型</Text>
          <View style={styles.chipRow}>
            {(providers[aiProvider]?.models || []).map(m => (
              <TouchableOpacity
                key={m}
                style={[styles.chip, aiModel === m && { backgroundColor: colors.primary }]}
                onPress={() => setAiModel(m)}
              >
                <Text style={[styles.chipText, aiModel === m && { color: '#FFF' }]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={saveConfig}>
            <Text style={styles.saveBtnText}>保存 AI 配置</Text>
          </TouchableOpacity>
        </View>

        {/* 数据管理 */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, ...shadows }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>数据管理</Text>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: colors.primary }]}
            onPress={async () => {
              const data = await exportAllData();
              Alert.alert('导出成功', '数据已准备好，可备份');
            }}
          >
            <Text style={[styles.actionBtnText, { color: colors.primary }]}>导出学习数据</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: colors.error, marginTop: 8 }]}
            onPress={() => {
              Alert.alert('确认重置', '将清除所有学习记录、错题本和进度。内置单词不受影响。确定要继续吗？', [
                { text: '取消', style: 'cancel' },
                {
                  text: '确认重置', style: 'destructive',
                  onPress: async () => {
                    await clearAllUserData();
                    Alert.alert('已重置', '所有学习记录已清除');
                  },
                },
              ]);
            }}
          >
            <Text style={[styles.actionBtnText, { color: colors.error }]}>重置学习记录</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: FONT.xl, fontWeight: '700', color: '#FFF' },
  section: {
    marginHorizontal: 16, marginTop: 16, padding: 16,
    borderRadius: RADIUS_SM,
  },
  sectionTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: 8 },
  label: { fontSize: FONT.sm, fontWeight: '600', marginBottom: 6 },
  hint: { fontSize: FONT.xs, lineHeight: 20 },
  row: { marginTop: 8 },
  toggleRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  toggleBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)', alignItems: 'center',
  },
  toggleText: { fontSize: FONT.sm, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  chipText: { fontSize: FONT.xs, fontWeight: '600' },
  input: {
    paddingHorizontal: 14, paddingVertical: 12, fontSize: FONT.sm,
    borderRadius: RADIUS_XS, borderWidth: 1,
  },
  saveBtn: {
    marginTop: 16, padding: 14, borderRadius: RADIUS_SM, alignItems: 'center',
  },
  saveBtnText: { fontSize: FONT.md, fontWeight: '700', color: '#FFF' },
  actionBtn: {
    padding: 14, borderRadius: RADIUS_SM, borderWidth: 1.5, alignItems: 'center',
  },
  actionBtnText: { fontSize: FONT.sm, fontWeight: '600' },
});
