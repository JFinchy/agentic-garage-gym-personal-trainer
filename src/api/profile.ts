import db from '../db';

export function getProfile(): { equipment: string[] } | null {
  const row = db.prepare('SELECT equipment_json FROM UserProfile WHERE id = 1').get() as
    | { equipment_json: string }
    | undefined;
  if (!row) return null;
  return { equipment: JSON.parse(row.equipment_json) };
}

export function saveProfile(equipment: string[]): void {
  db.prepare(
    `INSERT INTO UserProfile (id, equipment_json, updated_at)
     VALUES (1, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET equipment_json = excluded.equipment_json, updated_at = excluded.updated_at`
  ).run(JSON.stringify(equipment));
}
