import React from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Check, Zap, Star, Shield, ArrowRight } from "lucide-react";
import { subscriptions } from "../constants/SubscriptionConfig";

export const Payment = () => {
  const { updateSubscription, user } = useAuthStore();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const plan = queryParams.get("plan");
  const navigate = useNavigate();

  const selectedPlan = subscriptions[plan];
  const currentPlan = subscriptions[user?.subscription];

  const validPlans = ["Basic", "Premium", "Ultimate"];

  const [isProcessing, setIsProcessing] = React.useState(false);

  if (!validPlans.includes(plan)) {
    toast.error("Invalid subscription plan");
    return <Navigate to="/#subscription" replace />;
  }

  // if (user.subscription === selectedPlan.title.toLowerCase()) {
  //   toast.error(`You are already on the ${selectedPlan.title} plan`);
  //   return <Navigate to="/#subscription" replace />;
  // }
  // if (user.subscriptions === "ultimate" && plan === "premium") {
  //   toast.error(
  //     "You already have a higher plan. Downgrade will start next cycle."
  //   );
  //   return <Navigate to="/#subscription" replace />;
  // }

  const handlePayment = async () => {
    if (!plan) {
      toast.error("Plan not selected");
      return;
    }

    setIsProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await updateSubscription(plan);

      toast.success(`Welcome to ${selectedPlan.name}! 🎉`);
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Payment failed. Please try again.");
      setIsProcessing(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 text-white overflow-hidden py-16">
      {/* Background circles */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl -ml-48 -mb-48"></div>
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>

      <motion.div
        className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="w-full max-w-2xl">
          {/* Header */}
          <motion.div variants={itemVariants} className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
              Complete Your Subscription
            </h1>
            <p className="text-gray-300 text-lg">
              Unlock {selectedPlan.title} features and join the watch party
              revolution
            </p>
          </motion.div>

          {/* Plan Card */}
          <motion.div
            variants={itemVariants}
            className="relative mb-8 p-8 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-gray-900/50 to-purple-900/20 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-indigo-600/10 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>

            <div className="relative z-10">
              {/* Current Plan Badge */}
              {user?.subscription && (
                <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-950/50 border border-blue-500/30">
                  <span className="text-sm text-blue-200">Current Plan:</span>
                  <span className="font-semibold text-blue-300">
                    {currentPlan.title}
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="flex items-start justify-between mb-8">
                <div>
                  {/* <span className="text-5xl mb-4">{selectedPlan.icon}</span> */}
                  <span className="text-4xl font-bold ">
                    {selectedPlan.title}
                  </span>

                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-transparent bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text">
                      {selectedPlan.price}
                    </span>
                    <span className="text-gray-400">{selectedPlan.period}</span>
                  </div>
                </div>

                {selectedPlan.popular && (
                  <div className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-sm font-semibold flex items-center gap-2">
                    <Star size={16} />
                    Most Popular
                  </div>
                )}
              </div>

              {/* Feature List (Fixed) */}
              <div className="space-y-4 mb-8">
                {selectedPlan.details.map((details, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
                      <Check size={16} />
                    </div>
                    <span className="text-gray-300">{details}</span>
                  </motion.div>
                ))}
              </div>

              {/* Benefits */}
              <div className="grid grid-cols-3 gap-4 mb-8 p-4 rounded-lg bg-gray-900/50 border border-purple-500/20">
                <div className="text-center">
                  <Zap size={24} className="mx-auto mb-2 text-purple-400" />
                  <p className="text-sm text-gray-400">Lightning Fast</p>
                </div>
                <div className="text-center">
                  <Shield size={24} className="mx-auto mb-2 text-indigo-400" />
                  <p className="text-sm text-gray-400">Secure Payment</p>
                </div>
                <div className="text-center">
                  <Check size={24} className="mx-auto mb-2 text-pink-400" />
                  <p className="text-sm text-gray-400">100% Safe</p>
                </div>
              </div>

              {/* Payment Info */}
              <div className="p-4 rounded-lg bg-blue-950/30 border border-blue-500/30 mb-8">
                <p className="text-sm text-blue-200 flex items-start gap-2">
                  <span className="mt-1">ℹ️</span>
                  <span>
                    Your payment is secure and encrypted. You can cancel anytime
                    from your account settings.
                  </span>
                </p>
              </div>

              {/* Button */}
              {selectedPlan.rank > currentPlan.rank && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="w-full py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl hover:shadow-purple-500/50"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <span>Proceed to Payment</span>
                      <ArrowRight size={20} />
                    </>
                  )}
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Footer */}
          <motion.div variants={itemVariants} className="text-center space-y-4">
            <p className="text-gray-400 text-sm">
              By clicking &quot;Proceed to Payment&quot;, you agree to our{" "}
              <a
                href="#"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                Privacy Policy
              </a>
            </p>

            <button
              onClick={() => navigate("/")}
              className="text-gray-400 hover:text-white transition-colors underline text-sm"
            >
              Cancel and go back
            </button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
