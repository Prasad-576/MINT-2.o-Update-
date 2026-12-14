import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { teamService, TeamResult } from '@services/teamService';
import { GoalFormValues } from '@services/teamSchemas';

/** Manager actions on notes, goals and kudos, bound to the signed-in user. */
export const useTeamActions = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const run = (r: TeamResult) => {
    if (r.ok) commitServiceResult(r.data);
    return r;
  };
  return {
    notesFor: (employeeId: string) => teamService.notesFor(state, user, employeeId),
    goalsFor: (employeeId: string) => teamService.goalsFor(state, user, employeeId),
    kudosFor: (employeeId: string) => teamService.kudosFor(state, employeeId),
    addNote: (employeeId: string, text: string) => run(teamService.addNote(state, user, employeeId, text)),
    updateNote: (noteId: string, text: string) => run(teamService.updateNote(state, user, noteId, text)),
    deleteNote: (noteId: string) => run(teamService.deleteNote(state, user, noteId)),
    saveGoal: (employeeId: string, values: GoalFormValues, goalId?: string) => run(teamService.saveGoal(state, user, employeeId, values, goalId)),
    deleteGoal: (goalId: string) => run(teamService.deleteGoal(state, user, goalId)),
    sendKudos: (employeeId: string, message: string) => run(teamService.sendKudos(state, user, employeeId, message)),
  };
};
