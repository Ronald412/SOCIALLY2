import React, { useState } from "react";
import { FaTimes, FaPaperPlane } from "react-icons/fa";
import axios from "axios";
import { useUser } from "@clerk/clerk-react"; // Import useUser to get student identity

const SupportModal = ({ isOpen, onClose }) => {
  const { user } = useUser(); // Access the current logged-in student's data
  const [formData, setFormData] = useState({ subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Inside your handleSubmit in SupportModal.jsx
const payload = {
  subject: formData.subject,
  message: formData.message,
  user: user?.id, // This is the Clerk ID (e.g., "user_2...")
};

      await axios.post("http://localhost:5004/api/support", payload);
      
      setStatus("success");
      setTimeout(() => {
        onClose();
        setFormData({ subject: "", message: "" });
        setStatus(null);
      }, 2000);
    } catch (error) {
      console.error("Support submission error:", error);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative animate-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
          <h2 className="text-lg font-bold">Contact Support</h2>
          <button onClick={onClose} className="hover:rotate-90 transition-transform">
            <FaTimes />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {status === "success" ? (
            <div className="text-center py-8">
              <div className="text-green-500 text-5xl mb-4">✓</div>
              <p className="text-gray-900 dark:text-gray-100 font-medium">Message sent successfully!</p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="What do you need help with?"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                <textarea
                  required
                  rows="4"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Describe your issue in detail..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>
              <button
                disabled={loading}
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {loading ? "Sending..." : <><FaPaperPlane /> Send Message</>}
              </button>
              {status === "error" && (
                <p className="text-red-500 text-sm text-center">Failed to send. Please try again.</p>
              )}
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default SupportModal;