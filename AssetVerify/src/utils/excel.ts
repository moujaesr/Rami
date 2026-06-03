import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { AssetRecord } from '../db/assets';
import { VerificationRecord } from '../db/verifications';

export interface ParsedAsset {
  asset_name: string;
  product_type: string | null;
  brand: string | null;
  product: string | null;
  product_description: string | null;
  org_serial_number: string | null;
  imei_no: string | null;
  asset_state: string | null;
  assigned_user: string | null;
  department: string | null;
  floor: string | null;
  site: string | null;
  location: string | null;
  owned_by: string | null;
}

function cellToString(val: any): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s === '' ? null : s;
}

export async function parseExcelFile(uri: string): Promise<ParsedAsset[]> {
  // Read the file as base64
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const workbook = XLSX.read(base64, { type: 'base64' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // Get all rows as arrays (raw values)
  const rows: any[][] = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: null,
    raw: false,
  });

  if (rows.length < 2) return [];

  // Skip header row (row 0), parse data rows
  const assets: ParsedAsset[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    // Skip completely empty rows
    if (!row || !row[0]) continue;

    assets.push({
      asset_name: String(row[0] ?? '').trim(),
      product_type: cellToString(row[1]),
      brand: cellToString(row[2]),
      product: cellToString(row[3]),
      product_description: cellToString(row[4]),
      org_serial_number: cellToString(row[5]),
      imei_no: cellToString(row[6]),
      asset_state: cellToString(row[7]),
      assigned_user: cellToString(row[8]),
      department: cellToString(row[9]),
      floor: cellToString(row[10]),
      site: cellToString(row[11]),
      location: cellToString(row[12]),
      owned_by: cellToString(row[13]),
    });
  }

  return assets;
}

export async function exportVerifiedExcel(
  originalName: string,
  assets: AssetRecord[],
  verifications: Map<number, VerificationRecord>
): Promise<void> {
  const headers = [
    'Asset Name',
    'Product Type',
    'Brand',
    'Product',
    'Product Description',
    'Org Serial Number',
    'IMEI No',
    'Asset State',
    'User',
    'Department',
    'Floor',
    'Site',
    'Location',
    'Owned By',
    'Product Type Verification',
    'Brand Verification',
    'Product Verification',
    'Product Description Verification',
    'Org Serial Number Verification',
    'IMEI No Verification',
    'Asset State Verification',
    'User Verification',
    'Department Verification',
    'Floor Verification',
    'Site Verification',
    'Location Verification',
    'Owned By Verification',
    'Product Type Updated',
    'Brand Updated',
    'Product Updated',
    'Product Description Updated',
    'Org Serial Number Updated',
    'IMEI No Updated',
    'Asset State Updated',
    'User Updated',
    'Department Updated',
    'Floor Updated',
    'Site Updated',
    'Location Updated',
    'Owned By Updated',
    'Verified By',
  ];

  const rows: any[][] = [headers];

  for (const asset of assets) {
    const v = verifications.get(asset.id);
    const row = [
      asset.asset_name ?? '',
      asset.product_type ?? '',
      asset.brand ?? '',
      asset.product ?? '',
      asset.product_description ?? '',
      asset.org_serial_number ?? '',
      asset.imei_no ?? '',
      asset.asset_state ?? '',
      asset.assigned_user ?? '',
      asset.department ?? '',
      asset.floor ?? '',
      asset.site ?? '',
      asset.location ?? '',
      asset.owned_by ?? '',
      v?.product_type_v ?? '',
      v?.brand_v ?? '',
      v?.product_v ?? '',
      v?.product_description_v ?? '',
      v?.org_serial_number_v ?? '',
      v?.imei_no_v ?? '',
      v?.asset_state_v ?? '',
      v?.assigned_user_v ?? '',
      v?.department_v ?? '',
      v?.floor_v ?? '',
      v?.site_v ?? '',
      v?.location_v ?? '',
      v?.owned_by_v ?? '',
      v?.product_type_updated ?? '',
      v?.brand_updated ?? '',
      v?.product_updated ?? '',
      v?.product_description_updated ?? '',
      v?.org_serial_number_updated ?? '',
      v?.imei_no_updated ?? '',
      v?.asset_state_updated ?? '',
      v?.assigned_user_updated ?? '',
      v?.department_updated ?? '',
      v?.floor_updated ?? '',
      v?.site_updated ?? '',
      v?.location_updated ?? '',
      v?.owned_by_updated ?? '',
      v?.verified_by ?? '',
    ];
    rows.push(row);
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Style the header row bold
  const range = XLSX.utils.decode_range(ws['!ref'] ?? 'A1');
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cellAddr = XLSX.utils.encode_cell({ r: 0, c });
    if (!ws[cellAddr]) continue;
    ws[cellAddr].s = { font: { bold: true } };
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Verified Assets');

  const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

  const dateStr = new Date().toISOString().slice(0, 10);
  const baseName = originalName.replace(/\.(xlsx|xls)$/i, '');
  const fileName = `${baseName}_verified_${dateStr}.xlsx`;

  const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Save Verified Excel',
      UTI: 'com.microsoft.excel.xlsx',
    });
  } else {
    throw new Error('Sharing is not available on this device.');
  }
}
