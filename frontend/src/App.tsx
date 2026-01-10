import styles from './App.module.scss';
import { AgentDetail } from './components/AgentDetail';
import { Sidebar } from './components/Sidebar';

function App() {
  return (
    <div className={styles.app}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <Sidebar />
        </aside>
        <main className={styles.content}>
          <AgentDetail />
        </main>
      </div>
    </div>
  );
}

export default App;
