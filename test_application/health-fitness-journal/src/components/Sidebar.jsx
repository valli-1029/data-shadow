
function Sidebar({activePage,setActivePage}) {
    const menuItems=[
        "Dashboard",
        "Activities",
        "Health Journal",
        "Medications"
    ];

    return (
        <aside className="sidebar">
            <h2>WellTrack</h2>
            <p className="sidebar-subtitle">Health & Fitness</p>

            <nav>
                {menuItems.map(item=>(
                    <button
                        key={item}
                        className={activePage===item?"active":""}
                        onClick={()=>setActivePage(item)}
                    >
                        {item}
                    </button>
                ))}
            </nav>

            <div className="sidebar-footer">
                Your wellness, your space.
            </div>
        </aside>
    );
}

export default Sidebar;
