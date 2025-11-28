import "./App.css";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import CineCircleLandingPage from "./pages/Movies/Movies";
import Login from "./pages/Authorization/Login";
import SignUp from "./pages/Authorization/Signup";
import Home from "./pages/Landing/home";
import Verify from "./pages/Authorization/Verify";
import ForgotPassword from "./pages/Authorization/ForgotPassword";
import ResetPasswordPage from "./pages/Authorization/ResetPassword";
import { Toaster } from "react-hot-toast";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import MovieUploadForm from "./pages/Movies/Upload";
import Room from "./pages/WatchParty/room";
import Profile from "./pages/Profile/profile";
import { Payment } from "./pages/payment";
import { ProtectedRoute } from "./components/routes/ProtectedRoute";

// eslint-disable-next-line react/prop-types
const Layout = ({ children }) => {
  const location = useLocation();
  const hideNavAndFooter = location.pathname === "/join-chat-room"; // Hide for this route

  return (
    <div className="w-full">
      {!hideNavAndFooter && <Navbar className="fixed top-0 w-full z-50" />}
      {children}
      {!hideNavAndFooter && <Footer className="fixed bottom-0 w-full" />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<CineCircleLandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/verify-email" element={<Verify />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/reset-password/:token"
            element={<ResetPasswordPage />}
          />

          <Route
            path="/user-profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payment"
            element={
              <ProtectedRoute>
                <Payment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/movie-upload-form"
            element={
              <ProtectedRoute>
                <MovieUploadForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/join-chat-room"
            element={
              <ProtectedRoute>
                <Room />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Layout>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#6B46C1", // Purple shade
            color: "#fff",
            borderRadius: "8px",
          },
          success: {
            iconTheme: {
              primary: "#9F7AEA", // Light purple
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#E53E3E", // Red for error
              secondary: "#fff",
            },
          },
        }}
      />
    </Router>
  );
}

export default App;
