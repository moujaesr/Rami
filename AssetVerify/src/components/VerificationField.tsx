import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { VerificationValue } from '../db/verifications';

interface Props {
  label: string;
  rawValue: string | null;
  verificationValue: VerificationValue;
  updatedValue: string;
  onVerificationChange: (val: VerificationValue) => void;
  onUpdatedValueChange: (text: string) => void;
}

export default function VerificationField({
  label,
  rawValue,
  verificationValue,
  updatedValue,
  onVerificationChange,
  onUpdatedValueChange,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.infoRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.rawValue} numberOfLines={2}>
          {rawValue ?? '—'}
        </Text>
      </View>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, verificationValue === 'T' && styles.btnTrue]}
          onPress={() => onVerificationChange(verificationValue === 'T' ? null : 'T')}
          activeOpacity={0.7}
        >
          <Text style={[styles.btnText, verificationValue === 'T' && styles.btnTextSelected]}>
            T
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, verificationValue === 'F' && styles.btnFalse]}
          onPress={() => onVerificationChange(verificationValue === 'F' ? null : 'F')}
          activeOpacity={0.7}
        >
          <Text style={[styles.btnText, verificationValue === 'F' && styles.btnTextSelected]}>
            F
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, verificationValue === 'NA' && styles.btnNA]}
          onPress={() => onVerificationChange(verificationValue === 'NA' ? null : 'NA')}
          activeOpacity={0.7}
        >
          <Text style={[styles.btnText, verificationValue === 'NA' && styles.btnTextSelected]}>
            NA
          </Text>
        </TouchableOpacity>
      </View>
      {verificationValue === 'F' && (
        <TextInput
          style={styles.correctedInput}
          placeholder={`Corrected ${label}…`}
          placeholderTextColor="#9E9E9E"
          value={updatedValue}
          onChangeText={onUpdatedValueChange}
          multiline
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2C2C54',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  label: {
    color: '#90CAF9',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  rawValue: {
    color: '#E0E0E0',
    fontSize: 13,
    flex: 1.5,
    textAlign: 'right',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#2C2C54',
    borderWidth: 1,
    borderColor: '#3D3D6B',
  },
  btnTrue: {
    backgroundColor: '#43A047',
    borderColor: '#43A047',
  },
  btnFalse: {
    backgroundColor: '#E53935',
    borderColor: '#E53935',
  },
  btnNA: {
    backgroundColor: '#757575',
    borderColor: '#757575',
  },
  btnText: {
    color: '#9E9E9E',
    fontWeight: '700',
    fontSize: 14,
  },
  btnTextSelected: {
    color: '#FFFFFF',
  },
  correctedInput: {
    marginTop: 8,
    backgroundColor: '#0D0D1A',
    borderRadius: 8,
    padding: 10,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E53935',
    fontSize: 13,
    minHeight: 44,
  },
});
