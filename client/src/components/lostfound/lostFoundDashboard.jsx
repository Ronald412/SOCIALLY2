import React, { useEffect, useState } from "react";
import axios from "axios";
import ReportItemForm from "./ReportItemForm";
import { FaPlus, FaMapMarkerAlt, FaSearch, FaTrashAlt, FaCommentDots } from "react-icons/fa"; // Added FaCommentDots
import { useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom"; // Added for navigation

const LostFoundDashboard = () => {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();
  const navigate = useNavigate(); // Hook for navigation

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/lost-found?t=${Date.now()}`);
      
      if (res.data && res.data.items) {
        setItems(res.data.items);
      } else {
        setItems([]);
      }
    } catch (error) {
      console.error("Error fetching items:", error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Logic to navigate to Chat
  const handleMessageOwner = (ownerClerkId, itemTitle) => {
    // Navigate to your existing chat route using the Clerk ID
    // We pass 'initialMessage' in the state so the Chat UI can use it
    navigate(`/chat/${ownerClerkId}`, { 
      state: { 
        initialMessage: `Hi! I'm messaging you about the "${itemTitle}" post on Lost & Found.` 
      } 
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    try {
      const token = await getToken();
      await axios.delete(`/api/lost-found/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchItems();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete. You can only delete your own reports.");
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filteredItems = filter === "All" 
    ? items 
    : items?.filter(i => i.status.toLowerCase() === filter.toLowerCase());

  return (
    <div className="p-4 md:p-8 bg-[#0b141a] min-h-screen text-white">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-blue-500 tracking-tight">Lost & Found</h1>
          <p className="text-gray-400 text-xs mt-1">Helping the campus stay connected</p>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-900/50 p-1.5 rounded-2xl border border-gray-800 backdrop-blur-sm">
          {["All", "Lost", "Found"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                filter === type 
                  ? "bg-blue-600 shadow-lg text-white" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all active:scale-95"
        >
          <FaPlus /> Report Item
        </button>
      </div>

      {/* Grid Section */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 opacity-50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-sm tracking-widest uppercase">Fetching Reports...</p>
        </div>
      ) : filteredItems?.length === 0 ? (
        <div className="text-center py-24 bg-gray-900/20 rounded-3xl border border-dashed border-gray-800">
          <div className="bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
             <FaSearch className="text-gray-500 text-xl" />
          </div>
          <h3 className="text-lg font-medium text-gray-300">Nothing here yet</h3>
          <p className="text-gray-500 text-sm mt-1">Try changing your filter or report a new item.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems?.map((item) => (
            <div key={item._id} className="bg-[#121c24] border border-gray-800 rounded-2xl overflow-hidden hover:border-blue-500/40 transition-all shadow-xl group">
              {/* Media Section */}
              <div className="relative h-48 bg-black">
                <img 
                  src={item.media?.[0]?.url || "https://via.placeholder.com/400x300?text=No+Photo"} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                  alt={item.title}
                />
                <span className={`absolute top-3 left-3 px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                  item.status.toLowerCase() === "lost" ? "bg-red-600" : "bg-green-600"
                }`}>
                  {item.status}
                </span>
              </div>

              {/* Info Section */}
              <div className="p-5">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-lg font-bold truncate flex-1">{item.title}</h3>
                  <button 
                    onClick={() => handleDelete(item._id)}
                    className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <FaTrashAlt size={14} />
                  </button>
                </div>
                <p className="text-xs text-blue-400 flex items-center gap-1 mb-3">
                  <FaMapMarkerAlt className="text-[10px]" /> {item.location}
                </p>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed h-8 mb-4">
                  {item.description}
                </p>

                {/* MESSAGE FINDER BUTTON */}
                <button 
                  onClick={() => handleMessageOwner(item.user?.clerkId, item.title)}
                  className="w-full py-2.5 mb-4 bg-gray-800 hover:bg-indigo-600 border border-gray-700 hover:border-indigo-500 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 group/btn"
                >
                  <FaCommentDots className="group-hover/btn:animate-bounce" /> Message Finder
                </button>
                
                {/* User Info */}
                <div className="mt-2 flex items-center gap-3 pt-4 border-t border-gray-800/50">
                  {item.user?.profileImage ? (
                    <img src={item.user.profileImage} className="w-6 h-6 rounded-full ring-1 ring-gray-700" alt="" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-700" />
                  )}
                  <span className="text-[10px] text-gray-400 font-medium italic">
                    Reported by {item.user?.fullName || "Student"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Overlay */}
      {showForm && (
        <ReportItemForm 
          onClose={() => setShowForm(false)} 
          onRefresh={fetchItems} 
        />
      )}
    </div>
  );
};

export default LostFoundDashboard;