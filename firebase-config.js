// Konfigurasi Firebase Anda
// Ganti nilai di bawah ini dengan konfigurasi dari Firebase Console Anda:
// Firebase Console -> Project Settings -> General -> Your apps -> Web app
const firebaseConfig = {
    apiKey: "AIzaSyA3lL6s0BfLcv3EF_FVkF5aA7xu6dJ27PU",
    authDomain: "octo-portofolio.firebaseapp.com",
    projectId: "octo-portofolio",
    storageBucket: "octo-portofolio.firebasestorage.app",
    messagingSenderId: "388240326238",
    appId: "1:388240326238:web:e04c65b9bdf03574a03ecf",
    measurementId: "G-4HTKWSWRMZ"
};

// Inisialisasi Firebase App
firebase.initializeApp(firebaseConfig);

// Instance Auth & Firestore
const auth = firebase.auth();
const db = firebase.firestore();
