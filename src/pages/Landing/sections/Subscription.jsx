
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { FaCheck, FaCrown, FaRocket, FaUser } from "react-icons/fa";

const Card = ({ children, highlight, delay, isCenter, isUltimate }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 300, scale: isCenter ? 1.2 : 1 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      whileHover={{
        transition: { duration: 0.2, ease: "easeOut" },
        boxShadow: "0px 15px 50px rgba(168, 85, 247, 0.4), 0px 6px 18px rgba(168, 85, 247, 0.3)", 
        borderWidth: "2px",
        borderColor: "rgb(172, 126, 255)",
      }}
      className={`p-8 lg:w-[260px] lg:h-[400px] rounded-2xl shadow-xl transition-all border border-white/30 backdrop-blur-lg flex flex-col items-center justify-center 
        ${isUltimate ? " bg-yellow-500 bg-opacity-20 text-white" : "bg-white/20 text-white"}`}
    >
      {children}
    </motion.div>
  );
};

const Button = ({ children }) => (
  <motion.button
    whileHover={{ scale: 1.01 }}
    whileTap={{ scale: 0.95 }}
    className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 transition-all shadow-md"
  >
    {children}
  </motion.button>
);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1
    }
  }
};

const FeatureItem = ({ text, delay, isUltimate }) => {
  return (
    <motion.li 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex items-center gap-3 text-sm lg:text-base mb-2"
    >
      <motion.div 
        className={`rounded-full p-1 ${isUltimate ? "bg-yellow-500" : "bg-purple-600"}`}
        whileHover={{ scale: 1.2, rotate: 10 }}
      >
        <FaCheck className="text-xs" />
      </motion.div>
      {text}
    </motion.li>
  );
};

const subscriptions = [
  {
    title: "Basic",
    price: "Free",
    features: ["Create private rooms", "Join public rooms", "Standard quality"],
  },
  {
    title: "Ultimate",
    price: "₹249/mo",
    features: ["Everything in Premium", "4K streaming", "Multiple devices" , "Parallel Streaming"],
    highlight: true,
    isUltimate: true, // Apply golden background to Ultimate
  },
  {
    title: "Premium",
    price: "₹159/mo",
    features: ["Everything in Basic", "HD streaming", "Priority support"],
  },
];

export default function Subscription() {
  const sectionRef = useRef(null);
  const isSectionInView = useInView(sectionRef, { once: false, margin: "-100px" });

  return (
    <div
      ref={sectionRef}
      className="min-h-[90vh] relative flex flex-col items-center p-10 w-full text-white bg-gradient-to-bl from-purple-950 via-black to-black"
    >
      {/* Section Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={isSectionInView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.4, type: "all" }}
        className="p-10 rounded-2xl shadow-lg text-center"
      >
        <h1 className="text-4xl font-bold mb-6">Watch Movies Together, Anytime!</h1>
        <p className="text-lg text-gray-300 mb-10 ">
          Join a room, watch your favorite movies, and video chat with friends.
        </p>
      </motion.div>

      {/* Subscription Cards */}
      <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate={isSectionInView ? "visible" : "hidden"}
              className="relative flex flex-col md:flex-row gap-6 lg:gap-10 items-center justify-center z-10"
            >
              {subscriptions.map((sub, index) => (
                <Card
                  key={index}
                  highlight={sub.highlight}
                  delay={index * 0.2}
                  isCenter={sub.title === "Ultimate"}
                  isUltimate={sub.isUltimate}
                >
                  <div className="flex flex-col items-center h-full justify-between">
                    <div className="text-center">
                      <motion.div
                        initial={{ scale: 0, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: index * 0.2 + 0.3, duration: 0.5, type: "spring" }}
                        className={`mb-4 text-4xl ${sub.isUltimate ? "text-yellow-400" : "text-purple-400"}`}
                      >
                        {sub.icon}
                      </motion.div>
                      
                      <motion.h2 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.2 + 0.4, duration: 0.5 }}
                        className="text-2xl lg:text-3xl font-bold mb-1"
                      >
                        {sub.title}
                      </motion.h2>
                      
                      <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.2 + 0.5, duration: 0.5 }}
                        className={`text-xl lg:text-2xl font-bold my-3 ${
                          sub.isUltimate ? "text-yellow-400" : "text-purple-300"
                        }`}
                      >
                        {sub.price}
                      </motion.p>
                    </div>
                    
                    <div className="my-8 w-full">
                      <ul className="space-y-1">
                        {sub.features.map((feature, i) => (
                          <FeatureItem 
                            key={i} 
                            text={feature} 
                            delay={index * 0.2 + 0.6 + (i * 0.1)} 
                            isUltimate={sub.isUltimate}
                          />
                        ))}
                      </ul>
                    </div>
                    
                    <Button isUltimate={sub.isUltimate}>
                      {sub.title === "Basic" ? "Get Started" : "Subscribe Now"}
                    </Button>
                  </div>
                </Card>
              ))}
            </motion.div>
    </div>
  );
}
