/**
 * useAuth Hook
 *
 * Custom hook to access authentication context throughout the app.
 * This provides a clean API to access user state and auth methods.
 */

import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

/**
 * Access authentication state and methods
 *
 * @throws Error if used outside of AuthProvider
 *
 * @example
 * function MyComponent() {
 *   const { user, loading, signOut } = useAuth();
 *
 *   if (loading) return <Text>Loading...</Text>;
 *   if (!user) return <Text>Not authenticated</Text>;
 *
 *   return (
 *     <View>
 *       <Text>User ID: {user.uid}</Text>
 *       <Button title="Sign Out" onPress={signOut} />
 *     </View>
 *   );
 * }
 */
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default useAuth;
