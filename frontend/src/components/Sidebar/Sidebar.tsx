import { AgentsList } from '../AgentsList';
import { CreateAgentButton } from '../CreateAgentButton';
import styles from './Sidebar.module.scss';

const Sidebar = () => {
  return (
    <div className={styles.sidebar}>
      <h2 className={styles.title}>Агенти</h2>
      <CreateAgentButton />
      <div className={styles.content}>
        <AgentsList />
      </div>
    </div>
  );
};

export default Sidebar;
