import React, { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";

// Ensure this matches your backend port
const socket = io("http://localhost:5004"); 

const StudyHeatmap = () => {
  const [location, setLocation] = useState(""); // Renamed from status for clarity
  const [activity, setActivity] = useState(""); // NEW: State for the action
  const [activeUsers, setActiveUsers] = useState([]);

  useEffect(() => {
    socket.on("study_status_updated", (data) => {
      // Filter out updates from admins
      if (data.role === "admin") return;

      setActiveUsers((prev) => {
        const filtered = prev.filter(u => u.userId !== data.userId);
        return [data, ...filtered].slice(0, 5);
      });
    });
    return () => socket.off("study_status_updated");
  }, []);

  const sendStatus = async () => {
    if (!location.trim() || !activity.trim()) return;
    try {
      await axios.post("http://localhost:5004/api/users/study-status", 
        { 
          status: location, // Location field
          activity: activity  // Action field
        }, 
        { withCredentials: true }
      );
      setLocation("");
      setActivity("");
    } catch (err) {
      console.error("Failed to send status:", err);
    }
  };

  return (
    <div className="bg-[#1f2937] border border-gray-700 rounded-xl p-4 shadow-sm">
      <h3 className="font-bold text-gray-100 text-sm flex items-center gap-2 mb-4">
        📍 Campus Heatmap
      </h3>

      <div className="flex flex-col gap-2 mb-4">
        <input 
          className="bg-gray-800 border border-gray-600 p-2 rounded-lg text-xs text-white outline-none focus:border-blue-500 placeholder-gray-500" 
          placeholder="What are you doing? (e.g. Coding)" 
          value={activity} 
          onChange={(e) => setActivity(e.target.value)} 
        />
        <div className="flex gap-2">
          <input 
            className="flex-grow bg-gray-800 border border-gray-600 p-2 rounded-lg text-xs text-white outline-none focus:border-blue-500 placeholder-gray-500" 
            placeholder="Where? (e.g. Library)" 
            value={location} 
            onChange={(e) => setLocation(e.target.value)} 
          />
          <button 
            onClick={sendStatus} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-xs font-bold transition-colors"
          >
            Set
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {activeUsers.length === 0 ? (
          <p className="text-[10px] text-gray-500 text-center py-2 italic">
            No students active yet...
          </p>
        ) : (
          activeUsers.map((u, i) => (
            <div key={i} className="flex flex-col p-2 bg-gray-900/40 border border-gray-800 rounded-lg">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-blue-400 text-[11px]">{u.username}</span>
                <span className="text-[9px] text-gray-500 uppercase font-bold">Live</span>
              </div>
              <p className="text-gray-300 text-[11px] leading-tight">
                <span className="text-white">🚀 {u.activity}</span>
                <span className="mx-1 text-gray-500">at</span>
                <span className="text-blue-300">📍 {u.status}</span>
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudyHeatmap;