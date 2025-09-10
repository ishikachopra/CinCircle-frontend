import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";

const API_URL =
  import.meta.env.MODE === "development"
    ? "http://localhost:8000/api/movies"
    : "/api/movies";

axios.defaults.withCredentials = true;

export const useMovieStore = create(
  persist(
    (set) => ({
      isLoading: false,
      movies: [],        
      selectedMovie: {}, 
      setSelectedMovie: (movie) => set({ selectedMovie: movie }),
      error: null,

      // Fetch all movies
      fetchMovies: async () => {
        set({ isLoading: true, error: null });
        try {
            console.log("fetching movies");
          const res = await axios.get(`${API_URL}`);
          set({ movies: res.data, isLoading: false });
        } catch (err) {
          set({ error: err.message, isLoading: false });
        }
      },

      deleteMovieById: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const res = await axios.delete(`${API_URL}/${id}`);

          // Update local state after deletion
          set((state) => ({
            movies: state.movies.filter((movie) => movie._id !== id),
            isLoading: false,
        }));

      console.log("Deleted:", res.data.message);
      return res.data;
      } catch (err) {
    set({ error: err.message, isLoading: false });
    throw err; // so UI can catch
  }
},


      // Fetch movie by ID
      fetchMovieById: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const res = await axios.get(`${API_URL}/${id}`);
          set({ selectedMovie: res.data, isLoading: false });
        } catch (err) {
          set({ error: err.message, isLoading: false });
        }
      },

      MovieUpload: async (title,description,genre,duration,trailerUrl,thumbnail,movieUrl) => {
        set({ isLoading: true, error: null });

        const data = new FormData();
        data.append("title", title);
        data.append("description", description);
        data.append("genre", genre);
        data.append("duration", duration);
        data.append("trailerUrl", trailerUrl);
        data.append("thumbnail", thumbnail);
        data.append("movieUrl", movieUrl);

        try {
          const response = await axios.post(
            "http://localhost:8000/api/movies/upload",
            data,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
      );

      console.log("Server Response:", response.data);
      return response.data;

    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      set({ isLoading: false });
    }
  },
    }),
    {
      name: "movie-store", // key in localStorage
      partialize: (state) => ({
        movies: state.movies,
        selectedMovie: state.selectedMovie,
      }), // only persist what you need
    }
  )
);
