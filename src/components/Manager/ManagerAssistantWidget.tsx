import { useNavigate } from 'react-router-dom';
import AssistantChat from '@components/Common/Assistant/AssistantChat';
import { useAuth } from '@hooks/useAuth';
import { useAppData } from '@hooks/useAppData';
import { useTeam } from '@hooks/useTeam';
import { useManagerSettings } from '@hooks/useManagerSettings';
import { useManagerDashboard } from '@hooks/useManagerDashboard';
import { askManager, MANAGER_QUICK_CHIPS } from '@services/assistantService';
import { setPendingFeedback } from '@services/feedbackDraftStore';
import { greeting } from '@utils/date';

/** Manager assistant: answers from the live store; drafted feedback can go straight into Request changes. */
const ManagerAssistantWidget = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { state } = useAppData();
  const { teamEmployees, teamSubmissions, teamLeaveRequests } = useTeam();
  const { settings } = useManagerSettings();
  const { attention } = useManagerDashboard();
  const name = user?.name ?? 'there';

  return (
    <AssistantChat
      storageKey={`mint_manager_chat_${user?.id ?? 'default'}`}
      greeting={`${greeting()}, ${name.split(' ')[0]}! Ask me about your team's workload, reviews, leave or what needs your attention.`}
      chips={MANAGER_QUICK_CHIPS}
      placeholder="Ask about your team..."
      subtitle="Answers from your team's live data"
      onAsk={(text) =>
        askManager(text, {
          managerName: name,
          team: teamEmployees,
          tasks: state.tasks,
          submissions: teamSubmissions,
          leaveRequests: teamLeaveRequests,
          thresholds: settings,
          attention,
        })
      }
      onAction={(action) => {
        if (action.feedback) setPendingFeedback(action.feedback);
        navigate(action.to);
        return true;
      }}
    />
  );
};

export default ManagerAssistantWidget;
