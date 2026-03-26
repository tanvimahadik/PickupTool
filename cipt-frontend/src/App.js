import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Skills from "./pages/skills";
import SoftSkills from "./pages/softskills";
import EyeContact from "./pages/eye_contact";
import Emotion from "./pages/emotion";
import BodyPosture from "./pages/body_posture";
import Guidelines from "./pages/Guidelines";
import Sound from "./pages/sound";
import TimeSlot from "./pages/timeslot";
import Video from "./pages/video";
import SelectDomain from "./pages/domains";
import Navbar from "./components/Navbar";
import SoftskillAnalyzer from "./pages/SoftSkillAnalyzer";
import FinalReport from "./pages/FinalReport";
import UserProfilePage from "./pages/UserProfilePage";
import SubscriptionPlans from "./pages/SubscriptionPlans";

function AppWrapper() {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on app load
  useEffect(() => {
    const verifyUser = async () => {
      const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
      const username = localStorage.getItem('username');
      
      if (loggedIn && username) {
        try {
          // Verify user exists in MongoDB via backend
          const response = await fetch('http://localhost:5000/check-session', {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json'
            }
          });
          
          const data = await response.json();
          
          if (data.loggedIn && data.username === username) {
            console.log(`✅ User verified from MongoDB: ${username}`);
            setIsLoggedIn(true);
          } else {
            console.log(`❌ User verification failed, clearing localStorage`);
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('username');
            localStorage.removeItem('email');
            setIsLoggedIn(false);
          }
        } catch (error) {
          console.error('❌ Error verifying user:', error);
          // If backend is unreachable, trust localStorage for now
          console.log(`⚠️ Backend unreachable, trusting localStorage: ${username}`);
          setIsLoggedIn(true);
        }
      }
      setLoading(false);
    };
    
    verifyUser();
  }, []);

  // Hide navbar on HOME page, LOGIN page, and SUBSCRIPTION page
  const hideNavbar = location.pathname === "/" || 
                     location.pathname === "/login" || 
                     location.pathname === "/subscription";

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;
  }

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/subscription" element={<SubscriptionPlans />} />
        <Route path="/skills" element={isLoggedIn ? <Skills /> : <Navigate to="/login" replace />} />
        <Route path="/softskills" element={isLoggedIn ? <SoftSkills /> : <Navigate to="/login" replace />} />
        <Route path="/eye-contact" element={isLoggedIn ? <EyeContact /> : <Navigate to="/login" replace />} />
        <Route path="/emotion" element={isLoggedIn ? <Emotion /> : <Navigate to="/login" replace />} />
        <Route path="/body-posture" element={isLoggedIn ? <BodyPosture /> : <Navigate to="/login" replace />} />
        <Route path="/guidelines" element={isLoggedIn ? <Guidelines /> : <Navigate to="/login" replace />} />
        <Route path="/sound" element={isLoggedIn ? <Sound /> : <Navigate to="/login" replace />} />
        <Route path="/timeslot" element={isLoggedIn ? <TimeSlot /> : <Navigate to="/login" replace />} />
        <Route path="/select-domain" element={isLoggedIn ? <SelectDomain /> : <Navigate to="/login" replace />} />
        <Route path="/video" element={isLoggedIn ? <Video /> : <Navigate to="/login" replace />} />
        <Route path="/final-report" element={isLoggedIn ? <FinalReport /> : <Navigate to="/login" replace />} />
        <Route path="/profile" element={isLoggedIn ? <UserProfilePage /> : <Navigate to="/login" replace />} />
        <Route path="/analyze/:type" element={isLoggedIn ? <SoftskillAnalyzer /> : <Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppWrapper />
    </BrowserRouter>
  );
}

export default App;