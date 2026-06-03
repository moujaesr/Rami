import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AssetWithStatus } from '../db/assets';

interface Props {
  asset: AssetWithStatus;
  onPress: () => void;
}

const STATUS_COLORS = {
  not_started: '#424242',
  in_progress: '#F57F17',
  complete: '#2E7D32',
};

const STATUS_TEXT = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  complete: 'Complete',
};

export default function AssetCard({ asset, onPress }: Props) {
  const statusColor = STATUS_COLORS[asset.status];
  const statusLabel = STATUS_TEXT[asset.status];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.leftBar} />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.assetName} numberOfLines={1}>
            {asset.asset_name}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{statusLabel}</Text>
          </View>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.detail} numberOfLines={1}>
            {asset.product_type ?? 'Unknown Type'}
          </Text>
          {asset.status !== 'not_started' && (
            <Text style={styles.progress}>{asset.verified_count}/13</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    marginHorizontal: 16,
    marginVertical: 5,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  leftBar: {
    width: 4,
    backgroundColor: '#1E88E5',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  assetName: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detail: {
    color: '#9E9E9E',
    fontSize: 13,
    flex: 1,
  },
  progress: {
    color: '#90CAF9',
    fontSize: 12,
    fontWeight: '600',
  },
});
