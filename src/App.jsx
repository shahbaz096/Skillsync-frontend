import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom"; // Import useLocation
import Navbar from "./Components/Navbar";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);
  const location = useLocation(); // Get the current location

  // Define the paths where navbar should not be shown
  const hideNavbarRoutes = ["/login", "/signup", "/verify-otp"];

  // Conditionally render Navbar based on the current path
  const showNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <>
      {showNavbar && <Navbar />} {/* Render Navbar only if the path is not in hideNavbarRoutes */}
      <Outlet /> {/* Render the matched route */}
    </>
  );
}

export default App;






// import { useState } from 'react'
// import './App.css'
// import { Outlet } from 'react-router-dom'
// import Navbar from './Components/Navbar'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//     <Navbar/>
//     <Outlet/>
//     </>
//   )
// }

// export default App