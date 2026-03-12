import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Register from "./components/Register";
import Login from "./components/Login";
import Feed from "./components/Feed";
import Profile from "./components/Profile";
import OtherProfile from "./components/OtherProfile";
import SearchUsers from "./components/SearchUsers";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const handleAuthSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={token ? <Navigate to="/feed" /> : <Navigate to="/login" />}
        />

        <Route
          path="/register"
          element={<Register onSuccess={handleAuthSuccess} />}
        />

        <Route
          path="/login"
          element={<Login onLoginSuccess={handleAuthSuccess} />}
        />

        <Route
          path="/feed"
          element={token ? <Feed /> : <Navigate to="/login" />}
        />

        <Route
          path="/profile"
          element={token ? <Profile /> : <Navigate to="/login" />}
        />

        <Route 
          path="/profile/:userId" 
          element={<OtherProfile />} 
        />

         <Route 
          path="/user/:userId" 
          element={<OtherProfile />} 
         />

        <Route 
          path="/search" 
          element={<SearchUsers />} 
        />

      </Routes>
    </Router>
  );
}

export default App;
