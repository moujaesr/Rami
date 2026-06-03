import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  getAllDatabases,
  DatabaseRecord,
  createDatabase,
  deleteDatabase,
  getDatabaseVerifiedCount,
  insertAssets,
} from '../db/assets';
import { parseExcelFile } from '../utils/excel';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'DatabaseList'>;
};

interface DatabaseWithStats extends DatabaseRecord {
  verified_count: number;
}

export default function DatabaseListScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const [databases, setDatabases] = useState<DatabaseWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadDatabases();
    }, [])
  );

  async function loadDatabases() {
    setLoading(true);
    try {
      const dbs = await getAllDatabases();
      const withStats = await Promise.all(
        dbs.map(async (db) => ({
          ...db,
          verified_count: await getDatabaseVerifiedCount(db.id),
        }))
      );
      setDatabases(withStats);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load databases.');
    } finally {
      setLoading(false);
    }
  }

  async function handleImport() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
          'application/octet-stream',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      if (!file) return;

      setImporting(true);

      const assets = await parseExcelFile(file.uri);

      if (assets.length === 0) {
        Alert.alert('Empty File', 'No asset rows found in the selected file.');
        setImporting(false);
        return;
      }

      const dbId = await createDatabase(file.name, file.name, assets.length);
      await insertAssets(dbId, assets);

      await loadDatabases();
      Alert.alert('Success', `Imported ${assets.length} assets from "${file.name}".`);
    } catch (e: any) {
      console.error(e);
      Alert.alert('Import Error', e?.message ?? 'Failed to import Excel file.');
    } finally {
      setImporting(false);
    }
  }

  function handleDelete(db: DatabaseWithStats) {
    Alert.alert(
      'Delete Database',
      `Delete "${db.name}" and all its verification data?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteDatabase(db.id);
            loadDatabases();
          },
        },
      ]
    );
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function renderItem({ item }: { item: DatabaseWithStats }) {
    const pct = item.total_assets > 0
      ? Math.round((item.verified_count / item.total_assets) * 100)
      : 0;

    return (
      <TouchableOpacity
        style={styles.dbCard}
        onPress={() => navigation.navigate('AssetList', { databaseId: item.id, databaseName: item.name })}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.75}
      >
        <View style={styles.dbCardLeft}>
          <View style={styles.dbIcon}>
            <Text style={styles.dbIconText}>XL</Text>
          </View>
        </View>
        <View style={styles.dbCardContent}>
          <Text style={styles.dbName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.dbMeta}>
            Imported {formatDate(item.imported_at)} · {item.total_assets} assets
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
          </View>
          <Text style={styles.progressLabel}>
            {item.verified_count}/{item.total_assets} verified ({pct}%)
          </Text>
        </View>
        <View style={styles.chevron}>
          <Text style={styles.chevronText}>›</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Databases</Text>
          <Text style={styles.headerSub}>Logged in as {user}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Import button */}
      <TouchableOpacity
        style={[styles.importBtn, importing && styles.importBtnDisabled]}
        onPress={handleImport}
        disabled={importing}
        activeOpacity={0.8}
      >
        {importing ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.importBtnText}>+ Import New Database</Text>
        )}
      </TouchableOpacity>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#1E88E5" size="large" />
        </View>
      ) : databases.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No Databases Yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap "Import New Database" to load an Excel file.
          </Text>
        </View>
      ) : (
        <FlatList
          data={databases}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={loadDatabases}
              tintColor="#1E88E5"
            />
          }
        />
      )}

      <Text style={styles.hint}>Long-press a database to delete it</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#1A1A2E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C54',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  headerSub: {
    color: '#757575',
    fontSize: 13,
    marginTop: 2,
  },
  logoutBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E53935',
  },
  logoutText: {
    color: '#E53935',
    fontWeight: '600',
    fontSize: 13,
  },
  importBtn: {
    margin: 16,
    backgroundColor: '#1E88E5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#1E88E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  importBtnDisabled: {
    opacity: 0.6,
  },
  importBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  listContent: {
    paddingVertical: 8,
  },
  dbCard: {
    flexDirection: 'row',
    backgroundColor: '#1A1A2E',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: '#2C2C54',
    alignItems: 'center',
  },
  dbCardLeft: {
    marginRight: 12,
  },
  dbIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#1B5E20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dbIconText: {
    color: '#A5D6A7',
    fontWeight: '800',
    fontSize: 13,
  },
  dbCardContent: {
    flex: 1,
  },
  dbName: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 2,
  },
  dbMeta: {
    color: '#757575',
    fontSize: 12,
    marginBottom: 6,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#2C2C54',
    borderRadius: 2,
    marginBottom: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#43A047',
    borderRadius: 2,
  },
  progressLabel: {
    color: '#90CAF9',
    fontSize: 11,
  },
  chevron: {
    marginLeft: 8,
  },
  chevronText: {
    color: '#757575',
    fontSize: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#757575',
    fontSize: 14,
    textAlign: 'center',
  },
  hint: {
    color: '#424242',
    textAlign: 'center',
    fontSize: 11,
    paddingBottom: 12,
  },
});
