import Explore from "./sections/Explore";
import World from "./sections/World";
import GridBackground from "./sections/BgGrid";
import Subscription from "./sections/Subscription";

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const Home = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#subscription") {
      const el = document.getElementById("subscription-section");
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 300); // Delay ensures grid background renders
      }
    }
  }, [location]);

  return (
    <>
      <div className="relative bg-gray-950 overflow-hidden flex items-center justify-center">
        <div className="w-full">
          <GridBackground />

          <div className="relative">
            <div className="gradient-03 z-0" />
            <Explore />
          </div>

          <div className="relative">
            <div className="gradient-04 z-0" />
          </div>

          <World />

          {/* Subscription Section */}
          <div className="relative" id="subscription-section">
            <Subscription />
            <div className="gradient-04 z-0" />
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;



// import Explore from "./sections/Explore";
// // import Insights from "./sections/Insights";
// import World from "./sections/World";
// import GridBackground from "./sections/BgGrid";
// import Subscription from "./sections/Subscription";

// import { useEffect } from "react";
// import { useLocation } from "react-router-dom";

// const Home = () => (
  
//   <>

//     <div className="relative bg-gray-950 overflow-hidden flex items-center justify-center">

//       <div className="w-full">
//         <GridBackground />
//         <div className="relative">
//           <div className="gradient-03 z-0" />
//           <Explore />
//         </div>
//         <div className="relative">
//           {/* <Insights /> */}
//           <div className="gradient-04 z-0" />
//         </div>
//         <World />
//         <div className="relative" id="subscription-section">
//           <Subscription />
//           <div className="gradient-04 z-0" />
//         </div>
//       </div>


//     </div>


//   </>
// );

// export default Home;
