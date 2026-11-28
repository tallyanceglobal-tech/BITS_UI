import React,{useState,useEffect} from "react";
import axios from "axios";
import API_NATURAL from "../config/api"


const Prac =()=>{
const [email,setEmail] = useState("");
const [emails,setEmails] = useState([]);

const handleSubmit = async (e)=>{
    e.preventDefault();
    try{
        await axios.post(`${API_NATURAL.MAIN_API}/api/V2.0/save`, { email });
        setEmail("");
        fetchEmails();
    }
    catch(err) { 
        console.error("Error saving email",err);
    }
    };

    const fetchEmails =async () =>{
        try{
            const response = await axios.get(`${API_NATURAL.MAIN_API}/api/V2.0/all`);
            setEmails(response.data);
        }catch (err){
            console.error("Error fetching emails", err);
        }
        };

        useEffect(()=>{
            fetchEmails();
        }, []);
    
    return (
        <div>
        <br></br><center>
            <form onSubmit={handleSubmit}>
                <input type="email" placeholder="entry your email" value={email} onChange={(e)=> setEmail(e.target.value) } 
                required/>
                <button type="submit">submit</button>
            </form>
            </center>
            <div>
                <h3>Stored Emails are :-</h3>
                <ul>
                    {emails.map((e) => (

                        <li key={e.id}>{e.email}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
export default Prac;