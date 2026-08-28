import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import BookMarks from "./pages/BookMarks.jsx";
import EditProject from "./pages/EditProject.jsx";
import Login from "./pages/login.jsx";
import Signup from "./pages/signup.jsx";
import MyProjects from "./pages/MyProjects.jsx";
import Profile from "./pages/Profile.jsx";
import EditProfile from "./pages/EditProfile.jsx";
import ProjectDetails from "./pages/projectdetails.jsx";
import CreateProject from "./pages/CreateProject.jsx";
import NotFound from "./pages/Notfound.jsx";
import "./index.css"
import { AuthProvider } from "./context/AuthContext.jsx";

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      {!["/signup","/login"].includes(location.pathname) && <Navbar/>}
      
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/bookmarks" element={<BookMarks />} />
        <Route path="/edit-project/:id" element={<EditProject />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/my-projects" element={<MyProjects />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/project-details/:id" element={<ProjectDetails />} />
        <Route path="/create-project" element={<CreateProject />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider><BrowserRouter><AppRoutes /></BrowserRouter></AuthProvider>
  );
}




export default App;
