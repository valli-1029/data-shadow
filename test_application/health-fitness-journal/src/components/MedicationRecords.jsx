
import {useState} from "react";

function MedicationRecords() {
    const [records,setRecords]=useState(()=>{
        return JSON.parse(localStorage.getItem("medicationRecords") || "[]");
    });

    const [name,setName]=useState("");
    const [schedule,setSchedule]=useState("");

    function addRecord() {
        if(!name.trim() || !schedule.trim()) return;

        const updatedRecords=[
            ...records,
            {
                id:Date.now(),
                name:name,
                schedule:schedule
            }
        ];

        setRecords(updatedRecords);
        localStorage.setItem("medicationRecords",JSON.stringify(updatedRecords));

        setName("");
        setSchedule("");
    }

    return (
        <div className="content-page">
            <h1>Private Medication Records</h1>
            <p>Store fictional medication records locally for testing.</p>

            <div className="form-card">
                <input
                    placeholder="Record name"
                    value={name}
                    onChange={e=>setName(e.target.value)}
                />

                <input
                    placeholder="Schedule"
                    value={schedule}
                    onChange={e=>setSchedule(e.target.value)}
                />

                <button onClick={addRecord}>Save Record</button>
            </div>

            <div className="journal-list">
                {records.map(record=>(
                    <div className="journal-item" key={record.id}>
                        <h3>{record.name}</h3>
                        <p>{record.schedule}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MedicationRecords;
