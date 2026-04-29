import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { FaInbox, FaTrash, FaClock, FaUserAlt } from "react-icons/fa";

const AdminSupport = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const token = await getToken();
        
        // Ensure your backend controller uses .populate('user')
        const res = await axios.get("http://localhost:5004/api/support", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        setTickets(res.data);
      } catch (err) {
        console.error("Failed to fetch tickets:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTickets();
  }, [getToken]);

  if (loading) return (
    <div className="flex items-center gap-3 p-6 text-blue-500 font-mono italic animate-pulse">
      <div className="h-2 w-2 bg-blue-500 rounded-full animate-ping"></div>
      Establishing Secure Uplink...
    </div>
  );

  return (
    <div className="mt-10 bg-[#0f172a] rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
      {/* Header section with active signal count */}
      <div className="bg-[#1e293b] p-4 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FaInbox className="text-blue-500" />
          <h2 className="text-white font-black tracking-widest uppercase text-xs">Support Uplinks</h2>
        </div>
        <span className="bg-blue-500/10 text-blue-500 text-[10px] px-2 py-1 rounded font-bold border border-blue-500/20">
          {tickets.length} ACTIVE SIGNALS
        </span>
      </div>

      <div className="p-4">
        {tickets.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-gray-800 rounded-lg">
            <p className="text-gray-600 text-sm font-medium italic">No active support requests found in database.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div key={ticket._id} className="group bg-[#1e293b]/30 p-5 rounded-lg border border-gray-800 hover:border-blue-500/40 hover:bg-[#1e293b]/50 transition-all duration-300">
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-4">
                    {/* ✅ SENDER IDENTITY SECTION */}
                    <div className="relative">
                      {ticket.user?.profileImage ? (
                        <img 
                          src={ticket.user.profileImage} 
                          alt="Sender" 
                          className="w-12 h-12 rounded-xl object-cover border border-slate-700 group-hover:border-blue-500/50 transition-colors"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700">
                          <FaUserAlt className="text-slate-600" />
                        </div>
                      )}
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-[#0f172a] rounded-full"></div>
                    </div>

                    <div>
                      <h3 className="text-blue-400 font-bold text-lg leading-tight group-hover:text-blue-300">
                        {ticket.subject}
                      </h3>
                      {/* ✅ SENDER DETAILS */}
                      <p className="text-slate-300 text-xs font-semibold mt-1">
                        SENT BY: <span className="text-white">{ticket.user?.fullName || "UNKNOWN_NODE"}</span>
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-gray-500 mt-1 uppercase font-bold tracking-wider">
                        <FaClock className="text-gray-600" />
                        {new Date(ticket.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <button 
                    className="p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    title="Archive Ticket"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>

                <div className="mt-4 p-4 bg-black/40 rounded-xl border border-gray-800/50 relative overflow-hidden">
                  {/* Subtle decorative background element */}
                  <div className="absolute top-0 right-0 p-1 opacity-5">
                    <FaInbox size={40} />
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-medium relative z-10">
                    {ticket.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSupport;