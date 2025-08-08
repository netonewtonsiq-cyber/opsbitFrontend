import UserAPI, { UpdateUserRequest } from '@/api/User';
import { fetcher } from '@/lib/swr';
import useSWR, { mutate } from 'swr';
import useSWRMutation from 'swr/mutation';

// SWR key generators
const USER_PROFILE_KEY = '/users/me';

// Hook to get current user user
export function useUserProfile() {
  const {
    data,
    error,
    isLoading,
    mutate: revalidate,
  } = useSWR<UpdateUserRequest>(USER_PROFILE_KEY, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 60000, // 1 minute
    errorRetryCount: 3,
    onError: (error) => {
      console.error('Error fetching user user:', error);
    },
  });

  return {
    user: data,
    isLoading,
    error,
    revalidate,
  };
}

// Hook to update user user
export function useUpdateUserProfile() {
  const updateProfile = async (url: string, { arg }: { arg: UpdateUserRequest }) => {
    const response = await UserAPI.update(arg);
    return response.data;
  };

  const { trigger, isMutating, error } = useSWRMutation(USER_PROFILE_KEY, updateProfile, {
    onSuccess: (data) => {
      // Update the cache with new data
      mutate(USER_PROFILE_KEY, data, false);
      console.log('Profile updated successfully:', data);
    },
    onError: (error) => {
      console.error('Error updating user:', error);
    },
  });

  return {
    updateProfile: trigger,
    isUpdating: isMutating,
    error,
  };
}

// Utility function to invalidate user cache
export function invalidateUserCache() {
  mutate(USER_PROFILE_KEY);
}

// Utility function to clear user cache (for logout)
export function clearUserCache() {
  mutate(USER_PROFILE_KEY, undefined, false);
}

// Combined hook for all user data
export function useUser() {
  const { user, isLoading: profileLoading, error: profileError, revalidate: revalidateProfile } = useUserProfile();
  const { updateProfile, isUpdating: profileUpdating, error: profileUpdateError } = useUpdateUserProfile();

  return {
    // Data
    user,

    // Loading states
    isLoading: profileLoading,
    isUpdating: profileUpdating,

    // Errors
    error: profileError || profileUpdateError,

    // Actions
    updateProfile,
    revalidate: () => {
      revalidateProfile();
    },
  };
}
