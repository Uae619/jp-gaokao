// 设置页 — v2.5: 震动开关 + 彩蛋
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Modal, Image, Dimensions,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { RADIUS, RADIUS_SM, RADIUS_XS, FONT } from '../theme';
import {
  getAIConfig, saveAIConfig, getProviders, isAIConfigured,
} from '../lib/ai-service';
import {
  exportAllData, clearAllUserData,
  getVibrationEnabled, setVibrationEnabled,
} from '../storage';

const { width, height } = Dimensions.get('window');

export default function SettingsScreen({ navigation }) {
  const { colors, shadows, isDark, mode, setThemeMode } = useTheme();

  const [aiProvider, setAiProvider] = useState('deepseek');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState('deepseek-chat');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [vibration, setVibration] = useState(true);

  // 彩蛋
  const [eggVisible, setEggVisible] = useState(false);

  useEffect(() => {
    loadConfig();
    getVibrationEnabled().then(v => setVibration(v));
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

  const toggleVibration = async (val) => {
    setVibration(val);
    await setVibrationEnabled(val);
  };

  const providers = getProviders();
  const providerNames = Object.keys(providers);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <Text style={styles.headerTitle}>设置</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 外观 */}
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
          {/* 震动开关 */}
          <View style={[styles.switchRow, { marginTop: 16 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.text }]}>触感震动</Text>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                答题反馈、卡片翻转时轻微震动
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.switchTrack, { backgroundColor: vibration ? colors.primary : colors.border }]}
              onPress={() => toggleVibration(!vibration)}
            >
              <View style={[styles.switchThumb, { alignSelf: vibration ? 'flex-end' : 'flex-start' }]} />
            </TouchableOpacity>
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

        {/* 彩蛋 */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, ...shadows }]}>
          <TouchableOpacity
            style={[styles.eggTrigger, { borderColor: colors.accent }]}
            onPress={() => setEggVisible(true)}
          >
            <Text style={[styles.eggTriggerText, { color: colors.accent }]}>彩蛋</Text>
            <Text style={[styles.eggTriggerHint, { color: colors.textSecondary }]}>丑橘…不丑…</Text>
          </TouchableOpacity>
        </View>

        {/* 数据管理 */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, ...shadows }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>数据管理</Text>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: colors.primary }]}
            onPress={async () => {
              await exportAllData();
              Alert.alert('导出成功', '数据已备份到本地存储');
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

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* 彩蛋弹窗 */}
      <Modal visible={eggVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.eggOverlay}
          activeOpacity={1}
          onPress={() => setEggVisible(false)}
        >
          <View style={[styles.eggBox, { backgroundColor: colors.cardBg }]}>
            <Image
              source={require('../assets/egg.gif')}
              style={styles.eggGif}
              resizeMode="contain"
            />
            <Text style={[styles.eggText, { color: colors.text }]}>丑橘…不丑…</Text>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: FONT.xl, fontWeight: '700', color: '#FFF' },
  section: { marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: RADIUS_SM },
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
  // 震动开关
  switchRow: { flexDirection: 'row', alignItems: 'center' },
  switchTrack: {
    width: 52, height: 30, borderRadius: 15,
    justifyContent: 'center', paddingHorizontal: 3,
  },
  switchThumb: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFF',
  },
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
  saveBtn: { marginTop: 16, padding: 14, borderRadius: RADIUS_SM, alignItems: 'center' },
  saveBtnText: { fontSize: FONT.md, fontWeight: '700', color: '#FFF' },
  actionBtn: { padding: 14, borderRadius: RADIUS_SM, borderWidth: 1.5, alignItems: 'center' },
  actionBtnText: { fontSize: FONT.sm, fontWeight: '600' },
  // 彩蛋按钮
  eggTrigger: {
    padding: 14, borderRadius: RADIUS_SM, borderWidth: 2, alignItems: 'center',
  },
  eggTriggerText: { fontSize: FONT.md, fontWeight: '700' },
  eggTriggerHint: { fontSize: FONT.xs, marginTop: 4 },
  // 彩蛋弹窗
  eggOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center', alignItems: 'center',
  },
  eggBox: {
    width: width * 0.66, height: height * 0.45,
    borderRadius: RADIUS, padding: 16, alignItems: 'center',
    justifyContent: 'center',
  },
  eggGif: { width: '100%', height: '75%' },
  eggText: { fontSize: FONT.lg, fontWeight: '700', marginTop: 12 },
});
