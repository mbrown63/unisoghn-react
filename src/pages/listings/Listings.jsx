import "./Listings.css";
import {useState, useEffect} from "react";
import axios from "axios";

import Studio from "../../components/studio/Studio";

const Listings = () => {
    const [studios, setStudios] = useState([]);
    const [selectedStudio, setSelectedStudio] = useState(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [services, setServices] = useState("");
    const [message, setMessage] = useState("");

    const url = "https://topic-server-014r.onrender.com/api/studios";

    //after the page has loaded
    useEffect(()=>{
        const loadStudios = async()=>{
            const response = await axios.get(url);
            setStudios(response.data);
        };

        loadStudios();
    },[]);

    const addStudio = async(event)=>{
        event.preventDefault();

        const studioServices = services.split(",").map(service=>service.trim());

        if(name.trim().length < 3 || name.trim().length > 100){
            setMessage("Studio name must be between 3 and 100 characters.");
            return;
        }

        if(description.trim().length < 10 || description.trim().length > 200){
            setMessage("Description must be between 10 and 200 characters.");
            return;
        }

        if(studioServices.some(service=>service.length < 2)){
            setMessage("Enter at least one service with 2 or more characters.");
            return;
        }

        try {
            const response = await axios.post(url, {
                name: name.trim(),
                description: description.trim(),
                services: studioServices
            });

            setStudios([...studios, response.data]);
            setMessage("Studio added successfully!");
            setName("");
            setDescription("");
            setServices("");
        } catch(error) {
            setMessage(error.response?.data || "Unable to add studio.");
        }
    };

    return (
        <div id="listings">
            <h2>Our Studios</h2>
            <p>Explore the creative spaces and services offered by UNISOGHN.</p>
            <div className="studio-list">
                {studios.map((studio)=>(
                    <Studio
                        key={studio._id}
                        title={studio.name}
                        description={studio.description}
                        src={studio.main_image}
                        onClick={()=>setSelectedStudio(studio)}
                    />
                ))}
            </div>
            <div className="studio-form">
                <h2>Add a Studio</h2>
                <form onSubmit={addStudio}>
                    
                    <label htmlFor="studio-name">Studio Name</label>

                    <input
                        id="studio-name"
                        type="text"
                        value={name}
                        onChange={(event)=>setName(event.target.value)}
                        required
                    />

                    <label htmlFor="studio-description">Description</label>

                    <textarea
                        id="studio-description"
                        value={description}
                        onChange={(event)=>setDescription(event.target.value)}
                        required
                    />

                    <label htmlFor="studio-services">Services (separate with commas)</label>

                    <input
                        id="studio-services"
                        type="text"
                        value={services}
                        onChange={(event)=>setServices(event.target.value)}
                        required
                    />
                    <button type="submit">Add Studio</button>
                </form>
                <p role="status">{message}</p>
            </div>

            {selectedStudio && (
                <div className="studio-modal-overlay">
                    <div className="studio-modal" role="dialog" aria-modal="true" aria-label={selectedStudio.name}>

                        <button
                            className="studio-modal-close"
                            onClick={()=>setSelectedStudio(null)}
                            aria-label="Close studio details"
                        >
                            &times;
                        </button>

                        <img
                            src={`https://topic-server-014r.onrender.com/images/${selectedStudio.main_image}`}
                            alt={selectedStudio.name}
                        />

                        <div className="studio-modal-info">
                            <h2>{selectedStudio.name}</h2>
                            <p>{selectedStudio.description}</p>
                            <h3>Services</h3>
                            <ul>
                                {selectedStudio.services.map((service, index)=>(
                                    <li key={index}>{service}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
};

export default Listings;