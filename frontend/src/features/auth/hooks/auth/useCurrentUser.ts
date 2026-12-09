import { useQuery } from '@tanstack/react-query';
import { getCurrentUser } from '@/common/api/authApi';

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: getCurrentUser,
    enabled,
    retry: false,
    staleTime: 60_000,
  });
}
