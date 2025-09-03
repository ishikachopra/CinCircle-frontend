
import {  useEffect,useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import {
  FaPlay,
  FaPlus,
} from "react-icons/fa";
// import { movies } from "../../constants";
import { useMovieStore } from "../../store/movieStore";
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

const MovieCard = ({ movie, isSelected, onSelect, size = "normal" }) => {
    const cardSizes = {
        small: "w-32 h-48",
        normal: "w-40 h-60",
        large: "w-48 h-72"
    };

    return (
        <motion.div
            className={`${cardSizes[size]} cursor-pointer relative group`}
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onMouseEnter={onSelect}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className={`relative w-full h-full rounded-xl overflow-hidden shadow-lg ${
                isSelected ? "ring-4 ring-purple-500 ring-opacity-75" : ""
            }`}>
                <img 
                    src={movie.thumbnail} 
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-4 left-4 right-4">
                        <h4 className="text-white font-bold text-sm mb-1">{movie.title}</h4>
                        <div className="flex items-center space-x-2 text-xs text-gray-300">
                            {/* <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> */}
                            {/* <span>{movie.rating}</span> */}
                            <button>Watch now</button>
                            {/* <span>{movie.year}</span> */}
                        </div>
                    </div>
                </div>
                {/* {isSelected && (
                    <motion.div
                        className="absolute inset-0 bg-purple-500/20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                    />
                )} */}
            </div>
        </motion.div>
    );
};


export default function CineCircleLandingPage() {
  const { movies, fetchMovies, loading, error } = useMovieStore();
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [startIndex] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [showAllGenres, setShowAllGenres] = useState(false);

  const genres = ["All", ...new Set(movies.map(movie => movie.genre))];

  const filteredMovies = movies.filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGenre = selectedGenre === "All" || movie.genre === selectedGenre;
        return matchesSearch && matchesGenre;
    });


  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  // handle loading and error
  if (loading) {
    return <div className="text-white p-10">Loading movies...</div>;
  }

  if (error) {
    return <div className="text-red-500 p-10">Error: {error}</div>;
  }

  if (movies.length === 0) {
  return (
    <div className="bg-black text-white h-[80vh] md:h-screen flex items-center justify-center mt-16 lg:mt-0">
      No movies available
    </div>
  );
}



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

  // const nextSlide = () => {
  //   if (startIndex + moviesPerPage.lg < movies.length) {
  //     setStartIndex(startIndex + 1);
  //   }
  // };

  // const prevSlide = () => {
  //   if (startIndex > 0) {
  //     setStartIndex(startIndex - 1);
  //   }
  // };

  return (
    <div className="bg-black text-white h-[80vh] md:h-screen relative mt-16 lg:mt-0">
      {/* Hero Section */}
      <div className="relative w-full">
        <motion.div
          className="relative w-full h-[80vh] md:h-screen bg-cover bg-center bg-fixed flex flex-col justify-center "
          style={{
            backgroundImage: `url('${movies[currentMovieIndex].thumbnail}')`,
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
                        className={`cursor-pointer  transition-transform 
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
                          src={movie.thumbnail}
                          alt={movie.title}
                          className="w-full h-full rounded-lg shadow-lg aspect-[12/9]"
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
      {/* <div className="bg-black pt-6 pb-16 relative z-10">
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
                    src={movie.thumbnail}
                    alt={movie.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-80 hover:opacity-50 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white text-sm font-medium line-clamp-2">
                        {movie.title}
                      </p>
                      <p className="text-white text-sm font-medium line-clamp-2">
                        {movie.genre}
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
      </div> */}

      <div className="relative py-16 bg-gradient-to-b from-black to-gray-900">
                <div className="container mx-auto px-4 sm:px-8 lg:px-16">
                    {/* Section Header */}
                    <motion.div
                        className="mb-12"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Discover Movies
                        </h2>
                        <p className="text-xl text-gray-300 max-w-2xl">
                            Explore our curated collection of cinematic masterpieces and create watch parties with friends.
                        </p>
                    </motion.div>

                    {/* Filter Section */}
                    <motion.div
                        className="mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        viewport={{ once: true }}
                    >
                        {/* Search and Controls Row */}
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
                            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                                {/* Search */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search movies..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="bg-white/10  border border-white/20 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent w-64"
                                    />
                                </div>

                            </div>

                            {/* Results Count */}
                            <div className="text-gray-400 text-sm">
                                {filteredMovies.length} of {movies.length} movies
                            </div>
                        </div>

                        {/* Genre Filter Pills */}
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold mb-3 text-gray-300">Filter by Genre</h3>
                            <div className="flex flex-wrap gap-2">
                                {genres.slice(0, showAllGenres ? genres.length : 8).map(genre => (
                                    <motion.button
                                        key={genre}
                                        onClick={() => setSelectedGenre(genre)}
                                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                                            selectedGenre === genre
                                                ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/25"
                                                : "bg-white/10 backdrop-blur-sm text-gray-300 border border-white/20 hover:bg-white/20 hover:text-white"
                                        }`}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {genre}
                                        {selectedGenre === genre && (
                                            <motion.span
                                                className="ml-2 bg-white/20 rounded-full px-1.5 py-0.5 text-xs"
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ delay: 0.1 }}
                                            >
                                                {genre === "All" ? movies.length : filteredMovies.length}
                                            </motion.span>
                                        )}
                                    </motion.button>
                                ))}
                                {genres.length > 8 && (
                                    <button
                                        onClick={() => setShowAllGenres(!showAllGenres)}
                                        className="px-4 py-2 rounded-full text-sm font-medium bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white transition-all duration-300"
                                    >
                                        {showAllGenres ? "Show Less" : `+${genres.length - 8} More`}
                                    </button>
                                )}
                            </div>
                        </div>

                    
                    </motion.div>

                    {/* Movies Grid */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {/* {movies.map((movie, index) => (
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
                    src={movie.thumbnail}
                    alt={movie.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-80 hover:opacity-50 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white text-sm font-medium line-clamp-2">
                        {movie.title}
                      </p>
                      <p className="text-white text-sm font-medium line-clamp-2">
                        {movie.genre}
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
            ))} */}

             {filteredMovies.map((movie) => (
              <MovieCard
                                    key={movie.id}
                                    movie={movie}
                                    isSelected={false}
                                    onSelect={() => {}}
                                    size="normal"
                                />
             )
            )}
          </div> 

                    {filteredMovies.length === 0 && (
                        <motion.div
                            className="text-center py-16"
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                            viewport={{ once: true }}
                        >
                            <div className="text-6xl mb-4">🎬</div>
                            <h3 className="text-2xl font-bold mb-2">No movies found</h3>
                            <p className="text-gray-400">Try adjusting your search or filter criteria</p>
                        </motion.div>
                    )}
                </div>
            </div>

    </div>
  );
}
