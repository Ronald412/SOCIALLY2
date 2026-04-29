import React, { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { FaCloudUploadAlt, FaTimes } from "react-icons/fa";

const ReportItemForm = ({ onClose, onRefresh }) => {
  const { getToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Other",
    status: "Lost",
    location: "",
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = await getToken();
      const data = new FormData();
      
      Object.keys(formData).forEach((key) => data.append(key, formData[key]));
      images.forEach((img) => data.append("images", img));

      // Change line 39 (approx) to this:
       await axios.post("http://localhost:5004/api/lost-found/report", data, {
         headers: { 
           Authorization: `Bearer ${token}`,
           "Content-Type": "multipart/form-data" 
  },
});

      toast.success("Item reported!");
      onRefresh(); 
      onClose(); 
    } catch (err) {
      toast.error("Failed to report item.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0f2027] border border-gray-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">Report Item</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex gap-4 p-1 bg-gray-900 rounded-lg">
            {["Lost", "Found"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFormData({ ...formData, status: s })}
                className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${
                  formData.status === s ? "bg-blue-600 text-white" : "text-gray-400"
                }`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>

          <input
            name="title"
            placeholder="Item Name (e.g. iPhone 13)"
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none"
            onChange={handleInputChange}
          />

          <select 
            name="category" 
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none"
            onChange={handleInputChange}
          >
            <option value="Electronics">Electronics</option>
            <option value="Keys">Keys</option>
            <option value="Documents">Documents</option>
            <option value="Clothing">Clothing</option>
            <option value="Other">Other</option>
          </select>

          <input
            name="location"
            placeholder="Where was it last seen?"
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none"
            onChange={handleInputChange}
          />

          <textarea
            name="description"
            placeholder="Detailed description..."
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none"
            onChange={handleInputChange}
          />

          <div className="border-2 border-dashed border-gray-700 rounded-xl p-4 text-center relative">
            <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} />
            <FaCloudUploadAlt className="mx-auto text-2xl text-gray-500" />
            <p className="text-xs text-gray-400 mt-1">{images.length > 0 ? `${images.length} files selected` : "Upload photos"}</p>
          </div>

          <button
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
          >
            {loading ? "Posting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportItemForm;