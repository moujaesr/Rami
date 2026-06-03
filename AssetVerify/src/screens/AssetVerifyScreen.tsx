import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { getAssetById, AssetRecord } from '../db/assets';
import { getVerification, upsertVerification, VerificationInput, VerificationValue } from '../db/verifications';
import VerificationField from '../components/VerificationField';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AssetVerify'>;
  route: RouteProp<RootStackParamList, 'AssetVerify'>;
};

interface FieldDef {
  label: string;
  rawKey: keyof AssetRecord;
  vKey: keyof VerificationInput;
  updKey: keyof VerificationInput;
}

const FIELDS: FieldDef[] = [
  { label: 'Product Type', rawKey: 'product_type', vKey: 'product_type_v', updKey: 'product_type_updated' },
  { label: 'Brand', rawKey: 'brand', vKey: 'brand_v', updKey: 'brand_updated' },
  { label: 'Product', rawKey: 'product', vKey: 'product_v', updKey: 'product_updated' },
  { label: 'Product Description', rawKey: 'product_description', vKey: 'product_description_v', updKey: 'product_description_updated' },
  { label: 'Org Serial Number', rawKey: 'org_serial_number', vKey: 'org_serial_number_v', updKey: 'org_serial_number_updated' },
  { label: 'IMEI No', rawKey: 'imei_no', vKey: 'imei_no_v', updKey: 'imei_no_updated' },
  { label: 'Asset State', rawKey: 'asset_state', vKey: 'asset_state_v', updKey: 'asset_state_updated' },
  { label: 'User', rawKey: 'assigned_user', vKey: 'assigned_user_v', updKey: 'assigned_user_updated' },
  { label: 'Department', rawKey: 'department', vKey: 'department_v', updKey: 'department_updated' },
  { label: 'Floor', rawKey: 'floor', vKey: 'floor_v', updKey: 'floor_updated' },
  { label: 'Site', rawKey: 'site', vKey: 'site_v', updKey: 'site_updated' },
  { label: 'Location', rawKey: 'location', vKey: 'location_v', updKey: 'location_updated' },
  { label: 'Owned By', rawKey: 'owned_by', vKey: 'owned_by_v', updKey: 'owned_by_updated' },
];

type VerificationState = {
  [K in keyof VerificationInput]: VerificationInput[K];
};

function emptyVerification(verifiedBy: string): VerificationState {
  return {
    product_type_v: null,
    brand_v: null,
    product_v: null,
    product_description_v: null,
    org_serial_number_v: null,
    imei_no_v: null,
    asset_state_v: null,
    assigned_user_v: null,
    department_v: null,
    floor_v: null,
    site_v: null,
    location_v: null,
    owned_by_v: null,
    product_type_updated: '',
    brand_updated: '',
    product_updated: '',
    product_description_updated: '',
    org_serial_number_updated: '',
    imei_no_updated: '',
    asset_state_updated: '',
    assigned_user_updated: '',
    department_updated: '',
    floor_updated: '',
    site_updated: '',
    location_updated: '',
    owned_by_updated: '',
    verified_by: verifiedBy,
  };
}

