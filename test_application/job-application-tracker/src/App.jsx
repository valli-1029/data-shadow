import {useEffect,useState} from "react";
import {
    executeDataShadow,
    setConsent
} from "datashadow-framework";

const API="http://localhost:3000/api/applications";

const emptyForm={
    company:"",
    role:"",
    location:"",
    applicationDate:new Date().toISOString().slice(0,10),
    status:"Applied",
    interviewDate:"",
    interviewRound:"",
    followUpDate:"",
    notes:""
};

const statuses=["Applied","Assessment","Interview","Selected","Rejected"];
function readNotes() {
    try {
        return JSON.parse(localStorage.getItem("jobPrivateNotes") || "{}");
    }
    catch {
        return {};
    }
}
async function request(url,options) {
    let response;

    try {
        response=await fetch(url,options);
    }
    catch {
        throw new Error("Cannot reach the server. Check that it is running on port 3001.");
    }

    let data=null;

    try {
        data=await response.json();
    }
    catch {}

    if(!response.ok) {
        throw new Error(data?.error || data?.message || `Server error (${response.status})`);
    }

    return data;
}

const emptyToNull=value=>value==="" ? null : value;

function App() {
    const [applications,setApplications]=useState([]);
    const [form,setForm]=useState(emptyForm);
    const [editingId,setEditingId]=useState(null);
    const [search,setSearch]=useState("");
    const [filter,setFilter]=useState("All");
    const [showForm,setShowForm]=useState(false);
    const [loading,setLoading]=useState(true);
    const [message,setMessage]=useState("");
    const [formError,setFormError]=useState("");
    const [submitting,setSubmitting]=useState(false);
    const [notesById,setNotesById]=useState(readNotes);
    const [activePage,setActivePage]=useState("Dashboard");
    const [remoteConsent,setRemoteConsent]=useState(null);
    useEffect(()=>{
        loadApplications();
    },[]);

    function saveNotes(notes) {
        try {
            localStorage.setItem("jobPrivateNotes",JSON.stringify(notes));
        }
        catch {
            setMessage("Could not save private notes in this browser.");
        }

        setNotesById(notes);
    }

    async function loadApplications() {
        try {
            const data=await request(API);
            setApplications(Array.isArray(data) ? data : []);
        }
        catch(error) {
            setMessage(error.message);
        }
        finally {
            setLoading(false);
        }
    }

    function openAddForm() {
      setRemoteConsent(null);
        setForm({
            ...emptyForm,
            applicationDate:new Date().toISOString().slice(0,10)
        });
        setEditingId(null);
        setFormError("");
        setShowForm(true);
    }

    function closeForm() {
      setRemoteConsent(null);
        setShowForm(false);
        setFormError("");
    }

    function updateForm(e) {
        const {name,value}=e.target;
        setForm(old=>({...old,[name]:value}));
    }

   
async function executeProtectedRequest(data,task) {
    const requestId=crypto.randomUUID();

    if(remoteConsent!==true) {
        return {status:"CONSENT_DENIED"};
    }

    let result=await executeDataShadow(data,task,requestId);

    if(result.status==="CONSENT_REQUIRED") {
        await setConsent(requestId,task,true);
        result=await executeDataShadow(data,task,requestId);
    }

    if(result.status==="BLOCKED") {
        throw new Error(
            "DataShadow blocked this request. Privacy review required: "+
            (result.fields || []).join(", ")
        );
    }

    if(result.status!=="SUCCESS") {
        throw new Error("Request could not be completed: "+result.status);
    }

    return result.result;
}


    async function submitApplication(e) {
        e.preventDefault();
        setFormError("");

        if(!form.company.trim() || !form.role.trim()) {
            setFormError("Company and job role are required.");
            return;
        }

        const {notes,...rest}=form;

        const publicData={
            ...rest,
            company:rest.company.trim(),
            role:rest.role.trim(),
            applicationDate:emptyToNull(rest.applicationDate),
            interviewDate:emptyToNull(rest.interviewDate),
            followUpDate:emptyToNull(rest.followUpDate)
        };

        setSubmitting(true);

        try {
            let result;

            if(editingId) {
                result=await executeProtectedRequest(
                    {id:Number(editingId),...publicData},
                    "update_job_application"
                );
            }
            else {
                result=await executeProtectedRequest(
                    publicData,
                    "create_job_application"
                );
            }

            if(result.status==="CONSENT_DENIED") {
                setFormError("Transmission was not approved. Nothing was sent.");
                return;
            }

            const id=editingId ?? result?.id;

            if(id!==undefined && id!==null) {
                saveNotes({...notesById,[id]:notes});
            }

            await loadApplications();

            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);

            setMessage(
                editingId
                    ? "Application updated successfully."
                    : "Application added successfully."
            );
        }
        catch(error) {
            setFormError(error.message);
        }
        finally {
            setSubmitting(false);
        }
    }

    function editApplication(application) {
      setRemoteConsent(null);
        setForm({
            company:application.company,
            role:application.role,
            location:application.location || "",
            applicationDate:application.applicationDate?.slice(0,10) || "",
            status:application.status,
            interviewDate:application.interviewDate?.slice(0,10) || "",
            interviewRound:application.interviewRound || "",
            followUpDate:application.followUpDate?.slice(0,10) || "",
            notes:notesById[application.id] || ""
        });

        setEditingId(application.id);
        setFormError("");
        setShowForm(true);
    }

   async function deleteApplication(id) {
    if(!window.confirm("Are you sure you want to delete this application?")) {
        return;
    }

    if(!window.confirm("Allow DataShadow to send this application ID to the server?")) {
        return;
    }

    try {
        const requestId=crypto.randomUUID();

        let result=await executeDataShadow(
            {id:Number(id)},
            "delete_job_application",
            requestId
        );

        if(result.status==="CONSENT_REQUIRED") {
            await setConsent(requestId,"delete_job_application",true);

            result=await executeDataShadow(
                {id:Number(id)},
                "delete_job_application",
                requestId
            );
        }

        if(result.status!=="SUCCESS") {
            throw new Error(
                "Delete failed: "+result.status
            );
        }

        const updatedNotes={...notesById};
        delete updatedNotes[id];

        saveNotes(updatedNotes);

        await loadApplications();

        setMessage("Application deleted successfully");

    }
    catch(error) {
        setMessage(error.message);
    }
}

    const filtered=applications.filter(application=>{
        const matchesSearch=(
            application.company+" "+
            application.role+" "+
            (application.location || "")
        ).toLowerCase().includes(search.toLowerCase());

        const matchesStatus=filter==="All" || application.status===filter;

        return matchesSearch && matchesStatus;
    });

    const total=applications.length;
    const applied=applications.filter(a=>a.status==="Applied").length;
    const interviews=applications.filter(a=>a.status==="Interview").length;
    const selected=applications.filter(a=>a.status==="Selected").length;
    const rejected=applications.filter(a=>a.status==="Rejected").length;

    const upcoming=applications.filter(a=>
        a.followUpDate &&
        new Date(a.followUpDate.slice(0,10)+"T00:00:00")>=
        new Date(new Date().toDateString())
    ).sort((a,b)=>a.followUpDate.localeCompare(b.followUpDate));

    return (
        <div className="app-layout">

            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">J</div>
                    <span>JobTrack</span>
                </div>

                <div className="side-label">WORKSPACE</div>

                <div
                    className={`side-link ${activePage==="Dashboard" ? "active" : ""}`}
                    onClick={()=>setActivePage("Dashboard")}
                >
                    ▦ Dashboard
                </div>

                <div
                    className={`side-link ${activePage==="Applications" ? "active" : ""}`}
                    onClick={()=>setActivePage("Applications")}
                >
                    ▤ Applications
                </div>

                <div
                    className={`side-link ${activePage==="Follow-ups" ? "active" : ""}`}
                    onClick={()=>setActivePage("Follow-ups")}
                >
                    ◷ Follow-ups
                </div>

                <div className="sidebar-bottom">
                    <div className="profile-circle">JT</div>
                    <div>
                        <strong>Job Tracker</strong>
                        <small>Personal workspace</small>
                    </div>
                </div>
            </aside>

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <span className="breadcrumb">
                            Workspace / {activePage}
                        </span>
                        <h1>{activePage}</h1>
                    </div>

                    <button
                        type="button"
                        className="primary-btn"
                        onClick={openAddForm}
                    >
                        + Add Application
                    </button>
                </header>

                {message && (
                    <div className="message">
                        {message}
                        <button type="button" onClick={()=>setMessage("")}>×</button>
                    </div>
                )}

                {activePage==="Dashboard" && (
                    <>
                        <section className="welcome">
                            <div>
                                <h2>Your career journey, organized.</h2>
                                <p>Keep track of every opportunity in one place.</p>
                            </div>
                            <div className="welcome-icon">✦</div>
                        </section>

                        <section className="stats-grid">
                            <div className="stat-card">
                                <span>Total Applications</span>
                                <strong>{total}</strong>
                                <small>All tracked opportunities</small>
                            </div>

                            <div className="stat-card">
                                <span>Applied</span>
                                <strong>{applied}</strong>
                                <small>Applications submitted</small>
                            </div>

                            <div className="stat-card">
                                <span>Interviews</span>
                                <strong>{interviews}</strong>
                                <small>Interview stage</small>
                            </div>

                            <div className="stat-card">
                                <span>Selected</span>
                                <strong>{selected}</strong>
                                <small>Successful applications</small>
                            </div>
                        </section>

                        <section className="content-grid">
                            <div className="panel applications-panel">
                                <div className="panel-heading">
                                    <div>
                                        <h2>Applications</h2>
                                        <p>Manage and track your job opportunities.</p>
                                    </div>
                                    <span className="count-badge">
                                        {filtered.length} records
                                    </span>
                                </div>

                                <div className="filters">
                                    <input
                                        placeholder="Search company or role..."
                                        value={search}
                                        onChange={e=>setSearch(e.target.value)}
                                    />

                                    <select
                                        value={filter}
                                        onChange={e=>setFilter(e.target.value)}
                                    >
                                        <option value="All">All statuses</option>
                                        {statuses.map(status=>(
                                            <option key={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>

                                {loading ? (
                                    <p className="empty-state">Loading applications...</p>
                                ) : filtered.length===0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon">▤</div>
                                        <h3>No applications found</h3>
                                        <p>Add your first job application to get started.</p>
                                    </div>
                                ) : (
                                    <div className="table-wrapper">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Company / Role</th>
                                                    <th>Applied date</th>
                                                    <th>Status</th>
                                                    <th>Follow-up</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {filtered.map(application=>(
                                                    <tr key={application.id}>
                                                        <td>
                                                            <strong>{application.company}</strong>
                                                            <small>{application.role}</small>
                                                        </td>
                                                        <td>{application.applicationDate?.slice(0,10)}</td>
                                                        <td>
                                                            <span className={`status ${application.status.toLowerCase()}`}>
                                                                {application.status}
                                                            </span>
                                                        </td>
                                                        <td>{application.followUpDate?.slice(0,10) || "—"}</td>
                                                        <td>
                                                            <div className="actions">
                                                                <button type="button" onClick={()=>editApplication(application)}>Edit</button>
                                                                <button type="button" className="delete-btn" onClick={()=>deleteApplication(application.id)}>Delete</button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            <div className="right-column">
                                <div className="panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h2>Follow-ups</h2>
                                            <p>Upcoming reminders</p>
                                        </div>
                                        <span>◷</span>
                                    </div>

                                    {upcoming.length===0 ? (
                                        <p className="empty-small">No upcoming follow-ups.</p>
                                    ) : upcoming.map(item=>(
                                        <div className="follow-item" key={item.id}>
                                            <div className="follow-dot"></div>
                                            <div>
                                                <strong>{item.company}</strong>
                                                <small>{item.role}</small>
                                                <small className="follow-date">
                                                    {item.followUpDate?.slice(0,10)}
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="panel summary-panel">
                                    <h2>Application summary</h2>

                                    <div className="summary-row">
                                        <span>Assessment</span>
                                        <strong>{applications.filter(a=>a.status==="Assessment").length}</strong>
                                    </div>

                                    <div className="summary-row">
                                        <span>Rejected</span>
                                        <strong>{rejected}</strong>
                                    </div>

                                    <div className="summary-row">
                                        <span>Selected</span>
                                        <strong>{selected}</strong>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {activePage==="Applications" && (
                    <section className="panel">
                        <div className="panel-heading">
                            <div>
                                <h2>All Applications</h2>
                                <p>Manage and track your job opportunities.</p>
                            </div>

                            <span className="count-badge">
                                {filtered.length} records
                            </span>
                        </div>

                        <div className="filters">
                            <input
                                placeholder="Search company or role..."
                                value={search}
                                onChange={e=>setSearch(e.target.value)}
                            />

                            <select
                                value={filter}
                                onChange={e=>setFilter(e.target.value)}
                            >
                                <option value="All">All statuses</option>
                                {statuses.map(status=>(
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </div>

                        {loading ? (
                            <p className="empty-state">Loading applications...</p>
                        ) : filtered.length===0 ? (
                            <p className="empty-state">No applications found.</p>
                        ) : (
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Company / Role</th>
                                            <th>Applied Date</th>
                                            <th>Status</th>
                                            <th>Follow-up</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filtered.map(application=>(
                                            <tr key={application.id}>
                                                <td>
                                                    <strong>{application.company}</strong>
                                                    <small>{application.role}</small>
                                                </td>
                                                <td>{application.applicationDate?.slice(0,10)}</td>
                                                <td>{application.status}</td>
                                                <td>{application.followUpDate?.slice(0,10) || "—"}</td>
                                                <td>
                                                    <div className="actions">
                                                        <button type="button" onClick={()=>editApplication(application)}>Edit</button>
                                                        <button type="button" className="delete-btn" onClick={()=>deleteApplication(application.id)}>Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {activePage==="Follow-ups" && (
                    <section className="panel">
                        <div className="panel-heading">
                            <div>
                                <h2>Upcoming Follow-ups</h2>
                                <p>Keep track of your upcoming reminders.</p>
                            </div>
                        </div>

                        {loading ? (
                            <p className="empty-state">Loading follow-ups...</p>
                        ) : upcoming.length===0 ? (
                            <p className="empty-state">No upcoming follow-ups.</p>
                        ) : upcoming.map(item=>(
                            <div className="follow-item" key={item.id}>
                                <div className="follow-dot"></div>
                                <div>
                                    <strong>{item.company}</strong>
                                    <small>{item.role}</small>
                                    <small className="follow-date">
                                        {item.followUpDate?.slice(0,10)}
                                    </small>
                                    <button
                                        type="button"
                                        onClick={()=>editApplication(item)}
                                    >
                                        Edit Application
                                    </button>
                                </div>
                            </div>
                        ))}
                    </section>
                )}

            </main>

            {showForm && (
                <div
                    className="modal-backdrop"
                    onClick={e=>{
                        if(e.target===e.currentTarget) closeForm();
                    }}
                >
                    <div className="modal">
                        <div className="modal-heading">
                            <div>
                                <h2>{editingId ? "Edit Application" : "Add Application"}</h2>
                                <p>Enter the opportunity details below.</p>
                            </div>

                            <button
                                type="button"
                                className="close-btn"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        {formError && (
                            <div
                                className="message"
                                style={{background:"#ffe8e5",color:"#b34e45"}}
                            >
                                {formError}
                            </div>
                        )}

                        <form onSubmit={submitApplication}>
                            <div className="form-grid">
                                <label>
                                    Company *
                                    <input
                                        name="company"
                                        value={form.company}
                                        onChange={updateForm}
                                        required
                                    />
                                </label>

                                <label>
                                    Job Role *
                                    <input
                                        name="role"
                                        value={form.role}
                                        onChange={updateForm}
                                        required
                                    />
                                </label>

                                <label>
                                    Location
                                    <input
                                        name="location"
                                        value={form.location}
                                        onChange={updateForm}
                                    />
                                </label>

                                <label>
                                    Application Date
                                    <input
                                        type="date"
                                        name="applicationDate"
                                        value={form.applicationDate}
                                        onChange={updateForm}
                                    />
                                </label>

                                <label>
                                    Status
                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={updateForm}
                                    >
                                        {statuses.map(status=>(
                                            <option key={status}>{status}</option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Interview Date
                                    <input
                                        type="date"
                                        name="interviewDate"
                                        value={form.interviewDate}
                                        onChange={updateForm}
                                    />
                                </label>

                                <label>
                                    Interview Round
                                    <input
                                        name="interviewRound"
                                        placeholder="Technical / HR / Manager"
                                        value={form.interviewRound}
                                        onChange={updateForm}
                                    />
                                </label>

                                <label>
                                    Follow-up Date
                                    <input
                                        type="date"
                                        name="followUpDate"
                                        value={form.followUpDate}
                                        onChange={updateForm}
                                    />
                                </label>

                                <label className="full-width">
                                    Private Notes
                                    <textarea
                                        name="notes"
                                        rows="3"
                                        value={form.notes}
                                        onChange={updateForm}
                                        placeholder="Your personal thoughts and reminders..."
                                    />
                                    <small className="privacy-hint">
                                        Private notes are saved in this browser, not sent to the server.
                                    </small>
                                </label>
                            </div>

                            <div className="form-actions">
    <button
        type="button"
        className="secondary-btn"
        onClick={closeForm}
    >
        Cancel
    </button>

    <button
        type="submit"
        className="primary-btn"
        disabled={submitting}
    >
        {submitting
            ? "Saving..."
            : editingId
                ? "Save Changes"
                : "Add Application"}
    </button>
</div>

<div className="remote-consent">
    <p>Allow remote server to access application information?</p>

    <div className="consent-actions">
        <button
            type="button"
            className={remoteConsent===true ? "consent-selected" : ""}
            onClick={()=>setRemoteConsent(true)}
        >
            Allow
        </button>

        <button
            type="button"
            className={remoteConsent===false ? "consent-denied" : ""}
            onClick={()=>setRemoteConsent(false)}
    
        >
            Deny
        </button>
    </div>

    <small>
        Private notes are always stored locally.
    </small>
</div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default App;
