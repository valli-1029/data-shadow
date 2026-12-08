
function ActivityCard({title,value,unit,icon,description}) {
    return (
        <div className="activity-card">
            <div className="activity-icon">{icon}</div>
            <p>{title}</p>
            <h2>{value} <span>{unit}</span></h2>
            <small>{description}</small>
        </div>
    );
}

export default ActivityCard;
