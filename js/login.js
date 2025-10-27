import { auth, db } from "./firebase-config.js";

// ----------------- GİRİŞ -----------------
const loginForm = document.getElementById("login-form");
const errorMsg = document.getElementById("error-msg");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        errorMsg.textContent = "";

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;
            alert("Giriş Başarılı! Hoşgeldiniz " + user.email);

            // Giriş başarılıysa ana sayfaya yönlendir
            setTimeout(() => {
                window.location.href = "mainPage.html";
            }, 1500);

        } catch (error) {
            console.error(error);
            errorMsg.textContent = "Email veya şifre hatalı!";
        }
    });
}

// ----------------- KAYIT -----------------
const signupForm = document.getElementById("signup-form");
const signupErrorMsg = document.getElementById("signup-error-msg");

if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        signupErrorMsg.textContent = "";

        const email = document.getElementById("signup-email").value;
        const password = document.getElementById("signup-password").value;

        try {
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const userId = userCredential.user.uid;

            // Otomatik kullanıcı adı oluştur
            const usersSnapshot = await db.collection("users").get();
            const userCount = usersSnapshot.size + 1;
            const username = "user" + userCount;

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
}
