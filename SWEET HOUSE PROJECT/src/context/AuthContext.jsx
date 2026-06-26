import React, { createContext, useContext, useState, useEffect } from 'react';
import { isFirebaseEnabled, auth } from '../services/firebase';
import { dbService } from '../services/db';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged
} from 'firebase/auth';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@trsweethouse.com';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

const normalizeEmail = (email) => email.toLowerCase().trim();

const generateReferralCode = (email) => {
  const prefix = email.split('@')[0].toUpperCase().substring(0, 4);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${rand}`;
};

const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistCurrentUser = (profile) => {
    if (!profile) return null;
    const sanitizedProfile = { ...profile };
    delete sanitizedProfile.passwordHash;
    setCurrentUser(sanitizedProfile);
    localStorage.setItem('trsh_session_user', JSON.stringify(sanitizedProfile));
    return sanitizedProfile;
  };

  useEffect(() => {
    if (isFirebaseEnabled) {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          try {
            let profile = await dbService.getUserProfile(user.uid);
            if (!profile) {
              profile = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || user.email.split('@')[0],
                role: 'customer',
                phoneNumber: '',
                address: '',
                referralCode: generateReferralCode(user.email),
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                wishlist: [],
                cart: [],
                addresses: [],
                orders: []
              };
              await dbService.saveUserProfile(user.uid, profile);
            }
            persistCurrentUser(profile);
          } catch (error) {
            console.error('Error loading user profile from Firestore:', error);
            setCurrentUser({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || user.email.split('@')[0],
              role: 'customer'
            });
          }
        } else {
          const cachedSession = localStorage.getItem('trsh_session_user');
          if (cachedSession) {
            setCurrentUser(JSON.parse(cachedSession));
          } else {
            setCurrentUser(null);
          }
        }
        setLoading(false);
      });
      return unsubscribe;
    }

    const cachedSession = localStorage.getItem('trsh_session_user');
    if (cachedSession) {
      setCurrentUser(JSON.parse(cachedSession));
    }
    setLoading(false);
  }, []);

  const register = async (email, password, displayName) => {
    setLoading(true);
    try {
      if (isFirebaseEnabled) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const newProfile = {
          uid: credential.user.uid,
          email,
          displayName,
          role: 'customer',
          phoneNumber: '',
          address: '',
          referralCode: generateReferralCode(email),
          createdAt: new Date().toISOString(),
          wishlist: [],
          cart: [],
          addresses: [],
          orders: []
        };
        await dbService.saveUserProfile(credential.user.uid, newProfile);
        return persistCurrentUser(newProfile);
      }

      const localUsers = JSON.parse(localStorage.getItem('trsh_users') || '[]');
      const normalizedEmail = normalizeEmail(email);
      const exists = localUsers.find((u) => u.email === normalizedEmail);
      if (exists) {
        throw new Error('Email already registered in local database.');
      }

      const passwordHash = await hashPassword(password);
      const newUid = `cust-uid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const newProfile = {
        uid: newUid,
        email: normalizedEmail,
        displayName,
        role: 'customer',
        phoneNumber: '',
        address: '',
        referralCode: generateReferralCode(normalizedEmail),
        passwordHash,
        createdAt: new Date().toISOString(),
        wishlist: [],
        cart: [],
        addresses: [],
        orders: []
      };
      localUsers.push(newProfile);
      localStorage.setItem('trsh_users', JSON.stringify(localUsers));
      return persistCurrentUser(newProfile);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      if (isFirebaseEnabled) {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        let profile = await dbService.getUserProfile(credential.user.uid);
        if (!profile) {
          profile = {
            uid: credential.user.uid,
            email: credential.user.email,
            displayName: credential.user.displayName || credential.user.email.split('@')[0],
            role: 'customer',
            phoneNumber: '',
            address: '',
            referralCode: generateReferralCode(credential.user.email),
            createdAt: new Date().toISOString(),
            wishlist: [],
            cart: [],
            addresses: [],
            orders: []
          };
          await dbService.saveUserProfile(credential.user.uid, profile);
        }
        return persistCurrentUser(profile);
      }

      const normalizedEmail = normalizeEmail(email);
      if (normalizedEmail === normalizeEmail(ADMIN_EMAIL) && password === ADMIN_PASSWORD) {
        const localUsers = JSON.parse(localStorage.getItem('trsh_users') || '[]');
        let adminProfile = localUsers.find((u) => u.email.toLowerCase() === normalizedEmail && u.role === 'admin');
        if (!adminProfile) {
          adminProfile = {
            uid: 'admin-uid-12345',
            email: ADMIN_EMAIL,
            displayName: 'TRSH Admin',
            role: 'admin',
            phoneNumber: '+91 99999 99999',
            address: 'TR Sweet House Main Office',
            referralCode: 'TRSHADMIN',
            createdAt: new Date().toISOString()
          };
          localUsers.push(adminProfile);
          localStorage.setItem('trsh_users', JSON.stringify(localUsers));
        }
        return persistCurrentUser(adminProfile);
      }

      const localUsers = JSON.parse(localStorage.getItem('trsh_users') || '[]');
      const user = localUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!user) {
        throw new Error('Invalid credentials. Please try again.');
      }

      if (!user.passwordHash) {
        throw new Error('Please reset your password or register again.');
      }

      const passwordHash = await hashPassword(password);
      if (passwordHash !== user.passwordHash) {
        throw new Error('Invalid credentials. Please try again.');
      }

      return persistCurrentUser(user);
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseEnabled) {
      throw new Error('Google authentication is not configured for this environment.');
    }

    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    let profile = await dbService.getUserProfile(user.uid);
    if (!profile) {
      profile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split('@')[0],
        role: 'customer',
        phoneNumber: user.phoneNumber || '',
        address: '',
        referralCode: generateReferralCode(user.email),
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        wishlist: [],
        cart: [],
        addresses: [],
        orders: []
      };
      await dbService.saveUserProfile(user.uid, profile);
    }
    return persistCurrentUser(profile);
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseEnabled) {
        await signOut(auth);
      }
      localStorage.removeItem('trsh_session_user');
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    if (isFirebaseEnabled) {
      await sendPasswordResetEmail(auth, email);
    } else {
      console.log(`[AUTH MOCK] Sent password reset link to: ${email}`);
    }
    return true;
  };

  const updateProfile = async (profileData) => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const updated = await dbService.saveUserProfile(currentUser.uid, profileData);
      return persistCurrentUser({ ...currentUser, ...updated });
    } finally {
      setLoading(false);
    }
  };

  const value = {
    currentUser,
    loading,
    register,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    updateProfile
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
