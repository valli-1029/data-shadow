
import ActivityCard from "./ActivityCard";
function Dashboard() {
    return (
        <div className="dashboard">
            <div className="page-heading">
                <div>
                    <h1>Good morning!</h1>
                    <p>Here's your daily activity overview.</p>
                </div>
                <span className="date-label">
                    {new Date().toLocaleDateString()}
                </span>
            </div>

            <div className="activity-grid">
                <ActivityCard
                    title="Daily Steps"
                    value="6,240"
                    unit="steps"
                    icon="👟"
                    description="Today's step count"
                />

                <ActivityCard
                    title="Exercise"
                    value="45"
                    unit="mins"
                    icon="⏱️"
                    description="Today's active time"
                />

                <ActivityCard
                    title="Workouts"
                    value="2"
                    unit="sessions"
                    icon="🏃"
                    description="Activities completed"
                />
            </div>

            <div className="dashboard-section">
                <h2>Today's Progress</h2>
                <p>Step goal: 6,240 / 10,000</p>
                <div className="progress-track">
                    <div className="progress-fill"></div>
                </div>
            </div>

            <div className="dashboard-section">
                <h2>Recent Activity</h2>
                <div className="recent-activity">
                    <span>🚶 Morning Walk</span>
                    <span>25 minutes</span>
                </div>
                <div className="recent-activity">
                    <span>🧘 Stretching</span>
                    <span>20 minutes</span>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
