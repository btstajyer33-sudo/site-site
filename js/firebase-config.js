// Firebase yapılandırması
const firebaseConfig = {
    apiKey: "AIzaSyA6Qtj3f8givcmc_-O2_VdJ-sbcMoyksKI",
    authDomain: "the-webproject.firebaseapp.com",
    projectId: "the-webproject",
    storageBucket: "the-webproject.firebasestorage.app",
    messagingSenderId: "230041392157",
    appId: "1:230041392157:web:1c1da99650a486e12362f4",
    measurementId: "G-9DX0KJRDC4"
};

// Firebase'i başlat
firebase.initializeApp(firebaseConfig);

// Auth ve Firestore referanslarını dışa aktar
const auth = firebase.auth();
const db = firebase.firestore();

export { auth, db };
