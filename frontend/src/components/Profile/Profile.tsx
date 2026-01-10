import styles from './Profile.module.scss';

const Profile = () => {
    // Mock user data since we don't have auth yet
    const user = {
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'Administrator',
        joinDate: 'Jan 2024',
        stats: {
            agentsCreated: 12,
            totalMessages: '1.4k',
            cpuUsage: '12%'
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.avatarContainer}>
                    <span className={styles.avatarLabel}>👨‍💻</span>
                </div>
                <h1 className={styles.title}>{user.name}</h1>
                <p className={styles.subtitle}>{user.email} • {user.role}</p>
            </header>

            <div className={styles.card}>
                <div className={styles.sectionTitle}>
                    <h3>Overview</h3>
                </div>
                <div className={styles.statsGrid}>
                    <div className={styles.statItem}>
                        <span className={styles.statValue}>{user.stats.agentsCreated}</span>
                        <span className={styles.statLabel}>Active Agents</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statValue}>{user.stats.totalMessages}</span>
                        <span className={styles.statLabel}>Total Messages</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statValue}>{user.stats.cpuUsage}</span>
                        <span className={styles.statLabel}>System Load</span>
                    </div>
                </div>
                <div className={styles.fieldGroup}>
                    <div className={styles.field}>
                        <label>Full Name</label>
                        <div className={styles.value}>{user.name}</div>
                    </div>
                    <div className={styles.field}>
                        <label>Email Address</label>
                        <div className={styles.value}>{user.email}</div>
                    </div>
                    <div className={styles.field}>
                        <label>Member Since</label>
                        <div className={styles.value}>{user.joinDate}</div>
                    </div>
                    <div className={styles.field}>
                        <label>Role</label>
                        <div className={styles.value}>{user.role}</div>
                    </div>
                </div>
            </div>

            <div className={styles.card}>
                <div className={styles.sectionTitle}>
                    <h3>Preferences</h3>
                </div>
                <ul className={styles.settingsList}>
                    <li className={styles.settingItem}>
                        <div className={styles.settingContent}>
                            <h4>Email Notifications</h4>
                            <p>Receive weekly activity reports</p>
                        </div>
                        <button className={styles.toggle} role="switch" aria-checked="true" aria-label="Toggle notifications" />
                    </li>
                    <li className={styles.settingItem}>
                        <div className={styles.settingContent}>
                            <h4>Dark Mode</h4>
                            <p>Switch between light and dark themes</p>
                        </div>
                        <button className={styles.toggle} role="switch" aria-checked="false" aria-label="Toggle dark mode" />
                    </li>
                    <li className={styles.settingItem}>
                        <div className={styles.settingContent}>
                            <h4>Developer Mode</h4>
                            <p>Show advanced debugging information</p>
                        </div>
                        <button className={styles.toggle} role="switch" aria-checked="true" aria-label="Toggle developer mode" />
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default Profile;
