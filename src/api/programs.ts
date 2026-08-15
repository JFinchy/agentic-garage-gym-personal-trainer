import db from '../db';
import { scheduledDateFor, today } from '../utils/dates';

export interface ProgramProposal {
  name: string;
  focusSummary: string;
  durationWeeks: number;
  daysPerWeek: number;
  weeklyStructure: { dayNumber: number; focus: string }[];
}

export interface ProgramDayRow {
  id: number;
  program_id: number;
  week_number: number;
  day_number: number;
  scheduled_date: string;
  focus: string;
  status: 'planned' | 'completed' | 'skipped';
  session_id: number | null;
  displayStatus: 'planned' | 'completed' | 'skipped' | 'missed';
}

// Pure: expands a proposal's weekly structure into concrete dated rows. No DB/LLM.
export function expandProgramDays(proposal: ProgramProposal, startDate: string) {
  const rows: { week_number: number; day_number: number; scheduled_date: string; focus: string }[] = [];
  for (let week = 1; week <= proposal.durationWeeks; week++) {
    for (const day of proposal.weeklyStructure) {
      rows.push({
        week_number: week,
        day_number: day.dayNumber,
        scheduled_date: scheduledDateFor(startDate, week, day.dayNumber, proposal.daysPerWeek),
        focus: day.focus,
      });
    }
  }
  return rows;
}

export function createProgram(proposal: ProgramProposal, startDate: string): number {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO Programs (name, focus_summary, duration_weeks, days_per_week, start_date, status)
       VALUES (?, ?, ?, ?, ?, 'active')`
    )
    .run(proposal.name, proposal.focusSummary, proposal.durationWeeks, proposal.daysPerWeek, startDate);

  const programId = Number(lastInsertRowid);
  const insertDay = db.prepare(
    `INSERT INTO ProgramDays (program_id, week_number, day_number, scheduled_date, focus)
     VALUES (?, ?, ?, ?, ?)`
  );
  for (const row of expandProgramDays(proposal, startDate)) {
    insertDay.run(programId, row.week_number, row.day_number, row.scheduled_date, row.focus);
  }

  return programId;
}

export function getActiveProgram() {
  return db.prepare("SELECT * FROM Programs WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() as
    | { id: number; name: string; focus_summary: string; duration_weeks: number; days_per_week: number; start_date: string; status: string }
    | undefined;
}

export function getProgramCalendar(programId: number): ProgramDayRow[] {
  const rows = db
    .prepare('SELECT * FROM ProgramDays WHERE program_id = ? ORDER BY scheduled_date ASC')
    .all(programId) as Omit<ProgramDayRow, 'displayStatus'>[];

  const todayStr = today();
  return rows.map((row) => ({
    ...row,
    displayStatus: row.status === 'planned' && row.scheduled_date < todayStr ? 'missed' : row.status,
  }));
}

export function getProgramDayById(programDayId: number) {
  return db.prepare('SELECT * FROM ProgramDays WHERE id = ?').get(programDayId) as
    | { id: number; program_id: number; week_number: number; day_number: number; scheduled_date: string; focus: string; status: string; session_id: number | null }
    | undefined;
}

// Returns the next incomplete ProgramDay that is due (scheduled today or earlier), if any.
export function getNextProgramDay(programId: number) {
  return db
    .prepare(
      `SELECT * FROM ProgramDays WHERE program_id = ? AND status = 'planned' AND scheduled_date <= ?
       ORDER BY scheduled_date ASC LIMIT 1`
    )
    .get(programId, today()) as
    | { id: number; program_id: number; week_number: number; day_number: number; scheduled_date: string; focus: string; status: string; session_id: number | null }
    | undefined;
}

export function completeProgramDay(programDayId: number, sessionId: number): void {
  const day = db.prepare('SELECT program_id FROM ProgramDays WHERE id = ?').get(programDayId) as
    | { program_id: number }
    | undefined;
  if (!day) return;

  db.prepare("UPDATE ProgramDays SET status = 'completed', session_id = ? WHERE id = ?").run(sessionId, programDayId);

  const remaining = db
    .prepare("SELECT COUNT(*) as count FROM ProgramDays WHERE program_id = ? AND status = 'planned'")
    .get(day.program_id) as { count: number };
  if (remaining.count === 0) {
    db.prepare("UPDATE Programs SET status = 'completed' WHERE id = ?").run(day.program_id);
  }
}
