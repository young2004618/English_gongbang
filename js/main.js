import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { auth } from "./firebase-init.js";

// 1. 사이드바 접기/펴기 기능 (무조건 1순위로 실행되어 에러를 방어합니다)
const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('mainContent');
const toggleArrow = document.getElementById('toggleArrow');

let isCollapsed = false;

if (toggleSidebarBtn) {
    toggleSidebarBtn.addEventListener('click', () => {
        isCollapsed = !isCollapsed;
        
        if (isCollapsed) {
            // 강제로 접기 클래스 주입
            sidebar.className = "w-16 bg-white border-r border-gray-200 h-screen fixed top-0 left-0 flex flex-col justify-between z-40 sidebar-transition collapsed";
            mainContent.className = "ml-16 sidebar-transition block min-h-screen";
            toggleArrow.textContent = "▶";
        } else {
            // 강제로 펼치기 클래스 주입
            sidebar.className = "w-64 bg-white border-r border-gray-200 h-screen fixed top-0 left-0 flex flex-col justify-between z-40 sidebar-transition";
            mainContent.className = "ml-64 sidebar-transition block min-h-screen";
            toggleArrow.textContent = "◀";
        }
    });
}

// 2. 로그인 감시 (혹시 에러가 나도 위 접기 기능에는 영향을 주지 않도록 try-catch로 감쌌습니다)
try {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            const userNameEl = document.getElementById('userName');
            const welcomeNameEl = document.getElementById('welcomeName');
            if (userNameEl) userNameEl.textContent = `${user.displayName}님`;
            if (welcomeNameEl) welcomeNameEl.textContent = user.displayName;
        } else {
            window.location.href = "login.html";
        }
    });
} catch (error) {
    console.error("로그인 연동 에러:", error);
}

// 3. 로그아웃 기능
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        signOut(auth).then(() => {
            alert("로그아웃 되었습니다.");
            window.location.href = "login.html";
        });
    });
}