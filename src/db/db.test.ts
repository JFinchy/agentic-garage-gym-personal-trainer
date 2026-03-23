import { describe, it, expect, beforeAll } from 'vitest';
import db from './index';

describe('Database', () => {
  it('should initialize tables', () => {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    const tableNames = tables.map((t: any) => t.name);
    expect(tableNames).toContain('Sessions');
    expect(tableNames).toContain('Sets');
  });

  it('should insert and retrieve a session', () => {
    const focus = 'Push Day';
    const info = db.prepare('INSERT INTO Sessions (focus) VALUES (?)').run(focus);
    const sessionId = info.lastInsertRowid;
    
    const session = db.prepare('SELECT * FROM Sessions WHERE id = ?').get(sessionId) as any;
    expect(session.focus).toBe(focus);
  });

  it('should insert and retrieve sets for a session', () => {
    const sessionId = 1; // Assuming first session
    db.prepare('INSERT INTO Sets (session_id, exercise_name, muscle_group) VALUES (?, ?, ?)')
      .run(sessionId, 'Bench Press', 'Chest');
    
    const sets = db.prepare('SELECT * FROM Sets WHERE session_id = ?').all(sessionId);
    expect(sets.length).toBeGreaterThan(0);
    expect((sets[0] as any).exercise_name).toBe('Bench Press');
  });
});
