// App.js — NoteKeeper Pro (TP24 · AP32 Full Version)
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ===== KEY PENYIMPANAN ASYNCSTORAGE =====
const NOTES_KEY = '@notekeeper_items';
const THEME_KEY = '@notekeeper_dark_mode';
const STATS_KEY = '@notekeeper_stats';

const CATEGORIES = ['Umum', 'Kuliah', 'Kerja', 'Pribadi'];

export default function App() {
  // ===== STATE UTAMA (LEVEL 1) =====
  const [notes, setNotes] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Umum');
  const [isLoaded, setIsLoaded] = useState(false);

  // ===== STATE PENGEMBANGAN (LEVEL 2 & 3) =====
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [totalCreated, setTotalCreated] = useState(0);

  // State untuk Modal Edit
  const [editingNote, setEditingNote] = useState(null);
  const [editText, setEditText] = useState('');

  // ===== READ: MUAT DATA SAAT APP DIBUKA =====
  useEffect(() => {
    async function loadData() {
      try {
        const savedNotes = await AsyncStorage.getItem(NOTES_KEY);
        if (savedNotes !== null) {
          setNotes(JSON.parse(savedNotes));
        }

        const savedTheme = await AsyncStorage.getItem(THEME_KEY);
        if (savedTheme !== null) {
          setDarkMode(JSON.parse(savedTheme));
        }

        const savedStats = await AsyncStorage.getItem(STATS_KEY);
        if (savedStats !== null) {
          const parsedStats = JSON.parse(savedStats);
          setTotalCreated(parsedStats.totalCreated || 0);
        }
      } catch (err) {
        Alert.alert('Error', 'Gagal memuat data dari penyimpanan lokal.');
      } finally {
        setIsLoaded(true);
      }
    }

    loadData();
  }, []);

  // ===== SIMPAN CATATAN OTOMATIS SETIAP BERUBAH =====
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes)).catch(() => {});
  }, [notes, isLoaded]);

  // ===== SIMPAN TEMA DARK MODE =====
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(THEME_KEY, JSON.stringify(darkMode)).catch(() => {});
  }, [darkMode, isLoaded]);

  // ===== SIMPAN STATISTIK =====
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(
      STATS_KEY,
      JSON.stringify({ totalCreated })
    ).catch(() => {});
  }, [totalCreated, isLoaded]);

  // ===== CREATE: TAMBAH CATATAN BARU =====
  function handleAddNote() {
    const trimmed = inputText.trim();
    if (!trimmed) {
      Alert.alert('Input Kosong', 'Tuliskan isi catatan terlebih dahulu!');
      return;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const formattedTime = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNote = {
      id: Date.now().toString(),
      text: trimmed,
      category: selectedCategory,
      completed: false,
      createdAt: `${formattedDate}, ${formattedTime}`,
    };

    setNotes((prev) => [newNote, ...prev]);
    setTotalCreated((prev) => prev + 1);
    setInputText('');
  }

  // ===== UPDATE: TOGGLE STATUS SELESAI =====
  function handleToggleComplete(id) {
    setNotes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }

  // ===== UPDATE: BUKA MODAL & SIMPAN EDIT =====
  function openEditModal(item) {
    setEditingNote(item);
    setEditText(item.text);
  }

  function handleSaveEdit() {
    const trimmed = editText.trim();
    if (!trimmed) {
      Alert.alert('Input Kosong', 'Isi catatan tidak boleh kosong!');
      return;
    }

    setNotes((prev) =>
      prev.map((item) =>
        item.id === editingNote.id ? { ...item, text: trimmed } : item
      )
    );
    setEditingNote(null);
    setEditText('');
  }

  // ===== DELETE: KONFIRMASI & HAPUS SATU ITEM =====
  function handleDeleteNote(id) {
    Alert.alert(
      'Konfirmasi Hapus',
      'Apakah kamu yakin ingin menghapus catatan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            setNotes((prev) => prev.filter((item) => item.id !== id));
          },
        },
      ]
    );
  }

  // ===== HAPUS SEMUA (HANYA KEY CATATAN) =====
  function handleClearAll() {
    if (notes.length === 0) return;

    Alert.alert(
      'Hapus Semua Catatan',
      'Semua catatan akan dihapus (pengaturan Dark Mode tetap tersimpan). Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            setNotes([]);
            await AsyncStorage.removeItem(NOTES_KEY);
          },
        },
      ]
    );
  }

  // ===== FILTER SEARCH & KATEGORI =====
  const filteredNotes = useMemo(() => {
    return notes.filter((item) => {
      const matchCategory =
        filterCategory === 'Semua' || item.category === filterCategory;
      const matchSearch = item.text
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [notes, filterCategory, searchQuery]);

  const completedCount = notes.filter((n) => n.completed).length;

  // Warna dinamis berdasarkan Dark Mode
  const theme = darkMode ? darkStyles : lightStyles;

  return (
    <SafeAreaView style={[styles.container, theme.bg]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* HEADER + TOGGLE DARK MODE */}
        <View style={styles.header}>
          <Text style={[styles.title, theme.text]}>📝 NoteKeeper</Text>
          <TouchableOpacity
            style={[styles.themeBtn, theme.card]}
            onPress={() => setDarkMode((prev) => !prev)}
          >
            <Text style={[styles.themeBtnText, theme.text]}>
              {darkMode ? '☀️ Light' : '🌙 Dark'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* STATISTIK TERSIMPAN */}
        <View style={[styles.statsRow, theme.card]}>
          <Text style={[styles.statText, theme.subText]}>
            Aktif: <Text style={[styles.statBold, theme.text]}>{notes.length}</Text>
          </Text>
          <Text style={[styles.statText, theme.subText]}>
            Selesai: <Text style={[styles.statBold, { color: '#00b894' }]}>{completedCount}</Text>
          </Text>
          <Text style={[styles.statText, theme.subText]}>
            Total Dibuat: <Text style={[styles.statBold, theme.text]}>{totalCreated}</Text>
          </Text>
        </View>

        {/* FORM CREATE */}
        <View style={styles.inputSection}>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, theme.card, theme.text]}
              placeholder="Tulis catatan baru..."
              placeholderTextColor={darkMode ? '#94a3b8' : '#888'}
              value={inputText}
              onChangeText={setInputText}
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleAddNote}>
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Pilih Kategori untuk Catatan Baru */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catRow}
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    active ? styles.catChipActive : theme.card,
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      active ? { color: '#fff', fontWeight: 'bold' } : theme.subText,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* SEARCH BAR & HAPUS SEMUA */}
        <View style={styles.searchRow}>
          <TextInput
            style={[styles.searchInput, theme.card, theme.text]}
            placeholder="🔎 Cari catatan..."
            placeholderTextColor={darkMode ? '#94a3b8' : '#888'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {notes.length > 0 && (
            <TouchableOpacity style={styles.clearAllBtn} onPress={handleClearAll}>
              <Text style={styles.clearAllText}>🧹</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* FILTER KATEGORI TAMPILAN */}
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.catRow, { paddingHorizontal: 16 }]}
          >
            {['Semua', ...CATEGORIES].map((cat) => {
              const active = filterCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.filterChip,
                    active ? styles.filterChipActive : theme.card,
                  ]}
                  onPress={() => setFilterCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      active ? { color: '#fff', fontWeight: 'bold' } : theme.subText,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* FLATLIST DAFTAR CATATAN */}
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 6, flexGrow: 1 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🗒️</Text>
              <Text style={[styles.emptyTitle, theme.text]}>
                {notes.length === 0
                  ? 'Belum ada catatan tersimpan'
                  : 'Catatan tidak ditemukan'}
              </Text>
              <Text style={[styles.emptySub, theme.subText]}>
                {notes.length === 0
                  ? 'Tambahkan catatan pertamamu di atas!'
                  : 'Coba kata kunci atau kategori lain.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.noteCard, theme.card]}>
              <TouchableOpacity
                style={styles.noteContent}
                onPress={() => handleToggleComplete(item.id)}
              >
                <View style={styles.noteMeta}>
                  <Text style={styles.noteBadge}>{item.category}</Text>
                  <Text style={[styles.noteDate, theme.subText]}>
                    {item.createdAt}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.noteText,
                    theme.text,
                    item.completed && styles.noteCompleted,
                  ]}
                >
                  {item.completed ? '✅ ' : '⬜ '}
                  {item.text}
                </Text>
              </TouchableOpacity>

              <View style={styles.actionBtns}>
                <TouchableOpacity
                  style={styles.editIconBtn}
                  onPress={() => openEditModal(item)}
                >
                  <Text style={{ fontSize: 16 }}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteIconBtn}
                  onPress={() => handleDeleteNote(item.id)}
                >
                  <Text style={{ fontSize: 16 }}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />

        {/* MODAL EDIT CATATAN */}
        <Modal
          visible={editingNote !== null}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setEditingNote(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, theme.card]}>
              <Text style={[styles.modalTitle, theme.text]}>Edit Catatan</Text>
              <TextInput
                style={[styles.modalInput, theme.bg, theme.text]}
                value={editText}
                onChangeText={setEditText}
                multiline
                autoFocus
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEditingNote(null)}
                >
                  <Text style={styles.modalCancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleSaveEdit}
                >
                  <Text style={styles.modalSaveText}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ===== TEMA WARNA =====
