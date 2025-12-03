import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'student';
  photoURL?: string;
  displayName?: string;
}

interface AuthContextType {
  user: User | null;
  currentUser: FirebaseUser | null; // Firebase user object
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  signOut: () => void;
  logout: () => Promise<void>; // Alias for signOut
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user data from Firestore
  const fetchUserData = async (firebaseUser: FirebaseUser): Promise<User | null> => {
    try {
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        return {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          name: userData.displayName || firebaseUser.displayName || '',
          role: userData.role || 'student',
          photoURL: firebaseUser.photoURL || undefined,
          displayName: firebaseUser.displayName || undefined,
        };
      } else {
        // Create default user data if doesn't exist
        const defaultUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '',
          role: 'student',
          photoURL: firebaseUser.photoURL || undefined,
          displayName: firebaseUser.displayName || undefined,
        };
        
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: defaultUser.name,
          role: defaultUser.role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        
        return defaultUser;
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      
      if (firebaseUser) {
        const userData = await fetchUserData(firebaseUser);
        setUser(userData);
      } else {
        setUser(null);
      }
      
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userData = await fetchUserData(userCredential.user);
      setUser(userData);
      return {};
    } catch (error: any) {
      console.error('Sign in error:', error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/user-not-found') {
        return { error: 'No account found with this email. Please sign up first.' };
      } else if (error.code === 'auth/wrong-password') {
        return { error: 'Incorrect password. Please try again.' };
      } else if (error.code === 'auth/invalid-email') {
        return { error: 'Invalid email address.' };
      } else if (error.code === 'auth/user-disabled') {
        return { error: 'This account has been disabled.' };
      } else if (error.code === 'auth/invalid-credential') {
        return { error: 'Invalid email or password. Please check your credentials.' };
      }
      
      return { error: error.message || 'Failed to sign in. Please try again.' };
    }
  };

  const signUp = async (email: string, password: string, name: string): Promise<{ error?: string }> => {
    try {
      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Update profile with display name
      await updateProfile(firebaseUser, {
        displayName: name
      });

      // Determine role based on email (you can customize this logic)
      const role: 'admin' | 'student' = email.includes('admin') ? 'admin' : 'student';

      // Create user document in Firestore
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        uid: firebaseUser.uid,
        email: email,
        displayName: name,
        role: role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // Set local user state
      const newUser: User = {
        id: firebaseUser.uid,
        email: email,
        name: name,
        role: role,
        displayName: name,
      };
      
      setUser(newUser);
      return {};
    } catch (error: any) {
      console.error('Sign up error:', error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/email-already-in-use') {
        return { error: 'This email is already registered. Please sign in instead.' };
      } else if (error.code === 'auth/invalid-email') {
        return { error: 'Invalid email address.' };
      } else if (error.code === 'auth/weak-password') {
        return { error: 'Password is too weak. Please use at least 6 characters.' };
      }
      
      return { error: error.message || 'Failed to create account. Please try again.' };
    }
  };

  const signOut = () => {
    firebaseSignOut(auth).catch(error => {
      console.error('Sign out error:', error);
    });
    setUser(null);
    setCurrentUser(null);
  };

  const logout = async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setCurrentUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const resetPassword = async (email: string): Promise<{ error: string | null }> => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { error: null };
    } catch (error: any) {
      console.error('Password reset error:', error);
      
      if (error.code === 'auth/user-not-found') {
        return { error: 'No account found with this email.' };
      } else if (error.code === 'auth/invalid-email') {
        return { error: 'Invalid email address.' };
      }
      
      return { error: error.message || 'Failed to send reset email.' };
    }
  };

  const signInWithGoogle = async (): Promise<{ error: string | null }> => {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const firebaseUser = userCredential.user;

      // Check if user document exists
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      // Create user document if it doesn't exist
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          role: 'student',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }

      const userData = await fetchUserData(firebaseUser);
      setUser(userData);
      
      return { error: null };
    } catch (error: any) {
      console.error('Google sign in error:', error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        return { error: 'Sign in cancelled.' };
      }
      
      return { error: error.message || 'Failed to sign in with Google.' };
    }
  };

  const value: AuthContextType = {
    user,
    currentUser,
    isLoading,
    signIn,
    signUp,
    signOut,
    logout,
    resetPassword,
    signInWithGoogle
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}