export default function AssetVerifyScreen({ navigation, route }: Props) {
  const { assetId } = route.params;
  const { user } = useAuth();
  const [asset, setAsset] = useState<AssetRecord | null>(null);
  const [verification, setVerification] = useState<VerificationState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [assetId]);

  async function loadData() {
    setLoading(true);
    try {
      const a = await getAssetById(assetId);
      setAsset(a);
      const v = await getVerification(assetId);
      if (v) {
        setVerification({
          product_type_v: v.product_type_v as VerificationValue,
          brand_v: v.brand_v as VerificationValue,
          product_v: v.product_v as VerificationValue,
          product_description_v: v.product_description_v as VerificationValue,
          org_serial_number_v: v.org_serial_number_v as VerificationValue,
          imei_no_v: v.imei_no_v as VerificationValue,
          asset_state_v: v.asset_state_v as VerificationValue,
          assigned_user_v: v.assigned_user_v as VerificationValue,
          department_v: v.department_v as VerificationValue,
          floor_v: v.floor_v as VerificationValue,
          site_v: v.site_v as VerificationValue,
          location_v: v.location_v as VerificationValue,
          owned_by_v: v.owned_by_v as VerificationValue,
          product_type_updated: v.product_type_updated ?? '',
          brand_updated: v.brand_updated ?? '',
          product_updated: v.product_updated ?? '',
          product_description_updated: v.product_description_updated ?? '',
          org_serial_number_updated: v.org_serial_number_updated ?? '',
          imei_no_updated: v.imei_no_updated ?? '',
          asset_state_updated: v.asset_state_updated ?? '',
          assigned_user_updated: v.assigned_user_updated ?? '',
          department_updated: v.department_updated ?? '',
          floor_updated: v.floor_updated ?? '',
          site_updated: v.site_updated ?? '',
          location_updated: v.location_updated ?? '',
          owned_by_updated: v.owned_by_updated ?? '',
          verified_by: v.verified_by ?? user ?? '',
        });
      } else {
        setVerification(emptyVerification(user ?? ''));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function updateVerificationField(vKey: keyof VerificationState, value: VerificationValue) {
    setVerification((prev) => {
      if (!prev) return prev;
      const next = { ...prev, [vKey]: value };
      // Clear updated value when switching away from F
      if (value !== 'F') {
        const field = FIELDS.find((f) => f.vKey === vKey);
        if (field) {
          (next as any)[field.updKey] = '';
        }
      }
      return next;
    });
  }

  function updateUpdatedField(updKey: keyof VerificationState, text: string) {
    setVerification((prev) => {
      if (!prev) return prev;
      return { ...prev, [updKey]: text };
    });
  }

  async function handleSave() {
    if (!verification) return;
    setSaving(true);
    try {
      await upsertVerification(assetId, {
        ...verification,
        verified_by: user ?? verification.verified_by,
      });
      Alert.alert('Saved', 'Verification data saved successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Failed to save verification.');
    } finally {
      setSaving(false);
    }
  }

  function computeStatus(): { label: string; color: string } {
    if (!verification) return { label: 'Not Started', color: '#757575' };
    const vals = FIELDS.map((f) => verification[f.vKey as keyof VerificationState] as VerificationValue);
    const filled = vals.filter((v) => v !== null && v !== undefined).length;
    if (filled === 13) return { label: 'Complete', color: '#43A047' };
    if (filled > 0) return { label: 'In Progress', color: '#F57F17' };
    return { label: 'Not Started', color: '#757575' };
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color="#1E88E5" size="large" />
      </View>
    );
  }

  if (!asset) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Asset not found.</Text>
      </View>
    );
  }

  const status = computeStatus();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Verify Asset</Text>
        <View style={styles.statusPill}>
          <View style={[styles.statusDot, { backgroundColor: status.color }]} />
          <Text style={styles.statusLabel}>{status.label}</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Asset name banner */}
        <View style={styles.assetBanner}>
          <Text style={styles.assetNameLabel}>Asset Name</Text>
          <Text style={styles.assetNameValue}>{asset.asset_name}</Text>
          <Text style={styles.verifierLabel}>Verifier: {user}</Text>
        </View>

        {/* Read-only info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Asset Information</Text>
          {[
            { label: 'Product Type', value: asset.product_type },
            { label: 'Brand', value: asset.brand },
            { label: 'Product', value: asset.product },
            { label: 'Product Description', value: asset.product_description },
            { label: 'Org Serial Number', value: asset.org_serial_number },
            { label: 'IMEI No', value: asset.imei_no },
            { label: 'Asset State', value: asset.asset_state },
            { label: 'User', value: asset.assigned_user },
            { label: 'Department', value: asset.department },
            { label: 'Floor', value: asset.floor },
            { label: 'Site', value: asset.site },
            { label: 'Location', value: asset.location },
            { label: 'Owned By', value: asset.owned_by },
          ].map(({ label, value }) => (
            <View key={label} style={styles.infoRow}>
              <Text style={styles.infoLabel}>{label}</Text>
              <Text style={styles.infoValue} numberOfLines={2}>{value ?? '—'}</Text>
            </View>
          ))}
        </View>

        {/* Verification section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification</Text>
          <Text style={styles.sectionHint}>
            Tap T (True), F (False), or NA (Not Applicable) for each field.
          </Text>
          {verification && FIELDS.map((field) => (
            <VerificationField
              key={field.label}
              label={field.label}
              rawValue={asset[field.rawKey] as string | null}
              verificationValue={verification[field.vKey as keyof VerificationState] as VerificationValue}
              updatedValue={verification[field.updKey as keyof VerificationState] as string}
              onVerificationChange={(val) => updateVerificationField(field.vKey as keyof VerificationState, val)}
              onUpdatedValueChange={(text) => updateUpdatedField(field.updKey as keyof VerificationState, text)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Save button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveBtnText}>Save Verification</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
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
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1A1A2E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2C2C54',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    color: '#E0E0E0',
    fontSize: 11,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  assetBanner: {
    backgroundColor: '#1A237E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3949AB',
  },
  assetNameLabel: {
    color: '#90CAF9',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  assetNameValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  verifierLabel: {
    color: '#9E9E9E',
    fontSize: 13,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionHint: {
    color: '#757575',
    fontSize: 12,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
  },
  infoLabel: {
    color: '#90CAF9',
    fontSize: 13,
    flex: 1,
  },
  infoValue: {
    color: '#E0E0E0',
    fontSize: 13,
    flex: 1.5,
    textAlign: 'right',
  },
  footer: {
    padding: 16,
    backgroundColor: '#1A1A2E',
    borderTopWidth: 1,
    borderTopColor: '#2C2C54',
  },
  saveBtn: {
    backgroundColor: '#43A047',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#43A047',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  errorText: {
    color: '#E53935',
    fontSize: 16,
  },
});
