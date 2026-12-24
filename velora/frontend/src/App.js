
import { useEffect, useState } from 'react';
import './App.css';
import {Navbar} from "./components/navbar"
import { Footer } from './components/footer';
import Rout from './components/router';
import { UserContext } from './components/context';
import { DashboardHeader } from './components/dashboardheader';





function App() {
  const [uid,setuid]=useState("")
  const [utype,setutype]=useState("")
  const [Email,setEmail]=useState("")





  useEffect(()=>{
    const storedUserData = localStorage.getItem("userdata");
    if (!storedUserData) return;

    try {
      // Older sessions store the token as JSON; accept raw JWTs too.
      let token = storedUserData;
      try {
        const parsed = JSON.parse(storedUserData);
        if (typeof parsed === "string") token = parsed;
      } catch {
        // A raw JWT is not JSON, so use it as-is.
      }

      const parts = token.split(".");
      if (parts.length !== 3) throw new Error("Invalid session token");

      const base64Payload = parts[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/")
        .padEnd(Math.ceil(parts[1].length / 4) * 4, "=");
      const payload = JSON.parse(atob(base64Payload));

      setutype(payload.usertype || "");
      setuid(payload.id || "");
      setEmail(payload.email || "");
    } catch (error) {
      console.error("Could not restore the saved session:", error);
      localStorage.removeItem("userdata");
      setutype("");
      setuid("");
      setEmail("");
    }
  }, []);
  return (
    <div className="App">
    {
      utype==="Admin"?<DashboardHeader></DashboardHeader>:<Navbar></Navbar>
    }
    <UserContext value={{utype,setutype,uid,setuid,Email,setEmail}}>
        <Rout />
    </UserContext>
    <Footer />
    
    </div>
  );
}

export default App;
