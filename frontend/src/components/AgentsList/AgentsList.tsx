import { useNavigate } from 'react-router-dom';
import { useAgentsListLogic } from '../../hooks/AgentsList';
import styles from './AgentsList.module.scss';

const AgentsList = () => {
  const { agents, isLoading, error, selectedAgentId, handleSelectAgent } = useAgentsListLogic();
  const navigate = useNavigate();

  const handleAgentClick = (id: string) => {
    handleSelectAgent(id);
    navigate('/');
  };

  if (isLoading) return <div role="status" aria-live="polite" className={styles.loading}>Loading…</div>;
  if (error) return <div role="alert" className={styles.error}>Something went wrong.</div>;

  return (
    <div className={styles.container}>
      <ul role="list" aria-label="Agents list">
        {agents.map((agent) => (
          <li key={agent.id}>
            <button
              type="button"
              onClick={() => handleAgentClick(agent.id)}
              aria-pressed={selectedAgentId === agent.id}
            >
              {agent.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AgentsList;