const lightStyles = StyleSheet.create({
  bg: { backgroundColor: '#f1f5f9' },
  card: { backgroundColor: '#ffffff' },
  text: { color: '#0f172a' },
  subText: { color: '#64748b' },
});

const darkStyles = StyleSheet.create({
  bg: { backgroundColor: '#0f172a' },
  card: { backgroundColor: '#1e293b' },
  text: { color: '#f8fafc' },
  subText: { color: '#94a3b8' },
});

// ===== STYLES =====
const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  title: { fontSize: 24, fontWeight: 'bold' },
  themeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    elevation: 2,
  },
  themeBtnText: { fontSize: 13, fontWeight: '600' },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
  },
  statText: { fontSize: 13 },
  statBold: { fontWeight: 'bold' },

  inputSection: { paddingHorizontal: 16, marginBottom: 8 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    fontSize: 15,
    elevation: 1,
  },
  addBtn: {
    backgroundColor: '#00b894',
    width: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  addBtnText: { color: '#fff', fontSize: 26, fontWeight: 'bold' },

  catRow: { paddingBottom: 6, gap: 6 },
  catChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 6,
    elevation: 1,
  },
  catChipActive: { backgroundColor: '#00b894' },
  filterChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 6,
    elevation: 1,
  },
  filterChipActive: { backgroundColor: '#3b82f6' },
  catChipText: { fontSize: 12 },

  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    fontSize: 14,
    elevation: 1,
  },
  clearAllBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearAllText: { fontSize: 18 },

  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  noteContent: { flex: 1, paddingRight: 8 },
  noteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  noteBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#00b894',
    textTransform: 'uppercase',
  },
  noteDate: { fontSize: 11 },
  noteText: { fontSize: 15, lineHeight: 21 },
  noteCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.55,
  },

  actionBtns: { flexDirection: 'row', gap: 6 },
  editIconBtn: { padding: 6 },
  deleteIconBtn: { padding: 6 },

  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyEmoji: { fontSize: 44, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold' },
  emptySub: { fontSize: 13, marginTop: 4, textAlign: 'center' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  modalInput: {
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#64748b',
  },
  modalCancelText: { color: '#fff', fontWeight: 'bold' },
  modalSaveBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#00b894',
  },
  modalSaveText: { color: '#fff', fontWeight: 'bold' },
});