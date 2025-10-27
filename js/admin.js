import { auth, db } from "./firebase-config.js";

// Navbar elemanları
const navProfilePic = document.getElementById("nav-profile-pic");
const navUsername = document.getElementById("nav-username");
const logoutBtn = document.getElementById("logout-btn");
const navMainBtn = document.getElementById("nav-main-btn");
const profileBtn = document.getElementById("profile-btn");

// Dropdown
const dropdownBtn = document.getElementById("dropdown-btn");
const dropdownContent = document.getElementById("dropdown-content");
dropdownBtn.addEventListener("click", () => {
    dropdownContent.style.display = dropdownContent.style.display === "flex" ? "none" : "flex";
});
window.addEventListener("click", (e) => {
    if (!dropdownBtn.contains(e.target) && !dropdownContent.contains(e.target)) {
        dropdownContent.style.display = "none";
    }
});

// Navbar butonları
logoutBtn.addEventListener("click", async () => {
    await db.collection("users").doc(auth.currentUser.uid).update({
        lastActive: firebase.firestore.FieldValue.serverTimestamp(),
        online: false
    });
    await auth.signOut();
    window.location.href = "login.html";
});
navMainBtn.addEventListener("click", () => window.location.href = "mainPage.html");
profileBtn.addEventListener("click", () => window.location.href = "profile.html");

// Auth kontrol ve admin doğrulama
auth.onAuthStateChanged(async (user) => {
    if (!user) { window.location.href = "login.html"; return; }
    const userDoc = await db.collection("users").doc(user.uid).get();
    if (!userDoc.exists || userDoc.data().role !== "admin") {
        alert("Bu sayfaya erişim yetkiniz yok!");
        window.location.href = "mainPage.html";
        return;
    }
    navUsername.textContent = userDoc.data().username;
    navProfilePic.src = userDoc.data().profilePicture || "assets/default-profile.png";

    // Kullanıcının online durumunu güncelle
    await db.collection("users").doc(user.uid).update({ online: true });

    // Kullanıcı tablosunu realtime olarak yükle
    db.collection("users").onSnapshot(snapshot => {
        const tbody = document.querySelector("#users-table tbody");
        tbody.innerHTML = "";
        snapshot.forEach(doc => {
            const data = doc.data();
            const tr = document.createElement("tr");
            tr.innerHTML = `
        <td>${data.username}</td>
        <td>${data.email}</td>
        <td>${data.role}</td>
        <td>${data.online ? "Çevrimiçi" : "Çevrimdışı"}</td>
        <td>${data.lastActive ? new Date(data.lastActive.seconds * 1000).toLocaleString() : ""}</td>
        <td><button class="edit-btn" data-id="${doc.id}">Düzenle</button></td>
      `;
            tbody.appendChild(tr);
        });
        document.querySelectorAll(".edit-btn").forEach(btn => {
            btn.addEventListener("click", () => openUserModal(btn.dataset.id));
        });
    });
});

// Modal
const modal = document.getElementById("user-modal");
const modalClose = document.getElementById("modal-close");
const modalUsername = document.getElementById("modal-username");
const modalBio = document.getElementById("modal-bio");
const modalProfileUrl = document.getElementById("modal-profile-url");
const modalRole = document.getElementById("modal-role");
const modalSave = document.getElementById("modal-save");
let currentEditId = null;

function openUserModal(userId) {
    currentEditId = userId;
    modal.style.display = "block";
    loadModalData(userId);
}

modalClose.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });

async function loadModalData(userId) {
    const doc = await db.collection("users").doc(userId).get();
    if (doc.exists) {
        const data = doc.data();
        modalUsername.value = data.username;
        modalBio.value = data.bio;
        modalProfileUrl.value = data.profilePicture;
        modalRole.value = data.role;
    }
}

// Kaydet
modalSave.addEventListener("click", async () => {
    if (!currentEditId) return;
    await db.collection("users").doc(currentEditId).update({
        username: modalUsername.value.trim(),
        bio: modalBio.value.trim(),
        profilePicture: modalProfileUrl.value.trim(),
        role: modalRole.value
    });
    modal.style.display = "none";
});
