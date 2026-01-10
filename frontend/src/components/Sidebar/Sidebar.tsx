import { NavLink } from 'react-router-dom';
import { AgentsList } from '../AgentsList';
import { CreateAgentButton } from '../CreateAgentButton';
import styles from './Sidebar.module.scss';

const Sidebar = () => {
  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.title}>Агенти</h2>
        <div style={{ padding: '0.5rem 0' }}>
          <CreateAgentButton />
        </div>
      </div>

      <div className={styles.content}>
        <AgentsList />
      </div>

      <div className={styles.userFooter}>
        <NavLink
          to="/profile"
          className={({ isActive }) => isActive ? styles.active : ''}
          title="User Profile"
        >
          <div className={styles.avatar}>AU</div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>Admin User</span>
            <span className={styles.userEmail}>admin@example.com</span>
          </div>
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
