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
      movies: [],        
      selectedMovie: {}, 
      loading: false,
      error: null,

      // Fetch all movies
      fetchMovies: async () => {
        set({ loading: true, error: null });
        try {
            console.log("fetching movies");
          const res = await axios.get(`${API_URL}`);
          set({ movies: res.data, loading: false });
        } catch (err) {
          set({ error: err.message, loading: false });
        }
      },

      // Fetch movie by ID
      fetchMovieById: async (id) => {
        set({ loading: true, error: null });
        try {
          const res = await axios.get(`${API_URL}/${id}`);
          set({ selectedMovie: res.data, loading: false });
        } catch (err) {
          set({ error: err.message, loading: false });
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
