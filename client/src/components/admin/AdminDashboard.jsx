import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { HiTrash, HiShieldCheck, HiSearch, HiUsers, HiX, HiInformationCircle, HiDownload } from "react-icons/hi";
import AdminSupport from "./AdminSupport";

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null); 
  const [userPosts, setUserPosts] = useState([]); 
  const [postsLoading, setPostsLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false); // New state for PDF generation
  const { getToken } = useAuth();

  const fetchStudents = async () => {
    try {
      const token = await getToken();
      const res = await axios.get("/api/admin/students", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data.students);
    } catch (err) {
      console.error("Failed to fetch students", err);
    } finally {
      setLoading(false);
    }
  };

  // --- NEW: PDF DOWNLOAD LOGIC ---
  const downloadReport = async (student) => {
    setReportLoading(true);
    try {
      const token = await getToken();
      const response = await axios.get(`/api/admin/report/${student._id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob', // Critical for handling binary file data
      });

      // Create a temporary link to trigger the download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Socially_Report_${student.fullName.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Report generation failed", err);
      alert("System Error: Could not generate the activity report.");
    } finally {
      setReportLoading(false);
    }
  };

  const handleViewPosts = async (student) => {
    setSelectedStudent(student);
    setPostsLoading(true);
    try {
      const token = await getToken();
      const res = await axios.get(`/api/admin/student-posts/${student._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserPosts(res.data.posts);
    } catch (err) {
      console.error("Error fetching student posts", err);
    } finally {
      setPostsLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm("Remove this content from the platform?")) return;
    try {
      const token = await getToken();
      await axios.delete(`/api/admin/delete-post/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserPosts(userPosts.filter((p) => p._id !== postId));
    } catch (err) {
      alert("Failed to delete post");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("CRITICAL: Delete student and all data permanently?")) return;
    try {
      const token = await getToken();
      await axios.delete(`/api/admin/student/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(students.filter((s) => s._id !== id));
      if (selectedStudent?._id === id) setSelectedStudent(null);
    } catch (err) {
      alert("User deletion failed");
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const filteredStudents = students.filter(s => 
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0f172a] text-slate-400">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mb-4"></div>
      <p className="text-lg font-medium tracking-tight">Accessing Secure Records...</p>
    </div>
  );

  return (
    <div className="p-4 md:p-10 bg-[#0f172a] min-h-screen text-slate-200 overflow-x-hidden">
      
      {/* HEADER & SEARCH */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
        <div className="flex items-center gap-4">
          <HiShieldCheck className="text-amber-500 text-5xl" />
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter italic">Command Console</h1>
            <p className="text-slate-500 font-medium">Administrator Access | Security Level 1</p>
          </div>
        </div>

        <div className="relative w-full lg:w-96">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xl" />
          <input 
            type="text" 
            placeholder="Search by identity or email..."
            className="w-full bg-[#1e293b] border border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 focus:outline-none transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-8 rounded-3xl border border-slate-800 shadow-2xl flex items-center justify-between group">
          <div>
            <p className="text-slate-500 text-xs font-black uppercase tracking-[0.2em] mb-2">Platform Population</p>
            <p className="text-4xl font-black text-white group-hover:text-amber-500 transition-colors">{students.length}</p>
          </div>
          <HiUsers className="text-slate-700 text-6xl group-hover:scale-110 transition-transform" />
        </div>
      </div>

      
      <div className="mt-12 mb-8">
        <AdminSupport />
      </div>

      {/* MAIN TABLE */}
      <div className="bg-[#1e293b] rounded-[2.5rem] border border-slate-800 shadow-2xl overflow-hidden relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#111827] text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-slate-800"
              >
                <th className="p-8">Student Identity</th>
                <th className="p-8">Contact Node</th>
                <th className="p-8">Registered</th>
                <th className="p-8 text-center">Protocol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredStudents.map((student) => (
                <tr key={student._id} className="hover:bg-slate-800/40 transition-all group">
                  <td className="p-8">
                    <button 
                      onClick={() => handleViewPosts(student)}
                      className="flex items-center gap-5 text-left group"
                    >
                      <img src={student.profileImage} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-700 group-hover:ring-amber-500 transition-all shadow-lg" alt="" />
                      <div>
                        <p className="font-black text-white text-lg group-hover:text-amber-400 transition-colors">{student.fullName}</p>
                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-bold">CLICK TO MODERATE</span>
                      </div>
                    </button>
                  </td>
                  <td className="p-8 text-slate-400 font-mono text-sm">{student.email}</td>
                  <td className="p-8 text-slate-500 text-sm">
                    {new Date(student.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="p-8 text-center">
                    <button 
                      onClick={() => handleDeleteUser(student._id)}
                      className="p-4 bg-red-500/5 text-red-500 hover:bg-red-600 hover:text-white rounded-2xl transition-all shadow-inner"
                      title="Terminate Account"
                    >
                      <HiTrash className="w-6 h-6" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* --- CONTENT MODERATION SIDE DRAWER --- */}
      {selectedStudent && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md" onClick={() => setSelectedStudent(null)} />
          
          <div className="relative w-full max-w-xl bg-[#0f172a] h-full shadow-[-20px_0_50px_rgba(0,0,0,0.5)] border-l border-slate-800 flex flex-col animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-[#1e293b]/50">
              <div className="flex items-center gap-4">
                <img src={selectedStudent.profileImage} className="w-12 h-12 rounded-xl object-cover" alt="" />
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">{selectedStudent.fullName}</h2>
                  
                  {/* MODIFIED: Download Button placed right under the name */}
                  <button 
                    disabled={reportLoading}
                    onClick={() => downloadReport(selectedStudent)}
                    className="mt-1 flex items-center gap-2 text-amber-500 hover:text-amber-400 font-bold text-[10px] uppercase tracking-widest transition-all disabled:opacity-50"
                  >
                    <HiDownload size={14} className={reportLoading ? "animate-bounce" : ""} />
                    {reportLoading ? "Generating PDF..." : "Download Full Activity Report"}
                  </button>
                </div>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition-colors">
                <HiX size={28} />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {postsLoading ? (
                <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mb-4"></div>
                  <p>Retrieving Content...</p>
                </div>
              ) : userPosts.length === 0 ? (
                <div className="bg-[#1e293b] p-10 rounded-3xl border border-dashed border-slate-700 text-center">
                  <HiInformationCircle className="mx-auto text-slate-600 mb-4" size={40} />
                  <p className="text-slate-400 font-medium italic">User has not generated any records.</p>
                </div>
              ) : (
                userPosts.map((post) => (
                  <div key={post._id} className="bg-[#1e293b] rounded-3xl border border-slate-800 overflow-hidden flex flex-col group shadow-lg transition-all hover:border-slate-600">
                    
                    {(post.img || post.image) && (
                      <div className="relative h-56 w-full bg-slate-900">
                        <img 
                          src={post.img || post.image} 
                          className="w-full h-full object-contain" 
                          alt="Post preview" 
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-bold text-amber-500 uppercase tracking-widest border border-amber-500/30">
                            {post.title ? "Lost & Found" : "Social Broadcast"}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="p-6 flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <h4 className="text-white font-bold mb-2 text-lg">
                          {post.title || "Social Post"}
                        </h4>
                        
                        <p className="text-slate-400 text-sm leading-relaxed mb-4">
                          {post.desc || post.description || "No text description provided."}
                        </p>

                        <div className="flex items-center gap-4">
                          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest bg-slate-900 px-2 py-1 rounded">
                            ID: {post._id.slice(-8)}
                          </p>
                          {post.createdAt && (
                            <p className="text-[10px] text-slate-500 font-medium">
                              POSTED: {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleDeletePost(post._id)}
                        className="p-4 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all flex-shrink-0 shadow-sm group-hover:scale-110"
                        title="Delete Content"
                      >
                        <HiTrash size={24} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;