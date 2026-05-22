import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../services/api";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showCookie, setShowCookie] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white font-sans relative">
      {/* Coinbase Logo */}
      <div className="absolute top-6 left-6">
        <Link to="/">
          <svg
            width="28"
            height="28"
            viewBox="0 0 1024 1024"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M512.147 692C412.697 692 332.147 611.45 332.147 512C332.147 412.55 412.697 332 512.147 332C601.247 332 675.547 396.95 690.047 481H854.047C838.347 311.1 694.497 180 512.147 180C328.897 180 180.147 328.75 180.147 512C180.147 695.25 328.897 844 512.147 844C694.497 844 838.347 712.9 854.047 543H690.047C675.547 627.05 601.247 692 512.147 692Z"
              fill="white"
            />
          </svg>
        </Link>
      </div>

      {/* Centered Form */}
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-[400px]">
          <h1 className="text-[28px] font-semibold mb-2 text-white">
            Sign in to your account
          </h1>
          <p className="text-[15px] text-gray-400 mb-6 leading-relaxed">
            Welcome back! Please enter your details.
          </p>

          {/* Safe Note Alert */}
          <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-400 flex gap-2 items-center">
            <span>⚠️</span>
            <span><strong>Demo app</strong> – do not use your real password.</span>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSignIn}>
            {/* Email Field */}
            <div className="mb-4">
              <label
                htmlFor="signin-email"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Email
              </label>
              <input
                id="signin-email"
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-transparent border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors text-[15px]"
              />
            </div>

            {/* Password Field */}
            <div className="mb-6">
              <label
                htmlFor="signin-password"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Password
              </label>
              <input
                id="signin-password"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-transparent border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors text-[15px]"
              />
            </div>

            {/* Continue Button */}
            <button
              id="signin-continue-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition-colors text-[15px] cursor-pointer mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {/* Sign up link */}
          <p className="text-center text-sm text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>

      {/* Cookie Consent Banner */}
      {showCookie && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#0a0b0d] border-t border-gray-800 px-6 py-4 flex items-center justify-between z-50">
          <p className="text-sm text-gray-400 max-w-3xl">
            We use strictly necessary cookies to enable essential functions, such
            as security and authentication. For more information, see our{" "}
            <a
              href="#"
              className="text-blue-400 hover:text-blue-300 underline transition-colors"
            >
              Cookie Policy
            </a>
            .
          </p>
          <button
            id="signin-dismiss-cookie"
            onClick={() => setShowCookie(false)}
            className="ml-6 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-full transition-colors cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
