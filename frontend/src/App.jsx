
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import UserProvider from "./context/usercontext.jsx";

import Signup from "./pages/Signup.jsx";
import Signin from "./pages/login.jsx";
import Home from "./pages/homepage.jsx";
import CreatePost from "./pages/createpost.jsx";
import Profile from "./pages/profile.jsx";
import CreateStory from "./pages/createstory.jsx";

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>

          <Route path="/" element={<Signup />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Signin />} />

          <Route path="/home" element={<Home />} />
          <Route path="/create-post" element={<CreatePost />} />
          <Route path="/create-story" element={<CreateStory />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
