import React from "react";
import { Routes, Route } from "react-router-dom";
import AppAuthLayout from "./AppAuthLayout";
import AppMainLayout from "./AppMainLayout";
import ProtectedRoute from "./ProtectedRoute";

import Signup from "../components/register/Signup";
import Login from "../components/register/Login";
import CreatePosts from "../components/creator/CreatePosts";
import ProfilePage from "../components/creator/ProfilePage";
import AllUsers from "../components/creator/AllUsers";
import MyLibrary from "../components/library/MyLibrary";
import SearchBar from "../components/discover/search";
import ChatContainer from "../components/message/ChatContainer";
import UpdatePost from "../components/creator/UpdatePost";
import Home from "../components/home/Home";
import LostFoundDashboard from "../components/lostfound/LostFoundDashboard";
import Help from "../components/help/Help";
import AdminDashboard from "../components/admin/AdminDashboard";
import Documentation from "../components/help/Documentation"; //


export default function AppRoutes() {
  return (
    <Routes>
      {/* AUTH ROUTES */}
      <Route element={<AppAuthLayout />}>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* MAIN APP ROUTES */}
      <Route element={<AppMainLayout />}>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/all-users" element={<AllUsers />} />
        <Route path="/library" element={<MyLibrary />} />
        <Route path="/search" element={<SearchBar />} />
        <Route path="/update/:postId" element={<UpdatePost />} />
        <Route path="/lost-and-found" element={<LostFoundDashboard />} />
        <Route path="/help" element={<Help />} />
        <Route path="/docs" element={<Documentation />} />

        {/* Creator protected routes */}
        <Route
          path="/create-post"
          element={
            <ProtectedRoute>
              <CreatePosts />
            </ProtectedRoute>
          }
        />
        
        {/* Main Inbox Route */}
        <Route
          path="/chats"
          element={
            <ProtectedRoute>
              <ChatContainer />
            </ProtectedRoute>
          }
        />

        {/* Dynamic Individual Chat Route */}
        <Route
          path="/chat/:id" 
          element={
            <ProtectedRoute>
              <ChatContainer />
            </ProtectedRoute>
          }
        />

        {/* 2. NEW: Admin Management Route */}
        <Route
          path="/admin-panel"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}