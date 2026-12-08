
import {useState} from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import WorkoutTracker from "./components/WorkoutTracker";
import HealthJournal from "./components/HealthJournal";
import MedicationRecords from "./components/MedicationRecords";
import "./App.css";

function App() {
    const [activePage,setActivePage]=useState("Dashboard");

    function renderPage() {
        switch(activePage) {
            case "Dashboard":
                return <Dashboard />;
            case "Activities":
                return <WorkoutTracker />;
            case "Health Journal":
                return <HealthJournal />;
            case "Medications":
                return <MedicationRecords />;
            default:
                return <Dashboard />;
        }
    }

    return (
        <div className="app-container">
            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
            />

            <main className="main-content">
                {renderPage()}
            </main>
        </div>
    );
}

export default App;
