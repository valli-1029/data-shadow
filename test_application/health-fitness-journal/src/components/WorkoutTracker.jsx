
import { useState,useEffect } from "react";
import {
    executeDataShadow,
    setConsent,
    getOfflineRequests,
    processOfflineQueue
} from "datashadow-framework";

function WorkoutTracker() {
 const [workouts, setWorkouts] = useState(() => {
    try {
        const saved = localStorage.getItem("fitnessWorkouts");

        return saved
            ? JSON.parse(saved)
            : [
                { id: 1, name: "Morning Walk", duration: 25 },
                { id: 2, name: "Stretching", duration: 20 }
            ];
    } catch {
        return [
            { id: 1, name: "Morning Walk", duration: 25 },
            { id: 2, name: "Stretching", duration: 20 }
        ];
    }
});
    useEffect(() => {
    localStorage.setItem(
        "fitnessWorkouts",
        JSON.stringify(workouts)
    );
}, [workouts]);

    const [name, setName] = useState("");
    const [duration, setDuration] = useState("");
    const [steps, setSteps] = useState("");
    const [remoteConsent, setRemoteConsent] = useState(null);
    const [result, setResult] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [offlineRequests, setOfflineRequests] = useState([]);

    const task = "calculate_fitness_summary";

    const totalDuration = workouts.reduce(
        (total, workout) => total + workout.duration, 0
    );

    function addWorkout() {
        if (!name.trim() || !duration || Number(duration) <= 0) return;

        setWorkouts([
            ...workouts,
            {
                id: Date.now(),
                name: name,
                duration: Number(duration)
            }
        ]);

        setName("");
        setDuration("");
    }

    async function runDataShadow(data, requestId) {
        setLoading(true);
        setMessage("");

        try {
            const response = await executeDataShadow(
                data,
                task,
                requestId
            );

            if (response.status === "CONSENT_REQUIRED") {
                setMessage("Consent is required before remote processing.");
            }
            else if (response.status === "QUEUED_OFFLINE") {
                setMessage("Request saved. Waiting for internet connection.");
                await loadOfflineRequests();
            }
            else {
                setResult(response);
                setMessage("DataShadow execution completed.");
            }
        }
        catch (error) {
            setMessage("Error: " + error.message);
        }

        setLoading(false);
    }

    async function loadOfflineRequests() {
        const requests = await getOfflineRequests();
        setOfflineRequests(requests);
    }

    async function approveAndSync(requestId, requestTask) {
        setLoading(true);
        setMessage("Approving and syncing request...");

        try {
            await setConsent(requestId, requestTask, true);

            await processOfflineQueue();

            const requests = await getOfflineRequests();
            setOfflineRequests(requests);

            const stillPending = requests.some(
                request => request.id === requestId
            );

            if (stillPending) {
                setMessage("Request is still pending. Check the browser console.");
            } else {
                setMessage("Offline request synced successfully!");
            }

        } catch (error) {
            setMessage("Sync error: " + error.message);
            console.error(error);
        } finally {
            setLoading(false);
        }
    }
    async function submitActivity() {
        if (remoteConsent === null) {
            setMessage("Please choose Allow or Deny before submitting.");
            return;
        }

        if (remoteConsent === false) {
            setMessage("Consent denied. No remote request was sent.");
            return;
        }

        if (steps === "" || !Number.isInteger(Number(steps)) ||
            Number(steps) < 0 || Number(steps) > 100000) {
            setMessage("Enter a valid step count.");
            return;
        }

        const data = {
            steps: Number(steps),
            duration: totalDuration
        };

        const requestId = crypto.randomUUID();

        setResult(null);
        await setConsent(requestId, task, true);
        await runDataShadow(data, requestId);
        setRemoteConsent(null);
    }

    return (
        <div className="content-page">
            <h1>Workout Tracker</h1>
            <p>Record your daily physical activities.</p>

            <div className="form-card">
                <input
                    placeholder="Workout name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                />

                <input
                    type="number"
                    min="1"
                    placeholder="Duration in minutes"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                />

                <button onClick={addWorkout}>Add Workout</button>
            </div>

            <div className="workout-list">
                {workouts.map(workout => (
                    <div className="workout-item" key={workout.id}>
                        <span>{workout.name}</span>
                        <span>{workout.duration} mins</span>
                    </div>
                ))}
            </div>

            <div className="form-card">
                <h2>DataShadow Activity Summary</h2>
                <p>Prepare a privacy-filtered activity summary.</p>

                <input
                    type="number"
                    min="0"
                    max="100000"
                    placeholder="Today's steps"
                    value={steps}
                    onChange={e => setSteps(e.target.value)}
                />

                <p>Total exercise duration: {totalDuration} minutes</p>

                <button onClick={submitActivity} disabled={loading}>
                    {loading ? "Processing..." : "Analyze with DataShadow"}
                </button>

                <div className="remote-consent">
                    <p>Allow remote server to access activity information?</p>

                    <div className="consent-actions">
                        <button
                            type="button"
                            className={remoteConsent === true ? "consent-selected" : ""}
                            onClick={() => setRemoteConsent(true)}
                        >
                            Allow
                        </button>

                        <button
                            type="button"
                            className={remoteConsent === false ? "consent-denied" : ""}
                            onClick={() => setRemoteConsent(false)}
                        >
                            Deny
                        </button>
                    </div>

                    <small>
                        Only steps and exercise duration are sent.
                    </small>
                </div>

                {message && <p>{message}</p>}

                {result && (
                    <div>
                        <h3>DataShadow Result</h3>
                        <pre>{JSON.stringify(result, null, 2)}</pre>
                    </div>
                )}
            </div>

            <div className="form-card">
                <h2>Offline Requests</h2>

                <button onClick={loadOfflineRequests}>
                    Check Pending Requests
                </button>

                {offlineRequests
                    .filter(request => request.status === "PENDING")
                    .map(request => (
                        <div key={request.id}>
                            <p>Task: {request.task}</p>
                            <p>Request ID: {request.id}</p>


                            <button
                                type="button"
                                onClick={() => approveAndSync(request.id, request.task)}
                                disabled={loading}
                            >
                                {loading ? "Syncing..." : "Approve and Sync"}
                            </button>
                        </div>
                    ))}
            </div>
        </div>
    );
}

export default WorkoutTracker;
