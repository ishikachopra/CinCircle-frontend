import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "./authStore";
import axios from "axios";

const API_URL =
    import.meta.env.MODE === "development"
        ? "http://localhost:8000/api/room"
        : "/api/room";

axios.defaults.withCredentials = true;

export const useRoomStore = create(
    persist(
        (set) => ({
    channelName: null,
    token: null,
    uid:null,
    isLoading: false,
    selectedMovie: null,
    isPrivate:true,

    setIsPrivate: (value) => set({ isPrivate: value }),


    createRoom: async (channelName, password , movieId) => {
        set({ isLoading: true });
        const {user} = useAuthStore.getState();
        try {
            
            const response = await axios.post(`${API_URL}/create-room/${movieId}`, {
                channelName,
                createdBy: user._id,
                password,
            });
            const { room } = response.data; 
            set({
                isLoading: false,
                channelName: room.channelName,
                token: room.token,
                uid:room.uid,
                selectedMovie: response.data.movieUrl,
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

    checkRoom: async (channelName) => {
        try {
            const response = await axios.get(`${API_URL}/check-room/${channelName}`);
            set({ isPrivate: response.data.isPrivate });
            return response.data.isPrivate;
        } catch (error) {
            console.error("Check Room Error:", error);
            throw error;
        }
    },
}), {
    name: 'room-storage',
    partialize: (state) => ({
        selectedMovie: state.selectedMovie,
        token: state.token,
        uid: state.uid
    })
}));
