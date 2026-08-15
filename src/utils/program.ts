import { createServerFn } from '@tanstack/react-start';
import { getProfile, saveProfile } from '../api/profile';
import { getActiveProgram, getProgramCalendar, getNextProgramDay, createProgram, type ProgramProposal } from '../api/programs';
import { proposeProgram, type ProgramChatTurn } from '../api/programPlanner';
import { today } from './dates';

export const getProgramState = createServerFn({ method: 'POST' }).handler(async () => {
  const profile = getProfile();
  const activeProgram = getActiveProgram();
  if (!activeProgram) {
    return { profile, activeProgram: null, calendar: [], nextProgramDay: null };
  }
  return {
    profile,
    activeProgram,
    calendar: getProgramCalendar(activeProgram.id),
    nextProgramDay: getNextProgramDay(activeProgram.id) ?? null,
  };
});

export const saveEquipmentProfile = createServerFn({ method: 'POST' })
  .inputValidator((data: { equipment: string[] }) => data)
  .handler(async ({ data }) => {
    saveProfile(data.equipment);
    return { ok: true };
  });

export const refineProgram = createServerFn({ method: 'POST' })
  .inputValidator((data: { equipment: string[]; history: ProgramChatTurn[]; latestUserMessage: string }) => data)
  .handler(async ({ data }) => {
    return proposeProgram(data);
  });

export const confirmProgram = createServerFn({ method: 'POST' })
  .inputValidator((data: { proposal: ProgramProposal; startDate?: string }) => data)
  .handler(async ({ data }) => {
    const programId = createProgram(data.proposal, data.startDate || today());
    return { programId };
  });
