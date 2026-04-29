import React from "react";
import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/clerk-react";
import { NavLink } from "react-router-dom";
import { FaHome, FaUserFriends, FaBars, FaShieldAlt, FaQuestionCircle } from "react-icons/fa"; // Added FaShieldAlt and FaQuestionCircle
import { IoSearchSharp } from "react-icons/io5";

import { BsCollectionPlayFill } from "react-icons/bs";
import { FaCircleUser } from "react-icons/fa6";
import { FaSquarePlus } from "react-icons/fa6";
import { IoIosChatboxes } from "react-icons/io";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// Pass "user" to check for the admin role or specific email
const navItems = (user) => {
  const items = [
    { to: "/", icon: FaHome, text: "Home" },
    { to: "/search", icon: IoSearchSharp, text: "Discover" },
    { to: "/create-post", icon: FaSquarePlus, text: " Create" },
    { to: "/library", icon: BsCollectionPlayFill, text: "Library" },
    { to: "/lost-and-found", icon: IoSearchSharp, text: "Lost & Found" },
    { to: "/all-users", icon: FaUserFriends, text: "Users" },
    { to: "/chats", icon: IoIosChatboxes, text: "Chats" },
    { to: "/help", icon: FaQuestionCircle, text: "Help" },
  ];

  // ✅ Admin Check: Verified by your specific email or Clerk metadata
  const isAdmin = 
    user?.primaryEmailAddress?.emailAddress === "odhiambomoses733@gmail.com" || 
    user?.publicMetadata?.role === "admin";

  if (isAdmin) {
    items.push({ to: "/admin-panel", icon: FaShieldAlt, text: "Admin" });
  }

  return items;
};

function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  const navigate = useNavigate();
  const { user } = useUser(); // Hook to get the current logged-in user

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  return (
    <>
      {/* Mobile Header */}
      <div className="flex items-center justify-between sm:hidden fixed top-0 left-0 right-0 bg-[#111827] text-gray-100 px-4 py-3 border-b border-gray-700 z-50">
        <motion.h1
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="text-xl font-extrabold uppercase bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 
      bg-clip-text text-transparent tracking-wider drop-shadow-[0_2px_10px_rgba(250,204,21,0.6)]"
        >
          Socially
        </motion.h1>

        <div>
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  userButtonAvatarBox: "w-8 h-8",
                },
              }}
            />
          </SignedIn>

          <SignedOut>
            <FaCircleUser
              className="w-8 h-8 cursor-pointer"
              onClick={() => navigate("/login")}
            />
          </SignedOut>
        </div>
      </div>

      {/* Sidebar for medium and large screens */}
      <div
        className={`hidden sm:flex md:flex h-screen flex-col fixed left-0 bg-[#111827] text-gray-100 border-r border-gray-700 transition-all duration-300 ease-in-out z-40 
  ${isSidebarOpen ? "w-64" : "w-20"}`}
      >
        {/* Logo + Menu Toggle */}
        <div className="flex items-center gap-3 pl-4 mt-2">
          <button
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-700 hover:text-amber-400 transition-all duration-200 focus:ring-2 focus:ring-amber-400 focus:outline-none flex-shrink-0"
          >
            <FaBars className="text-xl" />
          </button>

          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            {isSidebarOpen && (
              <motion.h1
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="text-2xl font-extrabold uppercase bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 
               bg-clip-text text-transparent tracking-wider whitespace-nowrap 
               drop-shadow-[0_2px_10px_rgba(250,204,21,0.6)] animate-gradient"
              >
                Socially
              </motion.h1>
            )}
          </motion.div>
        </div>

        {/* Navigation */}
        <div className="p-4 flex flex-col flex-1">
          <nav className="mt-2 flex-1 flex flex-col space-y-2">
            {navItems(user).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 hover:text-amber-400 transition-all duration-300 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                    isActive ? "bg-gray-800 text-amber-400" : "text-gray-300"
                  } ${isSidebarOpen ? "justify-start" : "justify-center"}`
                }
              >
                <item.icon className="text-xl" />
                {isSidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-sm"
                  >
                    {item.text}
                  </motion.span>
                )}
                {!isSidebarOpen && (
                  <span className="absolute left-full ml-2 whitespace-nowrap bg-gray-800 text-gray-100 text-sm py-1 px-2 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 shadow-lg">
                    {item.text}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Clerk UserButton */}
          <div className="mt-auto flex justify-center md:justify-start mb-4">
            <SignedIn>
              <UserButton
                appearance={{
                  elements: {
                    userButtonAvatarBox: "w-10 h-10",
                  },
                }}
              />
            </SignedIn>

            <SignedOut>
              <FaCircleUser
                className="w-10 h-10 cursor-pointer"
                onClick={() => navigate("/login")}
              />
            </SignedOut>
          </div>
        </div>
      </div>

      {/* Bottom Navbar for Mobile */}
      <div className=" sm:hidden fixed bottom-0 left-0 right-0 bg-[#111827] text-gray-100 z-50 shadow-lg border-t border-gray-700">
        <nav className="flex justify-around items-center p-2">
          {navItems(user).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center p-2 rounded-lg hover:bg-gray-800 hover:text-amber-400 transition-all duration-300 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                  isActive ? "text-amber-400" : "text-gray-300"
                }`
              }
            >
              <item.icon className="text-xl" />
              <span className="text-xs">{item.text}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
}

export default Sidebar;