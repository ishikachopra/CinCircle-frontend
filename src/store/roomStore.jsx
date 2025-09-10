import { create } from "zustand";
import { useAuthStore } from "./authStore";
import axios from "axios";

const API_URL =
    import.meta.env.MODE === "development"
        ? "http://localhost:8000/api/room"
        : "/api/room";

axios.defaults.withCredentials = true;

export const useRoomStore = create((set) => ({
    channelName: null,
    token: null,
    uid:null,
    isLoading: false,
    selectedMovie: null,

    createRoom: async (channelName, password , movieId) => {
        set({ isLoading: true });
        const {user} = useAuthStore.getState();
        try {
            console.log('a');
            const response = await axios.post(`${API_URL}/create-room/${movieId}`, {
                channelName,
                createdBy: user._id,
                password,
            });
            console.log('b');
            const { room } = response.data; 
            set({
                isLoading: false,
                channelName: room.channelName,
                token: room.token,
                uid:room.uid,
                selectedMovie: room.movieId,
            });
            return response.data;
        } catch (error) {
            console.error("Create Room Error:", error.response?.data || error.message);
            set({ isLoading: false });
            throw error;
        }
    },

    joinRoom: async (channelName, password) => {
        set({ isLoading: true });
    
        try {
            const response = await axios.post(`${API_URL}/join-room`, {
                channelName,
                password,
            });
    
            const { room } = response.data;
    
            set({
                isLoading: false,
                channelName: room.channelName,
                token: room.token,
                uid: room.uid,
                selectedMovie: room.movieUrl,
            });
    
            return response.data;
        } catch (error) {
            console.error("Join Room Error:", error.response?.data || error.message);
            set({ isLoading: false });
            throw error;
        }
    },
    
}));
