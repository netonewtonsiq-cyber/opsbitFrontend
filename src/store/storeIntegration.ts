import { useAuthStore } from './authStore';
import { useUserStore } from './userStore';

// Store integration utilities
export const storeIntegration = {
  // Set user user when authentication succeeds
  setUserProfileFromAuth: (authUser: { name: string; email: string; _id: string }) => {
    const { setProfile } = useUserStore.getState();
    setProfile({
      _id: authUser._id,
      name: authUser.name,
      email: authUser.email,
    });
  },

  // Clear all stores on logout
  clearAllStores: () => {
    const { logout } = useAuthStore.getState();
    const { clearUser } = useUserStore.getState();

    logout();
    clearUser();
  },

  // Sync auth user with user user
  syncAuthUserWithProfile: () => {
    const { user, getMe } = useUserStore.getState();

    if (!user?._id) {
      getMe();
    }
  },
};
