import { getDatabase } from './schema';

export interface VerificationRecord {
  id: number;
  asset_id: number;
  product_type_v: string | null;
  brand_v: string | null;
  product_v: string | null;
  product_description_v: string | null;
  org_serial_number_v: string | null;
  imei_no_v: string | null;
  asset_state_v: string | null;
  assigned_user_v: string | null;
  department_v: string | null;
  floor_v: string | null;
  site_v: string | null;
  location_v: string | null;
  owned_by_v: string | null;
  product_type_updated: string | null;
  brand_updated: string | null;
  product_updated: string | null;
  product_description_updated: string | null;
  org_serial_number_updated: string | null;
  imei_no_updated: string | null;
  asset_state_updated: string | null;
  assigned_user_updated: string | null;
  department_updated: string | null;
  floor_updated: string | null;
  site_updated: string | null;
  location_updated: string | null;
  owned_by_updated: string | null;
  verified_by: string | null;
  updated_at: string | null;
}

export type VerificationValue = 'T' | 'F' | 'NA' | null;

export interface VerificationInput {
  product_type_v: VerificationValue;
  brand_v: VerificationValue;
  product_v: VerificationValue;
  product_description_v: VerificationValue;
  org_serial_number_v: VerificationValue;
  imei_no_v: VerificationValue;
  asset_state_v: VerificationValue;
  assigned_user_v: VerificationValue;
  department_v: VerificationValue;
  floor_v: VerificationValue;
  site_v: VerificationValue;
  location_v: VerificationValue;
  owned_by_v: VerificationValue;
  product_type_updated: string;
  brand_updated: string;
  product_updated: string;
  product_description_updated: string;
  org_serial_number_updated: string;
  imei_no_updated: string;
  asset_state_updated: string;
  assigned_user_updated: string;
  department_updated: string;
  floor_updated: string;
  site_updated: string;
  location_updated: string;
  owned_by_updated: string;
  verified_by: string;
}

export async function getVerification(assetId: number): Promise<VerificationRecord | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<VerificationRecord>(
    'SELECT * FROM verifications WHERE asset_id = ?',
    [assetId]
  );
  return result ?? null;
}

export async function upsertVerification(
  assetId: number,
  data: VerificationInput
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO verifications (
      asset_id,
      product_type_v, brand_v, product_v, product_description_v,
      org_serial_number_v, imei_no_v, asset_state_v, assigned_user_v,
      department_v, floor_v, site_v, location_v, owned_by_v,
      product_type_updated, brand_updated, product_updated, product_description_updated,
      org_serial_number_updated, imei_no_updated, asset_state_updated, assigned_user_updated,
      department_updated, floor_updated, site_updated, location_updated, owned_by_updated,
      verified_by, updated_at
    ) VALUES (
      ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?
    )
    ON CONFLICT(asset_id) DO UPDATE SET
      product_type_v = excluded.product_type_v,
      brand_v = excluded.brand_v,
      product_v = excluded.product_v,
      product_description_v = excluded.product_description_v,
      org_serial_number_v = excluded.org_serial_number_v,
      imei_no_v = excluded.imei_no_v,
      asset_state_v = excluded.asset_state_v,
      assigned_user_v = excluded.assigned_user_v,
      department_v = excluded.department_v,
      floor_v = excluded.floor_v,
      site_v = excluded.site_v,
      location_v = excluded.location_v,
      owned_by_v = excluded.owned_by_v,
      product_type_updated = excluded.product_type_updated,
      brand_updated = excluded.brand_updated,
      product_updated = excluded.product_updated,
      product_description_updated = excluded.product_description_updated,
      org_serial_number_updated = excluded.org_serial_number_updated,
      imei_no_updated = excluded.imei_no_updated,
      asset_state_updated = excluded.asset_state_updated,
      assigned_user_updated = excluded.assigned_user_updated,
      department_updated = excluded.department_updated,
      floor_updated = excluded.floor_updated,
      site_updated = excluded.site_updated,
      location_updated = excluded.location_updated,
      owned_by_updated = excluded.owned_by_updated,
      verified_by = excluded.verified_by,
      updated_at = excluded.updated_at`,
    [
      assetId,
      data.product_type_v, data.brand_v, data.product_v, data.product_description_v,
      data.org_serial_number_v, data.imei_no_v, data.asset_state_v, data.assigned_user_v,
      data.department_v, data.floor_v, data.site_v, data.location_v, data.owned_by_v,
      data.product_type_updated, data.brand_updated, data.product_updated,
      data.product_description_updated, data.org_serial_number_updated,
      data.imei_no_updated, data.asset_state_updated, data.assigned_user_updated,
      data.department_updated, data.floor_updated, data.site_updated,
      data.location_updated, data.owned_by_updated,
      data.verified_by, now,
    ]
  );
}

export async function getAllVerificationsForDatabase(
  databaseId: number
): Promise<(VerificationRecord & { asset_name: string })[]> {
  const db = await getDatabase();
  return db.getAllAsync<VerificationRecord & { asset_name: string }>(
    `SELECT v.*, a.asset_name
     FROM verifications v
     JOIN assets a ON a.id = v.asset_id
     WHERE a.database_id = ?`,
    [databaseId]
  );
}
