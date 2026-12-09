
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
  const info =JSON.parse(localStorage.getItem("userdata"))
  if(info){
    const parts = info.split(".")
    if(parts.length ===3){
      const payload =parts[1]
      const enc =payload.replace(/_/g,'+').replace(/_/g,'/')
      const str=atob(enc)
      const decode = JSON.parse(str)
      setutype(decode.usertype)
      setuid(decode.id)
      setEmail(decode.email)
    }
  }
}, [])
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
