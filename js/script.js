
const firebaseConfig = {
    apiKey: "AIzaSyA6Qtj3f8givcmc_-O2_VdJ-sbcMoyksKI",
    authDomain: "the-webproject.firebaseapp.com",
    projectId: "the-webproject",
    storageBucket: "the-webproject.firebasestorage.app",
    messagingSenderId: "230041392157",
    appId: "1:230041392157:web:1c1da99650a486e12362f4",
    measurementId: "G-9DX0KJRDC4"
};

// Firebase başlat
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();


// ----------------- LOGIN -----------------
const loginForm = document.getElementById("login-form");
const errorMsg = document.getElementById("error-msg");

if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        errorMsg.textContent = "";

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        auth.signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                alert("Giriş Başarılı! Hoşgeldiniz " + userCredential.user.email);

                setTimeout(() => {
                    window.location.href = "mainPage.html";
                }, 3000);
            })
            .catch((error) => {
                console.error("Giriş hatası:", error);
                errorMsg.textContent = "Email veya Şifre hatalı!";
            });
    });
}


// ----------------- SIGNUP -----------------
const db = firebase.firestore();
const signupForm = document.getElementById("signup-form");
const signupErrorMsg = document.getElementById("signup-error-msg");

signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    signupErrorMsg.textContent = "";

    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;

    try {
        // 1️⃣ Kayıt oluştur
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const userId = userCredential.user.uid;

        // 2️⃣ Otomatik kullanıcı adı
        const usersSnapshot = await db.collection("users").get();
        const userCount = usersSnapshot.size + 1;
        const username = "user" + userCount;

        // 3️⃣ Firestore’a kaydet
        await db.collection("users").doc(userId).set({
            username: username,
            email: email,
            bio: "",
            profilePicture: "",
            role: "user",
            lastActive: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert("Kayıt başarılı! Kullanıcı adınız: " + username);
        signupForm.reset();

    } catch (error) {
        console.error(error);
        signupErrorMsg.textContent = "Kayıt sırasında hata: " + error.message;
    }
});




const quickBtn = document.getElementById("quick-login-btn");
if (quickBtn) {
    quickBtn.addEventListener("click", (e) => {
        const testEmail = "mert@gmail.com";
        const testPassword = "123456";

        auth.signInWithEmailAndPassword(testEmail, testPassword)
            .then((userCredential) => {
                console.log("Hızlı giriş başarılı:", userCredential.user.email);
                setTimeout(() => {
                    window.location.href = "mainPage.html";
                }, 1000);
            })
            .catch((err) => {
                console.error("Hızlı giriş hatası:", err);
                if (errorMsg) errorMsg.textContent = "Hızlı giriş başarısız: " + err.message;
            });
    });
}


