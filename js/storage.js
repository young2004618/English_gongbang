import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { auth } from "./firebase-init.js";

// 로그인 체크
try {
    onAuthStateChanged(auth, (user) => {
        if (!user) window.location.href = "login.html";
    });
} catch(e) {}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => signOut(auth).then(() => window.location.href = "login.html"));
}

// 사이드바 접기 기능
const sidebar = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
const toggleArrow = document.getElementById('toggleArrow');
const mainContent = document.getElementById('mainContent');

if (toggleSidebarBtn && sidebar && mainContent) {
    toggleSidebarBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('ml-64');
        mainContent.classList.toggle('ml-16');
        if (toggleArrow) toggleArrow.textContent = sidebar.classList.contains('collapsed') ? '▶' : '◀';
    });
}

// ==========================================
// ★ 임시 저장소(localStorage)에서 학습지 불러와서 그리기
// ==========================================
window.onload = () => {
    const storageGrid = document.getElementById('storageGrid');
    if (!storageGrid) return;

    // 저장소에서 꺼내기 (없으면 빈 배열)
    const savedExams = JSON.parse(localStorage.getItem('myExams')) || [];

    // 저장된 문제지가 없을 때의 화면
    if (savedExams.length === 0) {
        storageGrid.innerHTML = `
            <div class="col-span-full flex flex-col items-center justify-center py-32 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <span class="text-6xl mb-4 grayscale opacity-30">🗂️</span>
                <h3 class="text-lg font-bold text-gray-700 mb-2">보관된 문제지가 없습니다</h3>
                <p class="text-sm text-gray-400">오른쪽 위 버튼을 눌러 새로운 문제지를 만들어보세요!</p>
            </div>
        `;
        return;
    }

    // 저장된 문제지가 있을 때 (카드 형태로 그리기)
    storageGrid.innerHTML = savedExams.map(exam => `
        <div class="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-[#7E57C2] transition-all flex flex-col">
            <div class="flex justify-between items-start mb-4">
                <span class="px-3 py-1 bg-[#F3E5F5] text-[#7E57C2] text-[10px] font-bold rounded-lg">${exam.format}</span>
                <span class="text-[10px] text-gray-400 font-bold">${exam.date}</span>
            </div>
            <h3 class="font-bold text-lg text-gray-800 mb-2 truncate" title="${exam.title}">${exam.title}</h3>
            <p class="text-sm text-gray-500 mb-6 font-medium">총 <span class="text-[#7E57C2] font-bold">${exam.questionCount}</span>문항</p>
            
            <div class="mt-auto flex gap-2">
                <button class="flex-1 py-2.5 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors">📄 PDF 보기</button>
                <button onclick="deleteExam(${exam.id})" class="p-2.5 px-4 bg-red-50 text-red-400 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors" title="삭제하기">삭제</button>
            </div>
        </div>
    `).join('');
};

// ==========================================
// ★ 문제지 삭제 기능
// ==========================================
window.deleteExam = (id) => {
    if (!confirm('이 문제지를 정말 삭제하시겠습니까?')) return;
    
    let savedExams = JSON.parse(localStorage.getItem('myExams')) || [];
    // 클릭한 id와 다른 것들만 남겨서 다시 저장 (삭제 효과)
    savedExams = savedExams.filter(exam => exam.id !== id);
    localStorage.setItem('myExams', JSON.stringify(savedExams));
    
    // 삭제 후 화면 즉시 새로고침
    window.location.reload(); 
};