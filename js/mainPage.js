import { auth, db } from "./firebase-config.js";

// Navbar elemanlarını seçiyoruz
const usernameDisplay = document.getElementById("username-display");
const roleDisplay = document.getElementById("role-display");
const profilePic = document.getElementById("profile-pic");
const welcomeName = document.getElementById("welcome-name");
const logoutBtn = document.getElementById("logout-btn");
const profileBtn = document.getElementById("profile-btn");

// Kullanıcı durumunu dinle
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        // Giriş yapılmamışsa login sayfasına yönlendir
        window.location.href = "login.html";
        return;
    }

    try {
        const userDoc = await db.collection("users").doc(user.uid).get();

        if (userDoc.exists) {
            const data = userDoc.data();
            usernameDisplay.textContent = data.username || "Bilinmiyor";
            roleDisplay.textContent = data.role || "user";
            profilePic.src = data.profilePicture || "assets/default-profile.png";
            welcomeName.textContent = data.username || user.email;
        }

        // Kullanıcının son aktif zamanını güncelle
        await db.collection("users").doc(user.uid).update({
            lastActive: firebase.firestore.FieldValue.serverTimestamp()
        });

    } catch (error) {
        console.error("Kullanıcı bilgileri alınamadı:", error);
    }
});

// Profil sayfasına git
profileBtn.addEventListener("click", () => {
    window.location.href = "profile.html";
});

// Çıkış yap
logoutBtn.addEventListener("click", async () => {
    await auth.signOut();
    window.location.href = "login.html";
});

// Dropdown aç/kapat
const dropdownBtn = document.getElementById("dropdown-btn");
const dropdownContent = document.getElementById("dropdown-content");

dropdownBtn.addEventListener("click", () => {
    dropdownContent.style.display = dropdownContent.style.display === "flex" ? "none" : "flex";
});

// Sayfa dışında bir yere tıklayınca kapat
window.addEventListener("click", (e) => {
    if (!dropdownBtn.contains(e.target) && !dropdownContent.contains(e.target)) {
        dropdownContent.style.display = "none";
    }
});
