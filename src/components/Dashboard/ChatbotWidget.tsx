import React from 'react';
import { useNavigate } from 'react-router-dom';
import AssistantChat from '../Common/Assistant/AssistantChat';
import { useAuth } from '@hooks/useAuth';
import { useAppData } from '@hooks/useAppData';
import { ask } from '@services/assistantService';
import { greeting } from '@utils/date';

const QUICK_CHIPS = [
  'What should I do first?',
  'Tasks due this week',
  'Overdue tasks',
  'My next meeting',
  'My leave balance',
  "Today's attendance status",
];

/** Employee assistant: the shared chat window wired to the employee questions. */
export const ChatbotWidget: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { state } = useAppData();

  const firstName = user?.name ? user.name.split(' ')[0] : 'there';
  const employeeId = user?.employeeId || user?.id || 'emp-1';

  return (
    <AssistantChat
      storageKey={`mint_chat_history_${user?.id || 'default'}`}
      greeting={`${greeting()}, ${firstName}! I'm MINT Assistant. Ask me about tasks, meetings, leave, or attendance!`}
      chips={QUICK_CHIPS}
      placeholder="Ask about tasks, leave, meetings..."
      subtitle="Ready with live store data"
      onAsk={(text) =>
        ask(text, {
          tasks: state.tasks,
          meetings: state.meetings,
          attendance: state.attendance,
          leaveBalances: state.leaveBalances,
          employeeId,
          userName: user?.name || 'there',
        })
      }
      onAction={(action) => {
        navigate(action.to);
        return true;
      }}
    />
  );
};

export default ChatbotWidget;
