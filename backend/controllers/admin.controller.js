// backend/controllers/admin.controller.js
import User from "../models/user.model.js";
import LostAndFound from "../models/lostAndFound.model.js";
import Post from "../models/post.model.js"; 
import puppeteer from 'puppeteer-core';

// Get all students for the management dashboard
export const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: { $ne: "admin" } })
      .select("-uploadedPosts -savedPosts") 
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, students });
  } catch (error) {
    res.status(500).json({ message: "Error fetching students", error: error.message });
  }
};

// Delete a student and all their data (The "Super Delete")
export const deleteStudentAccount = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) return res.status(404).json({ message: "Student not found" });

    // Clean up all content associated with this user ID
    await LostAndFound.deleteMany({ user: id });
    await Post.deleteMany({ user: id });

    res.status(200).json({ success: true, message: "Student and all records removed" });
  } catch (error) {
    res.status(500).json({ message: "Operation failed", error: error.message });
  }
};

// ✅ UPDATED: Fetches BOTH Lost&Found and Social Posts
export const getStudentContent = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Fetch from both collections in parallel for better performance
    const [lostFoundItems, socialPosts] = await Promise.all([
      LostAndFound.find({ user: id }).sort({ createdAt: -1 }),
      Post.find({ user: id }).sort({ createdAt: -1 })
    ]);

    // Combine them into one array for the frontend
    const allContent = [...lostFoundItems, ...socialPosts];

    res.status(200).json({ success: true, posts: allContent });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user content" });
  }
};

// ✅ UPDATED: Deletes from either collection based on the ID
export const deletePostAsAdmin = async (req, res) => {
  try {
    const { postId } = req.params;

    // Check both collections. findByIdAndDelete returns null if not found in that collection.
    const deletedLF = await LostAndFound.findByIdAndDelete(postId);
    const deletedSocial = await Post.findByIdAndDelete(postId);

    if (!deletedLF && !deletedSocial) {
      return res.status(404).json({ message: "Post not found in any collection" });
    }

    res.status(200).json({ success: true, message: "Post removed by admin" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete post" });
  }
};

export const generateUserReport = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Fetch User and all their content
    const user = await User.findById(id);
    const [lostFound, social] = await Promise.all([
      LostAndFound.find({ user: id }),
      Post.find({ user: id })
    ]);

    if (!user) return res.status(404).json({ message: "User not found" });

    // 2. Launch Puppeteer to "print" the HTML to PDF
    const browser = await puppeteer.launch({
  // Path for Windows Chrome - verify this on your machine!
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 
  args: ['--no-sandbox']
});
    const page = await browser.newPage();

    // 3. Define the HTML for the report (Styling included)
    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
            .header { border-bottom: 2px solid #f59e0b; padding-bottom: 20px; margin-bottom: 30px; }
            .user-info { display: flex; align-items: center; gap: 20px; }
            .stats-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; margin: 30px 0; }
            .stat-card { background: #f8fafc; padding: 20px; border-radius: 10px; border: 1px solid #e2e8f0; }
            .post-item { border-bottom: 1px solid #eee; padding: 15px 0; }
            .badge { font-size: 10px; padding: 2px 8px; border-radius: 4px; background: #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Platform Activity Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="user-info">
            <h2>${user.fullName}</h2>
            <p>${user.email} | Student ID: ${user._id}</p>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <h3>Social Broadcasts</h3>
              <p style="font-size: 24px; font-weight: bold;">${social.length}</p>
            </div>
            <div class="stat-card">
              <h3>Lost & Found Items</h3>
              <p style="font-size: 24px; font-weight: bold;">${lostFound.length}</p>
            </div>
          </div>

          <h3>Recent Activity Log</h3>
          ${[...social, ...lostFound].map(post => `
            <div class="post-item">
              <span class="badge">${post.title ? 'LOST & FOUND' : 'SOCIAL'}</span>
              <p><strong>Content:</strong> ${post.desc || post.description || 'No text'}</p>
              <p style="font-size: 10px; color: #666;">Date: ${new Date(post.createdAt).toLocaleString()}</p>
            </div>
          `).join('')}
        </body>
      </html>
    `;

    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });

    await browser.close();

    // 4. Send PDF to client
    res.contentType("application/pdf");
    res.send(pdfBuffer);

  } catch (error) {
    console.error("Report Generation Error:", error);
    res.status(500).send("Failed to generate report");
  }
};