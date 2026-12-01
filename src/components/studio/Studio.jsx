import "./Studio.css";

const Studio = (props) => {
    return (
        <section
            className="studio"
            onClick={props.onClick}
            onKeyDown={(event)=>{
                if(event.key === "Enter"){
                    props.onClick();
                }
            }}
            role="button"
            tabIndex={0}
        >
            {props.src && (
                <img
                    src={`https://topic-server-014r.onrender.com/images/${props.src}`}
                    alt={props.title}
                />
            )}

            <div className="studio-info">
                <h3>{props.title}</h3>
                <p>{props.description}</p>
            </div>

            <div className="studio-action">

                <button type="button" onClick={props.onEdit}>
                    Edit
                </button>
                
                <button type="button" onClick={props.onDelete}>
                    Delete
                </button>

            </div>
        </section>
    )
}

export default Studio;