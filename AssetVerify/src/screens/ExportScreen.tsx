import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { getAllAssets } from '../db/assets';
import { getAllVerificationsForDatabase } from '../db/verifications';
import { VerificationRecord } from '../db/verifications';
import { exportVerifiedExcel } from '../utils/excel';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Export'>;
  route: RouteProp<RootStackParamList, 'Export'>;
};

interface Stats {
  total: number;
  complete: number;
  inProgress: number;
  notStarted: number;
}

export default function ExportScreen({ navigation, route }: Props) {
  const { databaseId, databaseName } = route.params;
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadStats();
  }, [databaseId]);

  async function loadStats() {
    setLoading(true);
    try {
      const assets = await getAllAssets(databaseId);
      const verifications = await getAllVerificationsForDatabase(databaseId);
      const vMap = new Map(verifications.map((v) => [v.asset_id, v]));

      let complete = 0;
      let inProgress = 0;
      let notStarted = 0;

      for (const asset of assets) {
        const v = vMap.get(asset.id);
        if (!v) {
          notStarted++;
          continue;
        }
        const fields = [
          v.product_type_v, v.brand_v, v.product_v, v.product_description_v,
          v.org_serial_number_v, v.imei_no_v, v.asset_state_v, v.assigned_user_v,
          v.department_v, v.floor_v, v.site_v, v.location_v, v.owned_by_v,
        ];
        const filled = fields.filter((f) => f !== null && f !== undefined && f !== '').length;
        if (filled === 13) complete++;
        else if (filled > 0) inProgress++;
        else notStarted++;
      }

      setStats({ total: assets.length, complete, inProgress, notStarted });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const assets = await getAllAssets(databaseId);
      const verifications = await getAllVerificationsForDatabase(databaseId);
      const vMap = new Map<number, VerificationRecord>(verifications.map((v) => [v.asset_id, v]));

      await exportVerifiedExcel(databaseName, assets, vMap);
    } catch (e: any) {
      Alert.alert('Export Error', e?.message ?? 'Failed to export file.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Export</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.dbName} numberOfLines={2}>{databaseName}</Text>

        {loading ? (
          <ActivityIndicator color="#1E88E5" size="large" style={{ marginTop: 32 }} />
        ) : stats ? (
          <>
            {/* Stats cards */}
            <View style={styles.statsGrid}>
              <StatCard label="Total Assets" value={stats.total} color="#1E88E5" />
              <StatCard label="Complete" value={stats.complete} color="#43A047" />
              <StatCard label="In Progress" value={stats.inProgress} color="#F57F17" />
              <StatCard label="Not Started" value={stats.notStarted} color="#757575" />
            </View>

            {/* Progress bar */}
            <View style={styles.progressSection}>
              <View style={styles.progressBar}>
                {stats.total > 0 && (
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.round((stats.complete / stats.total) * 100)}%` as any },
                    ]}
                  />
                )}
              </View>
              <Text style={styles.progressLabel}>
                {stats.total > 0
                  ? `${Math.round((stats.complete / stats.total) * 100)}% complete`
                  : 'No assets'}
              </Text>
            </View>

            {/* Export info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Export Details</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Output file</Text>
                <Text style={styles.infoValue} numberOfLines={2}>
                  {databaseName.replace(/\.(xlsx|xls)$/i, '')}_verified_{new Date().toISOString().slice(0, 10)}.xlsx
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Columns</Text>
                <Text style={styles.infoValue}>41 columns (all data included)</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Rows</Text>
                <Text style={styles.infoValue}>{stats.total} assets + 1 header</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.exportBtn, exporting && styles.exportBtnDisabled]}
              onPress={handleExport}
              disabled={exporting}
              activeOpacity={0.8}
            >
              {exporting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.exportBtnText}>Export Database (.xlsx)</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.exportNote}>
              All {stats.total} assets will be exported, including unverified ones with empty verification columns.
            </Text>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[statStyles.card, { borderTopColor: color }]}>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 3,
    margin: 4,
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },
  label: {
    color: '#9E9E9E',
    fontSize: 11,
    textAlign: 'center',
  },
});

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
  backBtn: {},
  backText: {
    color: '#90CAF9',
    fontSize: 17,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  dbName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -4,
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#2C2C54',
    borderRadius: 4,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#43A047',
    borderRadius: 4,
  },
  progressLabel: {
    color: '#9E9E9E',
    fontSize: 13,
    textAlign: 'right',
  },
  infoCard: {
    backgroundColor: '#1A1A2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2C2C54',
  },
  infoTitle: {
    color: '#90CAF9',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C54',
  },
  infoLabel: {
    color: '#757575',
    fontSize: 13,
    flex: 1,
  },
  infoValue: {
    color: '#E0E0E0',
    fontSize: 13,
    flex: 2,
    textAlign: 'right',
  },
  exportBtn: {
    backgroundColor: '#1E88E5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#1E88E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  exportBtnDisabled: {
    opacity: 0.6,
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  exportNote: {
    color: '#757575',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
