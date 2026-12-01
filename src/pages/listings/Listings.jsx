import "./Listings.css";
import {useState, useEffect} from "react";
import axios from "axios";

import Studio from "../../components/studio/Studio";

const Listings = () => {
    const [studios, setStudios] = useState([]);
    const [selectedStudio, setSelectedStudio] = useState(null);
    const [editingStudio, setEditingStudio] = useState(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [services, setServices] = useState("");
    const [image, setImage] = useState(null);
    const [message, setMessage] = useState("");

    const url = "https://topic-server-014r.onrender.com/api/studios";

    //after the page has loaded
    useEffect(()=>{
        const loadStudios = async()=>{
            try {
                const response = await axios.get(url);
                setStudios(response.data);
            } catch(error) {
                setMessage("Unable to load studios.");
            }
        };

        loadStudios();
    },[]);

    const resetForm = ()=>{
        setName("");
        setDescription("");
        setServices("");
        setImage(null);
        setEditingStudio(null);
    };

    const validateForm = ()=>{
        const studioServices = services.split(/\r?\n/).map(service=>service.trim()).filter(service=>service !== "");

        if(name.trim().length < 3 || name.trim().length > 100){
            setMessage("Studio name must be between 3 and 100 characters.");
            return false;
        }

        if(description.trim().length < 10 || description.trim().length > 200){
            setMessage("Description must be between 10 and 200 characters.");
            return false;
        }

        if(studioServices.length < 1 || studioServices.some(service=>service.length < 2)){
            setMessage("Enter at least one service with 2 or more characters.");
            return false;
        }

        return true;
    };

    const saveStudio = async(event)=>{
        event.preventDefault();

        if(!validateForm()){
            return;
        }

        const formData = new FormData();
        formData.append("name", name.trim());
        formData.append("description", description.trim());
        formData.append("services", services);

        if(image){
            formData.append("img", image);
        }

        try {
            if(editingStudio){
                const response = await axios.put(`${url}/${editingStudio._id}`, formData);

                setStudios(studios.map(studio=>studio._id === editingStudio._id ? response.data : studio));
                setSelectedStudio(null);
                setMessage("Studio updated successfully!");
            } else {
                const response = await axios.post(url, formData);

                setStudios([...studios, response.data]);
                setMessage("Studio added successfully!");
            }

            resetForm();
        } catch(error) {
            setMessage(error.response?.data || "Unable to save studio.");
        }
    };

    const editStudio = (studio)=>{
        setEditingStudio(studio);
        setName(studio.name);
        setDescription(studio.description);
        setServices(studio.services.join("\n"));
        setImage(null);
        setMessage("");

        document.querySelector(".studio-form")?.scrollIntoView({behavior: "smooth"});
    };

    const deleteStudio = async(studio)=>{
        if(!window.confirm(`Are you sure you want to delete ${studio.name}?`)){
            return;
        }

        try {
            await axios.delete(`${url}/${studio._id}`);

            setStudios(studios.filter(item=>item._id !== studio._id));
            setSelectedStudio(null);
            setMessage("Studio deleted successfully!");

            if(editingStudio?._id === studio._id){
                resetForm();
            }
        } catch(error) {
            setMessage(error.response?.data || "Unable to delete studio.");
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
                        onEdit={()=>editStudio(studio)}
                        onDelete={()=>deleteStudio(studio)}
                    />
                ))}
            </div>

            <div className="studio-form">
                <h2>{editingStudio ? "Edit Studio" : "Add a Studio"}</h2>

                <form onSubmit={saveStudio}>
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

                    <label htmlFor="studio-services">Services (one per line)</label>

                    <textarea
                        id="studio-services"
                        value={services}
                        onChange={(event)=>setServices(event.target.value)}
                        required
                    />

                    <label htmlFor="studio-image">Studio Image</label>

                    <input
                        id="studio-image"
                        type="file"
                        accept="image/*"
                        onChange={(event)=>setImage(event.target.files[0] || null)}
                    />

                    <button type="submit">
                        {editingStudio ? "Save Changes" : "Add Studio"}
                    </button>

                    {editingStudio && (
                        <button type="button" onClick={resetForm}>
                            Cancel Edit
                        </button>
                    )}
                </form>
                <p role="status">{message}</p>
            </div>
            
            {selectedStudio && (
                <div className="studio-modal-overlay">
                    <div className="studio-modal" role="dialog" aria-modal="true" aria-label={selectedStudio.name}>

                        <button
                            className="studio-modal-close"
                            onClick={()=>setSelectedStudio(null)}
                            aria-label="Close studio details">
                            &times;
                        </button>

                        {selectedStudio.main_image && (
                            <img
                                src={`https://topic-server-014r.onrender.com/images/${selectedStudio.main_image}`}
                                alt={selectedStudio.name}
                            />
                        )}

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