import React, { useEffect } from "react";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaUserEdit,
  FaSignOutAlt,
  FaPhone,
  FaBirthdayCake,
  FaVenusMars,
  FaEnvelope,
  FaHistory,
  FaStar,
} from "react-icons/fa";

const Profile = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-r from-gray-900 via-purple-900/20 to-black text-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-purple-500 border-r-purple-500 border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-purple-300">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
        duration: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };

  const accountCreated = user.createdAt ? new Date(user.createdAt) : new Date();
  const memberSince = accountCreated.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 flex flex-col items-center bg-gradient-to-br from-gray-900 via-purple-900/10 to-black text-white">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="w-full max-w-4xl"
      >
        {/* Header with background */}
        <motion.div
          variants={itemVariants}
          className="relative w-full h-40 md:h-60 rounded-t-3xl bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,0,200,0.4),rgba(0,0,0,0.6))]"></div>
          <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-black to-transparent"></div>
        </motion.div>

        {/* Profile Content */}
        <motion.div
          variants={itemVariants}
          className="relative z-10 -mt-20 mx-4 rounded-3xl bg-gray-900/90 backdrop-blur-xl border border-purple-500/20 shadow-xl shadow-purple-900/20 overflow-hidden"
        >
          {/* Top Section with Avatar */}
          <div className="relative">
            <div className="flex flex-col md:flex-row items-center p-6 md:p-8">
              {/* Avatar */}
              <motion.div
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 0 25px rgba(168, 85, 247, 0.5)",
                }}
                transition={{ duration: 0.2 }}
                className="relative w-32 h-32 md:w-40 md:h-40"
              >
                <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-4xl md:text-5xl font-bold shadow-lg">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 opacity-40 blur-md -z-10"></div>
              </motion.div>

              {/* User Name and details */}
              <div className="md:ml-8 mt-6 md:mt-0 text-center md:text-left flex-1">
                <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
                  {user.name}
                </h1>
                <div className="flex items-center justify-center md:justify-start mt-2 space-x-1 text-purple-300">
                  <FaEnvelope className="text-purple-400" />
                  <p className="text-gray-300">{user.email}</p>
                </div>

                {/* Member badge */}
                <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full bg-purple-900/30 border border-purple-500/30 text-purple-300 text-sm">
                  <FaHistory className="mr-2" />
                  Member since {memberSince}
                </div>
              </div>
            </div>
          </div>

          {/* User Information */}
          <motion.div
            variants={itemVariants}
            className="px-6 md:px-8 py-6 space-y-6"
          >
            <h2 className="text-xl font-semibold text-purple-300 border-b border-purple-500/20 pb-2">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50">
                <div className="p-3 rounded-full bg-purple-900/30 text-purple-400">
                  <FaPhone size={18} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Phone Number</p>
                  <p className="font-medium">
                    {user.phoneNumber || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50">
                <div className="p-3 rounded-full bg-purple-900/30 text-purple-400">
                  <FaVenusMars size={18} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Gender</p>
                  <p className="font-medium">
                    {user.gender
                      ? user.gender.charAt(0).toUpperCase() +
                        user.gender.slice(1)
                      : "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50">
                <div className="p-3 rounded-full bg-purple-900/30 text-purple-400">
                  <FaBirthdayCake size={18} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Date of Birth</p>
                  <p className="font-medium">
                    {user.dateOfBirth
                      ? new Date(user.dateOfBirth).toLocaleDateString()
                      : "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50">
                <div className="p-3 rounded-full bg-purple-900/30 text-purple-400">
                  <FaStar size={18} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Favorite Genre</p>
                  <p className="font-medium">
                    {user.favoriteGenre || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/edit-profile")}
                className="group relative flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white py-3 px-6 rounded-xl overflow-hidden transition-all shadow-lg shadow-purple-900/30"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-12 group-hover:translate-y-0 transition-transform duration-300"></div>
                <FaUserEdit className="relative z-10" />
                <span className="relative z-10 font-medium">Edit Profile</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogout}
                className="group relative flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white py-3 px-6 rounded-xl overflow-hidden transition-all shadow-lg shadow-red-900/30"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-12 group-hover:translate-y-0 transition-transform duration-300"></div>
                <FaSignOutAlt className="relative z-10" />
                <span className="relative z-10 font-medium">Logout</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Profile;
