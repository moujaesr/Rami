import { getDatabase } from './schema';

export interface AssetRecord {
  id: number;
  database_id: number;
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

export interface DatabaseRecord {
  id: number;
  name: string;
  filename: string;
  imported_at: string;
  total_assets: number;
}

export interface AssetWithStatus extends AssetRecord {
  status: 'not_started' | 'in_progress' | 'complete';
  verified_count: number;
}

export async function getAllDatabases(): Promise<DatabaseRecord[]> {
  const db = await getDatabase();
  return db.getAllAsync<DatabaseRecord>('SELECT * FROM databases ORDER BY imported_at DESC');
}

export async function getDatabaseById(id: number): Promise<DatabaseRecord | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<DatabaseRecord>('SELECT * FROM databases WHERE id = ?', [id]);
  return result ?? null;
}

export async function createDatabase(
  name: string,
  filename: string,
  totalAssets: number
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO databases (name, filename, imported_at, total_assets) VALUES (?, ?, ?, ?)',
    [name, filename, new Date().toISOString(), totalAssets]
  );
  return result.lastInsertRowId;
}

export async function deleteDatabase(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM databases WHERE id = ?', [id]);
}

export async function insertAssets(
  databaseId: number,
  assets: Omit<AssetRecord, 'id' | 'database_id'>[]
): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    for (const asset of assets) {
      await db.runAsync(
        `INSERT INTO assets (
          database_id, asset_name, product_type, brand, product,
          product_description, org_serial_number, imei_no, asset_state,
          assigned_user, department, floor, site, location, owned_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          databaseId,
          asset.asset_name,
          asset.product_type,
          asset.brand,
          asset.product,
          asset.product_description,
          asset.org_serial_number,
          asset.imei_no,
          asset.asset_state,
          asset.assigned_user,
          asset.department,
          asset.floor,
          asset.site,
          asset.location,
          asset.owned_by,
        ]
      );
    }
  });
}

export async function getAssetsWithStatus(
  databaseId: number,
  search?: string
): Promise<AssetWithStatus[]> {
  const db = await getDatabase();
  const searchFilter = search ? `AND a.asset_name LIKE '%${search.replace(/'/g, "''")}%'` : '';

  const rows = await db.getAllAsync<any>(
    `SELECT
      a.*,
      v.product_type_v, v.brand_v, v.product_v, v.product_description_v,
      v.org_serial_number_v, v.imei_no_v, v.asset_state_v, v.assigned_user_v,
      v.department_v, v.floor_v, v.site_v, v.location_v, v.owned_by_v
    FROM assets a
    LEFT JOIN verifications v ON v.asset_id = a.id
    WHERE a.database_id = ? ${searchFilter}
    ORDER BY a.asset_name`,
    [databaseId]
  );

  return rows.map((row: any) => {
    const fields = [
      row.product_type_v, row.brand_v, row.product_v, row.product_description_v,
      row.org_serial_number_v, row.imei_no_v, row.asset_state_v, row.assigned_user_v,
      row.department_v, row.floor_v, row.site_v, row.location_v, row.owned_by_v,
    ];
    const filledCount = fields.filter((f) => f !== null && f !== undefined && f !== '').length;
    const status: AssetWithStatus['status'] =
      filledCount === 13 ? 'complete' : filledCount > 0 ? 'in_progress' : 'not_started';

    return {
      id: row.id,
      database_id: row.database_id,
      asset_name: row.asset_name,
      product_type: row.product_type,
      brand: row.brand,
      product: row.product,
      product_description: row.product_description,
      org_serial_number: row.org_serial_number,
      imei_no: row.imei_no,
      asset_state: row.asset_state,
      assigned_user: row.assigned_user,
      department: row.department,
      floor: row.floor,
      site: row.site,
      location: row.location,
      owned_by: row.owned_by,
      status,
      verified_count: filledCount,
    };
  });
}

export async function getAllAssets(databaseId: number): Promise<AssetRecord[]> {
  const db = await getDatabase();
  return db.getAllAsync<AssetRecord>(
    'SELECT * FROM assets WHERE database_id = ? ORDER BY asset_name',
    [databaseId]
  );
}

export async function getAssetById(id: number): Promise<AssetRecord | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<AssetRecord>('SELECT * FROM assets WHERE id = ?', [id]);
  return result ?? null;
}

export async function getDatabaseVerifiedCount(databaseId: number): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count
     FROM assets a
     JOIN verifications v ON v.asset_id = a.id
     WHERE a.database_id = ?
       AND v.product_type_v IS NOT NULL AND v.product_type_v != ''
       AND v.brand_v IS NOT NULL AND v.brand_v != ''
       AND v.product_v IS NOT NULL AND v.product_v != ''
       AND v.product_description_v IS NOT NULL AND v.product_description_v != ''
       AND v.org_serial_number_v IS NOT NULL AND v.org_serial_number_v != ''
       AND v.imei_no_v IS NOT NULL AND v.imei_no_v != ''
       AND v.asset_state_v IS NOT NULL AND v.asset_state_v != ''
       AND v.assigned_user_v IS NOT NULL AND v.assigned_user_v != ''
       AND v.department_v IS NOT NULL AND v.department_v != ''
       AND v.floor_v IS NOT NULL AND v.floor_v != ''
       AND v.site_v IS NOT NULL AND v.site_v != ''
       AND v.location_v IS NOT NULL AND v.location_v != ''
       AND v.owned_by_v IS NOT NULL AND v.owned_by_v != ''`,
    [databaseId]
  );
  return result?.count ?? 0;
}
