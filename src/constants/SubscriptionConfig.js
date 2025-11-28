export const subscriptions = {
  basic: {
    title: "Basic",
    price: "Free",
    details: [
      "Upto '2' devices can stream simultaneously.",
      "30 minutes room duration limit.",
      "SD Quality",
      "Basic chat features",
    ],
    features: ["Create private rooms", "Join public rooms", "Standard quality"],
    icon: "🎬",
    color: "from-blue-600 to-blue-800",
  },
  ultimate: {
    title: "Ultimate",
    price: "₹249/mo",
    features: ["Everything in Premium", "4K streaming", "Multiple devices"],
    details: [
      "Unlimited room access",
      "4K Quality",
      "Custom room themes",
      "Early access to new features",
    ],
    highlight: true,
    isUltimate: true, // Apply golden background to Ultimate
    icon: "👑",
    color: "from-indigo-600 to-indigo-800",
  },
  premium: {
    title: "Premium",
    price: "₹159/mo",

    details: [
      "Upto '4' devices can stream simultaneously.",
      "3 hours room duration limit.",
      "HD Quality",
      "Ad-free experience",
    ],
    features: ["Everything in Basic", "HD streaming", "Priority support"],
    icon: "⭐",
    color: "from-purple-600 to-purple-800",
    popular: true,
  },
};
