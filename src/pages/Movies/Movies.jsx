
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlay,
  FaPlus,
} from "react-icons/fa";
import { movies } from "../../constants";
import CreateRoom from "./Create";

const Button = ({ variant, children, className, ...props }) => {
  const baseStyle =
    "px-4 py-2 rounded-lg text-lg font-semibold transition duration-300";

  const variantStyles = {
    default: "bg-purple-500 text-white hover:bg-purple-600",
    ghost: "text-white border border-white hover:bg-white hover:text-black",
  };

  return (
    <button
      className={`${baseStyle} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default function CineCircleLandingPage() {
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [startIndex, setStartIndex] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const moviesPerPage = {
    sm: 3,
    md: 4,
    lg: 6,
  };

  const getMoviesToShow = () => {
    const screenSize = window.innerWidth;
    const perPage =
      screenSize >= 1024
        ? moviesPerPage.lg
        : screenSize >= 768
        ? moviesPerPage.md
        : moviesPerPage.sm;
    return movies.slice(startIndex, startIndex + perPage);
  };

  const nextSlide = () => {
    if (startIndex + moviesPerPage.lg < movies.length) {
      setStartIndex(startIndex + 1);
    }
  };

  const prevSlide = () => {
    if (startIndex > 0) {
      setStartIndex(startIndex - 1);
    }
  };

  return (
    <div className="bg-black text-white h-[80vh] md:h-screen relative mt-16 lg:mt-0">
      {/* Hero Section */}
      <div className="relative w-full">
        <motion.div
          className="relative w-full h-[80vh] md:h-screen bg-cover bg-center bg-fixed flex flex-col justify-center "
          style={{
            backgroundImage: `url('${movies[currentMovieIndex].image}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            boxShadow: "inset 0 0 40px rgba(0, 0, 0, 0.6)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {/* Movie Details */}
          <div className="bg-black bg-opacity-60 w-auto h-full px-3 md:px-16 lg:px-20 ">
            <motion.div
              className="w-full md:w-1/2 lg:w-2/5"
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.h2
                className="text-3xl md:text-5xl lg:text-6xl font-extrabold mb-4 text-white drop-shadow-lg mt-32"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {movies[currentMovieIndex].title}
              </motion.h2>

              <motion.div
                className="flex items-center space-x-4 mb-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <span className="bg-yellow-500 text-black px-2 py-1 rounded text-sm font-bold">
                  IMDb 8.9
                </span>
                <span className="text-gray-300">2h 35m</span>
                <span className="text-gray-300">2023</span>
              </motion.div>

              <motion.p
                className="text-lg md:text-xl text-gray-200 mb-8 max-w-lg"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                {movies[currentMovieIndex].description}
              </motion.p>

              <motion.div
                className="flex flex-wrap gap-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <Button
                  variant="default"
                  onClick={() => setIsCreateModalOpen(true)}
                  icon={<FaPlay />}
                  className="text-base md:text-lg"
                >
                  Create Watch Party
                </Button>
                <Button
                  variant="ghost"
                  icon={<FaPlus />}
                  className="text-base md:text-lg"
                >
                  Add to My List
                </Button>
              </motion.div>
            </motion.div>
            <AnimatePresence>
              {isCreateModalOpen && (
                <CreateRoom onClose={() => setIsCreateModalOpen(false)} />
              )}
            </AnimatePresence>

            {/* Slider*/}
            <motion.div
              className="relative  left-1/2 transform -translate-x-1/2 w-full mx-auto mt-36"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex md:space-x-8 justify-center items-center mt-14 mb-14">
                {/* <button onClick={prevSlide} className=" z-10 p-2 bg-black bg-opacity-80 rounded-full m-auto mr-2 h-full ">
                                    <FaChevronLeft className="size-1.5 lg:size-7" />
                                </button> */}
                <div className="flex space-x-8 ">
                  <motion.div
                    className="flex gap-3 lg:gap-8 justify-center transition-transform "
                    style={{
                      transform: `translateX(-${startIndex * 300}px)`,
                      transition:
                        "transform 0.3s cubic-bezier(0.85, 0.85, 0.95, 1)", // Smooth transition
                    }}
                  >
                    {getMoviesToShow().map((movie, index) => (
                      <motion.div
                        key={index}
                        className={`cursor-pointer transition-transform 
                                                    ${
                                                      currentMovieIndex ===
                                                      index
                                                        ? "border-2 border-purple-500 rounded-lg"
                                                        : ""
                                                    } `}
                        whileHover={{ scale: 1.15 }} // Increase scale on hover (adjust this value as needed)
                        onMouseEnter={() => setCurrentMovieIndex(index)}
                        animate={{
                          scale: currentMovieIndex === index ? 1.15 : 1, // Keep the selected movie larger
                        }}
                      >
                        <img
                          src={movie.image}
                          alt={movie.title}
                          className="w-full h-full rounded-lg shadow-lg"
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
                {/* <button onClick={nextSlide} className="z-10 p-2 bg-black bg-opacity-80 rounded-full m-auto ml-2 h-full ">
                                    <FaChevronRight className="size-1.5 lg:size-7" />
                                </button> */}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
      {/* Full Movie Library Section (always visible) */}
      <div className="bg-black pt-6 pb-16 relative z-10">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold">
              Full Movie Library
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {movies.map((movie, index) => (
              <motion.div
                key={`full-${index}`}
                className="relative cursor-pointer overflow-hidden rounded-lg bg-gray-900"
                whileHover={{
                  scale: 1.05,
                  y: -5,
                  transition: { duration: 0.2 },
                }}
                onClick={() => setCurrentMovieIndex(index)}
              >
                <div className="aspect-[2/3] relative">
                  <img
                    src={movie.image}
                    alt={movie.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-80 hover:opacity-50 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white text-sm font-medium line-clamp-2">
                        {movie.title}
                      </p>
                      <div className="flex items-center mt-1">
                        <span className="text-yellow-500 text-xs">★★★★☆</span>
                        <span className="text-gray-400 text-xs ml-2">2023</span>
                      </div>
                    </div>
                  </div>
                </div>
                {index === currentMovieIndex && (
                  <div className="absolute top-2 right-2 bg-purple-600 rounded-full p-1">
                    <FaPlay className="w-2 h-2" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
