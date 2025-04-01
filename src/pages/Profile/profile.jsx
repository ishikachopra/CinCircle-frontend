import React from "react";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import { FaUserEdit, FaSignOutAlt, FaPhone, FaBirthdayCake, FaVenusMars } from "react-icons/fa";

const Profile = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-r from-gray-900 to-black text-white">
        <p className="text-lg animate-pulse">Loading profile...</p>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-gray-900 to-black text-white p-6">
      <div className="w-full max-w-md bg-gray-900 bg-opacity-60 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-gray-700">
        {/* Profile Avatar */}
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-purple-500 rounded-full flex items-center justify-center text-4xl font-bold shadow-lg border-4 border-purple-400">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="mt-4 text-3xl font-bold">{user.name}</h2>
          <p className="text-gray-400 text-lg">{user.email}</p>
        </div>

        {/* User Info */}
        <div className="mt-6 space-y-3 text-gray-300 text-lg">
          <p className="flex items-center gap-2">
            <FaPhone className="text-purple-400" /> <span className="font-semibold text-white">Phone:</span> {user.phoneNumber}
          </p>
          <p className="flex items-center gap-2">
            <FaVenusMars className="text-purple-400" /> <span className="font-semibold text-white">Gender:</span> {user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}
          </p>
          <p className="flex items-center gap-2">
            <FaBirthdayCake className="text-purple-400" /> <span className="font-semibold text-white">Date of Birth:</span> {new Date(user.dateOfBirth).toLocaleDateString()}
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-6 space-y-3">
          <button
            onClick={() => navigate("/edit-profile")}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white py-3 rounded-lg transition-all shadow-md hover:scale-105"
          >
            <FaUserEdit /> Edit Profile
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white py-3 rounded-lg transition-all shadow-md hover:scale-105"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
