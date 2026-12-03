
import { useEffect, useState } from 'react';
import './App.css';
import {Navbar} from "./components/navbar"
import { Footer } from './components/footer';
import { Hero } from './components/hero';
import Rout from './components/router';
import { UserContext } from './components/context';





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
      console.log("EmailAddress is" ,Email+"and id is"+uid)
    }
  }
})
  return (
    <div className="App">
     <Navbar></Navbar>
    <UserContext value={{utype,setutype,uid,setuid,Email,setEmail}}>
        <Rout />
    </UserContext>
    <Footer />
    
    </div>
  );
}

export default App;
