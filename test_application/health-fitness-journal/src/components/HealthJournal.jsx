
import {useState} from "react";

function HealthJournal() {
    const [entries,setEntries]=useState(()=>{
        return JSON.parse(localStorage.getItem("healthJournal") || "[]");
    });

    const [note,setNote]=useState("");

    function addEntry() {
        if(!note.trim()) return;

        const updatedEntries=[
            ...entries,
            {
                id:Date.now(),
                date:new Date().toLocaleDateString(),
                note:note
            }
        ];

        setEntries(updatedEntries);
        localStorage.setItem("healthJournal",JSON.stringify(updatedEntries));
        setNote("");
    }

    return (
        <div className="content-page">
            <h1>Private Health Journal</h1>
            <p>Keep personal journal entries in this browser.</p>

            <div className="form-card">
                <textarea
                    placeholder="Write a sample journal entry..."
                    value={note}
                    onChange={e=>setNote(e.target.value)}
                />

                <button onClick={addEntry}>Save Entry</button>
            </div>

            <div className="journal-list">
                {entries.map(entry=>(
                    <div className="journal-item" key={entry.id}>
                        <small>{entry.date}</small>
                        <p>{entry.note}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default HealthJournal;
