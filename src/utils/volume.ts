import db from '../db';

export const TARGET_VOLUME: Record<string, number> = {
  Chest: 10,
  Back: 10,
  Quads: 8,
  Hamstrings: 8,
  Shoulders: 8,
  Biceps: 6,
  Triceps: 6,
  Calves: 4,
};

export interface VolumeReport {
  muscle_group: string;
  count: number;
  target: number;
  isUnderVolume: boolean;
}

export function getVolumeReport(): VolumeReport[] {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const isoDate = sevenDaysAgo.toISOString();

  const query = `
    SELECT s.muscle_group, COUNT(*) as count
    FROM Sets s
    JOIN Sessions sess ON s.session_id = sess.id
    WHERE sess.date >= ?
    GROUP BY s.muscle_group
  `;

  const results = db.prepare(query).all(isoDate) as { muscle_group: string; count: number }[];
  
  const volumeMap = new Map<string, number>();
  results.forEach(r => volumeMap.set(r.muscle_group, r.count));

  return Object.entries(TARGET_VOLUME).map(([muscle_group, target]) => {
    const count = volumeMap.get(muscle_group) || 0;
    const isUnderVolume = count < (target * 0.5);
    return {
      muscle_group,
      count,
      target,
      isUnderVolume
    };
  });
}

export function getUnderVolumeMuscleGroups(): string[] {
  return getVolumeReport()
    .filter(r => r.isUnderVolume)
    .map(r => r.muscle_group);
}
