import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux"; // Added missing import
import { useAuth } from "@clerk/clerk-react"; // Added missing import
import { FaRegCommentDots } from "react-icons/fa6";
import { MdVerified } from "react-icons/md";
import { incrementPostView } from "../../redux/slices/postSlice";
import LikeBtn from "./LikeBtn";
import SaveBtn from "./SaveBtn";
import { useNavigate } from "react-router-dom";
import CommentsSection from "../comment/CommentsSection";
import FollowBtn from "../creator/FollowBtn";

const PostCard = ({ post }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { getToken } = useAuth();
  const postRef = useRef(null);
  const [showComments, setShowComments] = useState(false);

  const { user, media, caption, tags, likes, views, commentsCount, createdAt, _id, isAnonymous } = post;

  // --- STRICT ANONYMOUS LOGIC ---
  // This ensures that even if the backend sends "true" (string) or true (boolean), 
  // we treat it as anonymous and mask the user data.
  const isActuallyAnon = String(isAnonymous) === "true";

  const anonymousAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
  
  // Masking name and image based on the flag
  const displayName = isActuallyAnon ? "Anonymous Student" : (user?.fullName || "Unknown User");
  const displayImage = isActuallyAnon ? anonymousAvatar : (user?.profileImage || anonymousAvatar);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      async (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          try {
            const token = await getToken();
            dispatch(incrementPostView({ postId: _id, token }));
            observer.disconnect();
          } catch (err) { console.error(err); }
        }
      },
      { threshold: 0.7 }
    );
    if (postRef.current) observer.observe(postRef.current);
    return () => observer.disconnect();
  }, [_id, dispatch, getToken]);

  return (
    <div ref={postRef} className="w-full md:w-[400px] lg:w-[450px] bg-gradient-to-r from-[#0f2027] via-[#203a43] to-[#0f2027] rounded-2xl shadow-sm mb-8 border border-gray-700 overflow-hidden">
      
      {/* 🧑‍💼 Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div 
          onClick={() => !isActuallyAnon && navigate(`/profile/${user?._id}`)}
          className={`flex items-center ${!isActuallyAnon ? "cursor-pointer hover:opacity-80" : "cursor-default"} transition-opacity`}
        >
          <img src={displayImage} alt="avatar" className="w-10 h-10 rounded-full object-cover border border-gray-600" />
          <div className="ml-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-1">
              {displayName}
              {/* Only show verification if NOT anonymous */}
              {!isActuallyAnon && user?.isVerifiedStudent && <MdVerified className="text-blue-500" size={16} />}
            </h3>
            <p className="text-[10px] text-gray-400">
              {isActuallyAnon ? "🎭 Incognito Mode" : new Date(createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        {!isActuallyAnon && user?.role !== "admin" && <FollowBtn userId={user?._id} className="bg-blue-600" />}
      </div>

      {/* 🎬 Media Content */}
      <div className="w-full bg-black aspect-square flex items-center justify-center">
        {media[0]?.type === "video" ? (
          <video controls className="w-full h-full object-contain" src={media[0]?.url} />
        ) : (
          <img src={media[0]?.url} alt="post" className="w-full h-full object-contain" />
        )}
      </div>

      {/* ❤️ Actions */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <LikeBtn postId={_id} likes={likes} />
          <SaveBtn postId={_id} />
          <button onClick={() => setShowComments(true)} className="flex items-center gap-2 text-blue-500">
            <FaRegCommentDots /> {commentsCount}
          </button>
        </div>
        <span className="text-[10px] text-gray-400">{views} views</span>
      </div>

      {/* 📝 Caption Section */}
      <div className="px-4 py-3">
        <p className="text-sm text-gray-200">
          <span className="font-bold text-blue-400 mr-2">{displayName}</span>
          {caption}
        </p>
        {tags?.length > 0 && (
          <div className="flex gap-2 mt-2">
            {tags.map((tag, i) => <span key={i} className="text-blue-500 text-[10px]">#{tag}</span>)}
          </div>
        )}
      </div>

      {showComments && <CommentsSection postId={_id} onClose={() => setShowComments(false)} />}
    </div>
  );
};

export default PostCard;