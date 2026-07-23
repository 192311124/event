import { isDemoMode, auth } from '../config/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

// Password criteria validation helper
export const validatePassword = (password) => {
  if (password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, message: 'Password must contain at least 1 uppercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { isValid: false, message: 'Password must contain at least 1 number.' };
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { isValid: false, message: 'Password must contain at least 1 special character.' };
  }
  return { isValid: true, message: 'Password is valid.' };
};

// Simulated LocalStorage Auth keys
const USERS_KEY = 'vibecraft_users';
const CURRENT_USER_KEY = 'vibecraft_current_user';

// Helper to convert a plain username to a unique virtual email for Firebase Auth
const usernameToEmail = (username) => {
  const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  return `${cleanUsername}@vibecraft.com`;
};

// Get list of local storage registered users
const getLocalUsers = () => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

// Save a user in local storage
const saveLocalUser = (username, password) => {
  const users = getLocalUsers();
  users.push({ username, password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const authService = {
  // Sign Up a new user
  signUp: async (username, password) => {
    // 1. Password strict validation
    const validation = validatePassword(password);
    if (!validation.isValid) {
      throw new Error(validation.message);
    }

    if (!username || username.trim().length < 3) {
      throw new Error('Username must be at least 3 characters long.');
    }

    if (isDemoMode) {
      // LocalStorage mode
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const users = getLocalUsers();
          const userExists = users.some(u => (u.username || u.email || '').toLowerCase() === username.toLowerCase());
          if (userExists) {
            reject(new Error('User already exists with this username.'));
          } else {
            saveLocalUser(username, password);
            const userObj = { username, uid: `local_usr_${Date.now()}` };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userObj));
            resolve(userObj);
          }
        }, 800);
      });
    } else {
      // Firebase auth mode using mapped email
      const email = usernameToEmail(username);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Attach username to the user profile object returned
      return { ...userCredential.user, username };
    }
  },

  // Sign In existing user
  signIn: async (username, password) => {
    if (!username || !password) {
      throw new Error('Please fill in both fields.');
    }

    if (isDemoMode) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const users = getLocalUsers();
          const foundUser = users.find(
            u => (u.username || u.email || '').toLowerCase() === username.toLowerCase() && u.password === password
          );
          if (foundUser) {
            const userObj = { username, uid: `local_usr_${Date.now()}` };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userObj));
            resolve(userObj);
          } else {
            reject(new Error('Invalid username or password. Please sign up first.'));
          }
        }, 800);
      });
    } else {
      const email = usernameToEmail(username);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { ...userCredential.user, username };
    }
  },
  // Send password reset email
  sendPasswordReset: async (email) => {
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (isDemoMode) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(true);
        }, 800);
      });
    } else {
      await sendPasswordResetEmail(auth, email);
      return true;
    }
  },

  // Logout current session
  logout: async () => {
    if (isDemoMode) {
      localStorage.removeItem(CURRENT_USER_KEY);
      return true;
    } else {
      await signOut(auth);
      return true;
    }
  },

  // Get active session user
  getCurrentUser: () => {
    if (isDemoMode) {
      const userStr = localStorage.getItem(CURRENT_USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } else {
      if (auth && auth.currentUser) {
        // Extract username prefix from Firebase email
        const email = auth.currentUser.email || '';
        const username = email.split('@')[0];
        return { ...auth.currentUser, username };
      }
      return null;
    }
  },

  // Register state change listener
  onAuthChange: (callback) => {
    if (isDemoMode) {
      // For local storage, poll or trigger callback directly
      const checkUser = () => {
        const user = authService.getCurrentUser();
        callback(user);
      };
      // Trigger once initially
      checkUser();
      
      // Hook window storage event to react to tab logs
      window.addEventListener('storage', checkUser);
      return () => window.removeEventListener('storage', checkUser);
    } else {
      return onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          const email = firebaseUser.email || '';
          const username = email.split('@')[0];
          callback({ ...firebaseUser, username });
        } else {
          callback(null);
        }
      });
    }
  }
};

