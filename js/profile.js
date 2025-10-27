import { auth, db } from "./firebase-config.js";

// Form ve inputlar
const profileForm = document.getElementById("profile-form");
const profileMsg = document.getElementById("profile-msg");
const usernameInput = document.getElementById("username");
const emailDisplay = document.getElementById("email-display");
const profilePic = document.getElementById("profile-picture");
const bioInput = document.getElementById("bio");
const profileUrlInput = document.getElementById("profile-url");
const newPasswordInput = document.getElementById("new-password");

// Navbar elemanları
const navProfilePic = document.getElementById("nav-profile-pic");
const navUsername = document.getElementById("nav-username");
const logoutBtn = document.getElementById("logout-btn");
const navMainBtn = document.getElementById("nav-main-btn");

// Kullanıcı durumu
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {
        const userDoc = await db.collection("users").doc(user.uid).get();
        if (userDoc.exists) {
            const data = userDoc.data();

            // Profil alanlarını doldur
            usernameInput.value = data.username || "";
            emailDisplay.textContent = user.email;
            bioInput.value = data.bio || "";
            profileUrlInput.value = data.profilePicture || "";
            profilePic.src = data.profilePicture || "assets/default-profile.png";

            // Navbar güncelle
            navProfilePic.src = data.profilePicture || "assets/default-profile.png";
            navUsername.textContent = data.username || user.email;
        }
    } catch (error) {
        console.error("Profil verileri alınamadı:", error);
    }
});

// Profil güncelleme
profileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    profileMsg.textContent = "";

    const user = auth.currentUser;
    if (!user) return;

    const newUsername = usernameInput.value.trim();
    const newBio = bioInput.value.trim();
    const newProfileUrl = profileUrlInput.value.trim();
    const newPassword = newPasswordInput.value;

    try {
        await db.collection("users").doc(user.uid).update({
            username: newUsername,
            bio: newBio,
            profilePicture: newProfileUrl
        });

        if (newPassword) {
            await user.updatePassword(newPassword);
        }

        profilePic.src = newProfileUrl || "assets/default-profile.png";
        navProfilePic.src = newProfileUrl || "assets/default-profile.png";
        navUsername.textContent = newUsername;
        profileMsg.textContent = "Profiliniz başarıyla güncellendi!";
        newPasswordInput.value = "";

    } catch (error) {
        console.error(error);
        if (error.code === "auth/requires-recent-login") {
            profileMsg.textContent = "Şifre güncellemek için tekrar giriş yapın.";
        } else {
            profileMsg.textContent = "Güncelleme sırasında hata: " + error.message;
        }
    }
});

// Navbar butonları
logoutBtn.addEventListener("click", async () => {
    await auth.signOut();
    window.location.href = "login.html";
});

navMainBtn.addEventListener("click", () => {
    window.location.href = "mainPage.html";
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
