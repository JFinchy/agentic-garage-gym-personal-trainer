import { describe, it, expect } from 'vitest';
import { expandProgramDays, type ProgramProposal } from './programs';

describe('expandProgramDays', () => {
  it('spaces 3x/week sessions evenly within each week', () => {
    const proposal: ProgramProposal = {
      name: 'Test Program',
      focusSummary: 'Full body 3x/week',
      durationWeeks: 2,
      daysPerWeek: 3,
      weeklyStructure: [
        { dayNumber: 1, focus: 'Full Body A' },
        { dayNumber: 2, focus: 'Full Body B' },
        { dayNumber: 3, focus: 'Full Body C' },
      ],
    };

    const rows = expandProgramDays(proposal, '2026-08-17');

    expect(rows).toHaveLength(6);
    // Week 1: day offsets 0, 2, 5 from start date
    expect(rows[0]).toMatchObject({ week_number: 1, day_number: 1, scheduled_date: '2026-08-17', focus: 'Full Body A' });
    expect(rows[1]).toMatchObject({ week_number: 1, day_number: 2, scheduled_date: '2026-08-19', focus: 'Full Body B' });
    expect(rows[2]).toMatchObject({ week_number: 1, day_number: 3, scheduled_date: '2026-08-22', focus: 'Full Body C' });
    // Week 2 starts 7 days after week 1's offset-0 date
    expect(rows[3]).toMatchObject({ week_number: 2, day_number: 1, scheduled_date: '2026-08-24' });
  });

  it('handles a standard 7-day-per-week split with no gaps', () => {
    const proposal: ProgramProposal = {
      name: 'Daily Program',
      focusSummary: 'Full body daily',
      durationWeeks: 1,
      daysPerWeek: 7,
      weeklyStructure: Array.from({ length: 7 }, (_, i) => ({ dayNumber: i + 1, focus: `Day ${i + 1}` })),
    };

    const rows = expandProgramDays(proposal, '2026-01-01');

    expect(rows.map((r) => r.scheduled_date)).toEqual([
      '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07',
    ]);
  });
});
