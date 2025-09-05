import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom"; 
import { AuthLayout } from "./components/AuthLayout";
import { useDispatch } from "react-redux";
import { getCurrentUser } from "./store/Slices/authSlice";
import LoginPopup from "./components/LoginPopup.jsx";
import SignupPopup from "./components/SignupPopup.jsx";
import ChatPage from "./pages/chat.jsx";
import UserProfile from "./components/UserProfile.jsx";

function App() {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getCurrentUser());
    }, [dispatch])

    return (
        <>
            <Routes>
                <Route path="/" element={
                  <AuthLayout authentication>
                    <ChatPage/>
                  </AuthLayout>
                } />

                <Route path="/profile" element={
                  <AuthLayout authentication>
                    <UserProfile/>
                  </AuthLayout>
                } />

                <Route
                    path="/login"
                    element={<LoginPopup />}
                />
                <Route
                    path="/signup"
                    element={<SignupPopup />}
                />
                
            </Routes>
        </>
    );
}

export default App;
