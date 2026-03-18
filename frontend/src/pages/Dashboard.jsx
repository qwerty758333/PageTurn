import { useAuth } from '../auth/AuthProvider';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <section className="page">
      <header className="page-header">
        <h1>Your Dashboard</h1>
        <p>Welcome back, {user?.name || user?.email?.split('@')[0]}! Here's your reading summary.</p>
      </header>

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-icon">📖</div>
          <div className="stat-info">
            <h3>Books Read</h3>
            <p className="stat-value">0</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-info">
            <h3>Reading Streak</h3>
            <p className="stat-value">0 Days</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <h3>Library Total</h3>
            <p className="stat-value">0</p>
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Next steps</h2>
        <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Create your first story (Author role)</li>
          <li>Browse the catalog and start reading</li>
          <li>Enable premium for offline reading and audiobooks</li>
        </ul>
      </div>
    </section>
  );
}
