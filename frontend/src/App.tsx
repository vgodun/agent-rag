import { Routes, Route } from 'react-router-dom';
import styles from './App.module.scss';
import { AgentDetail } from './components/AgentDetail';
import { Profile } from './components/Profile';
import { Sidebar } from './components/Sidebar';

function App() {
  return (
    <div className={styles.app}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <Sidebar />
        </aside>
        <main className={styles.content}>
          <Routes>
            <Route path="/" element={<AgentDetail />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
