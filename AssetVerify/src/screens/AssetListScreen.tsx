import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { getAssetsWithStatus, AssetWithStatus } from '../db/assets';
import AssetCard from '../components/AssetCard';
import ScannerModal from '../components/ScannerModal';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AssetList'>;
  route: RouteProp<RootStackParamList, 'AssetList'>;
};

type FilterTab = 'all' | 'not_started' | 'in_progress' | 'complete';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'not_started', label: 'Not Started' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'complete', label: 'Complete' },
];

export default function AssetListScreen({ navigation, route }: Props) {
  const { databaseId, databaseName } = route.params;
  const [assets, setAssets] = useState<AssetWithStatus[]>([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [scannerVisible, setScannerVisible] = useState(false);
  const searchRef = useRef<TextInput>(null);

  useFocusEffect(
    useCallback(() => {
      loadAssets(search);
    }, [databaseId, search])
  );

  async function loadAssets(searchTerm?: string) {
    setLoading(true);
    try {
      const data = await getAssetsWithStatus(databaseId, searchTerm);
      setAssets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function handleScan(value: string) {
    setSearch(value);
    setActiveFilter('all');
  }

  function filteredAssets(): AssetWithStatus[] {
    if (activeFilter === 'all') return assets;
    return assets.filter((a) => a.status === activeFilter);
  }

  const filtered = filteredAssets();

  const counts = {
    all: assets.length,
    not_started: assets.filter((a) => a.status === 'not_started').length,
    in_progress: assets.filter((a) => a.status === 'in_progress').length,
    complete: assets.filter((a) => a.status === 'complete').length,
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{databaseName}</Text>
        <TouchableOpacity
          style={styles.exportBtn}
          onPress={() => navigation.navigate('Export', { databaseId, databaseName })}
        >
          <Text style={styles.exportText}>Export</Text>
        </TouchableOpacity>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <TextInput
          ref={searchRef}
          style={styles.searchInput}
          placeholder="Search asset name…"
          placeholderTextColor="#616161"
          value={search}
          onChangeText={(t) => {
            setSearch(t);
            loadAssets(t);
          }}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        <TouchableOpacity
          style={styles.scanBtn}
          onPress={() => setScannerVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.scanIcon}>⊡</Text>
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View style={styles.tabs}>
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeFilter === tab.key && styles.tabActive]}
            onPress={() => setActiveFilter(tab.key)}
          >
            <Text style={[styles.tabText, activeFilter === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            <View style={[styles.tabBadge, activeFilter === tab.key && styles.tabBadgeActive]}>
              <Text style={styles.tabBadgeText}>{counts[tab.key]}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Asset list */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#1E88E5" size="large" />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No assets found</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <AssetCard
              asset={item}
              onPress={() =>
                navigation.navigate('AssetVerify', {
                  assetId: item.id,
                  databaseId,
                })
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => loadAssets(search)}
              tintColor="#1E88E5"
            />
          }
        />
      )}

      <ScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 56,
    backgroundColor: '#1A1A2E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C54',
  },
  backBtn: {
    paddingRight: 8,
  },
  backText: {
    color: '#90CAF9',
    fontSize: 17,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  exportBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#1E88E5',
    borderRadius: 8,
  },
  exportText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  searchRow: {
    flexDirection: 'row',
    margin: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2C2C54',
  },
  scanBtn: {
    width: 46,
    height: 46,
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2C2C54',
  },
  scanIcon: {
    color: '#90CAF9',
    fontSize: 22,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 6,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#1A1A2E',
    gap: 4,
  },
  tabActive: {
    backgroundColor: '#1E88E5',
  },
  tabText: {
    color: '#757575',
    fontSize: 11,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabBadge: {
    backgroundColor: '#2C2C54',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
    minWidth: 18,
    alignItems: 'center',
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  listContent: {
    paddingVertical: 8,
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#757575',
    fontSize: 16,
  },
});
