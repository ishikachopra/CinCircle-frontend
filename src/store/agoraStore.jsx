import { create } from 'zustand';
import AgoraRTC from 'agora-rtc-sdk-ng';

const agoraClient = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

const useAgoraStore = create((set, get) => ({
    client: agoraClient,  // Ensure a single client instance
    localTracks: [],
    remoteUsers: {},

    joined: false,

    // eslint-disable-next-line no-unused-vars
    setLocalTracks: (tracks) => set((state) => ({
        localTracks: [...tracks],  // Ensure proper updates
    })),

    setRemoteUsers: (user, action) => {
        set((state) => {
            const updatedUsers = { ...state.remoteUsers };
            if (action === 'add') {
                updatedUsers[user.uid] = user;
            } else if (action === 'remove') {
                delete updatedUsers[user.uid];
            }
            return { remoteUsers: updatedUsers };
        });
    },

    setJoined: (status) => set({ joined: status }),

    leaveCall: async () => {
        const { client, localTracks } = get();

        // Stop & release local tracks
        localTracks.forEach((track) => {
            track.stop();
            track.close();
        });

        // Clear local state
        set({ localTracks: [], remoteUsers: {}, joined: false });

        // Leave Agora channel
        await client.leave();
    },
}));

export default useAgoraStore;