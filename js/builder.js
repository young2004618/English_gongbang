import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { auth } from "./firebase-init.js";

// ==========================================
// 1. 상태 관리
// ==========================================
let currentStep = 1;
let selectedFormat = '학습지';
let selectedQuestions = []; 
let selectedDifficulties = []; 
let isSaved = false; // 중복 저장을 막기 위한 장치

let currentPage = 1;
const itemsPerPage = 10; 

const questions = Array.from({length: 25}, (_, i) => ({
    id: 101 + i,
    year: 2025,
    type: ['어법', '빈칸추론', '순서배열', '문장삽입'][i % 4],
    difficulty: ['하', '중', '상', '최상'][i % 4],
    errorRate: Math.floor(Math.random() * 60 + 20) + '%',
    content: `[테스트용 ${i+1}번 문제] 다음 지문을 읽고 물음에 답하시오. 실전 데이터가 들어오면 실제 영어 지문으로 변경됩니다.`
}));

let currentFilteredQuestions = [...questions];

// ==========================================
// 2. 기본 세팅 (로그인, 사이드바)
// ==========================================
try {
    onAuthStateChanged(auth, (user) => {
        if (!user) window.location.href = "login.html";
    });
} catch(e) {}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => signOut(auth).then(() => window.location.href = "login.html"));
}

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
// ★ 새로 추가된 보관함 저장 로직
// ==========================================
function saveExamToStorage() {
    // 임시 저장소(localStorage)에서 기존 보관함 데이터를 불러옵니다. 없으면 빈 배열.
    let savedExams = JSON.parse(localStorage.getItem('myExams')) || [];
    
    // 새로 만든 문제지 데이터 조립
    const newExam = {
        id: Date.now(), // 겹치지 않는 고유 시간값 부여
        title: `나만의 ${selectedFormat} (${new Date().toLocaleDateString()})`, // 예: 나만의 학습지 (2026. 5. 29.)
        format: selectedFormat,
        questionCount: selectedQuestions.length,
        date: new Date().toLocaleDateString(),
        questions: selectedQuestions
    };

    // 맨 앞에 새 문제지 추가 후 다시 저장
    savedExams.unshift(newExam);
    localStorage.setItem('myExams', JSON.stringify(savedExams));
}

// ==========================================
// 3. 단계 이동 로직
// ==========================================
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');

if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        if (currentStep === 2 && selectedQuestions.length === 0) {
            alert("문제를 하나 이상 선택해 주세요!");
            return;
        }
        
        // ★ 3단계에서 4단계로 넘어갈 때 딱 한 번만 저장하기!
        if (currentStep === 3 && !isSaved) {
            saveExamToStorage();
            isSaved = true; // 저장 완료 표시
        }
        
        if (currentStep < 4) {
            changeStep(currentStep + 1);
        } else {
            window.location.href = 'storage.html'; 
        }
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            if (currentStep === 4) isSaved = false; // 4단계에서 뒤로 돌아가면 다시 저장할 수 있게 리셋
            changeStep(currentStep - 1);
        }
    });
}

function changeStep(step) {
    document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));
    const targetStep = document.getElementById(`step-${step}`);
    if (targetStep) targetStep.classList.add('active');

    for (let i = 1; i <= 4; i++) {
        const indicator = document.getElementById(`step-${i}-indicator`);
        if (indicator) {
            indicator.className = i <= step 
                ? "px-4 py-2 rounded-xl bg-[#7E57C2] text-white flex items-center gap-2 transition-all shadow-sm"
                : "px-4 py-2 rounded-xl bg-gray-100 text-gray-400 flex items-center gap-2 transition-all";
        }
    }

    currentStep = step;
    if (prevBtn) prevBtn.classList.toggle('hidden', currentStep === 1);
    if (nextBtn) nextBtn.textContent = currentStep === 4 ? "완료" : (currentStep === 3 ? "최종 제작" : "다음 단계");

    if (step === 2) renderQuestionList();
    if (step === 3) renderOrderingList();
}

// ==========================================
// 4. 각 단계별 상세 로직 (기존과 동일)
// ==========================================
window.selectFormat = (format, element) => {
    selectedFormat = format;
    document.querySelectorAll('.format-card').forEach(c => c.classList.replace('border-[#7E57C2]', 'border-transparent'));
    if (element) element.classList.replace('border-transparent', 'border-[#7E57C2]');
};

window.toggleDifficulty = (btn, level) => {
    const index = selectedDifficulties.indexOf(level);
    if (index > -1) {
        selectedDifficulties.splice(index, 1);
        btn.className = "flex-1 py-1 text-xs border border-gray-200 bg-white text-gray-500 rounded-md hover:bg-[#F3E5F5] transition-colors";
    } else {
        selectedDifficulties.push(level);
        btn.className = "flex-1 py-1 text-xs border border-[#7E57C2] bg-[#7E57C2] text-white rounded-md transition-colors";
    }
};

const searchBtn = document.getElementById('searchBtn');
if (searchBtn) {
    searchBtn.addEventListener('click', () => {
        const yearInput = document.getElementById('yearSearch');
        const yearVal = yearInput ? yearInput.value.trim() : "";
        const typeCheckboxes = document.querySelectorAll('.type-checkbox:checked');
        const selectedTypes = Array.from(typeCheckboxes).map(cb => cb.value);

        currentFilteredQuestions = questions.filter(q => {
            if (yearVal && q.year.toString() !== yearVal) return false;
            if (selectedTypes.length > 0 && !selectedTypes.includes(q.type)) return false;
            if (selectedDifficulties.length > 0 && !selectedDifficulties.includes(q.difficulty)) return false;
            return true; 
        });
        
        currentPage = 1; 
        renderQuestionList();
    });
}

window.renderQuestionList = () => {
    const list = document.getElementById('questionList');
    const paginationControls = document.getElementById('paginationControls');
    const pageInfo = document.getElementById('pageInfo');
    const pagePrevBtn = document.getElementById('pagePrevBtn');
    const pageNextBtn = document.getElementById('pageNextBtn');
    
    if (!list) return; 
    
    if (currentFilteredQuestions.length === 0) {
        list.innerHTML = `<div class="p-10 text-center text-gray-400 bg-white border border-gray-100 rounded-2xl">조건에 맞는 문제가 없습니다. 필터를 변경해 보세요.</div>`;
        if (paginationControls) paginationControls.classList.replace('flex', 'hidden');
        return;
    }

    const totalPages = Math.ceil(currentFilteredQuestions.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedQuestions = currentFilteredQuestions.slice(startIndex, startIndex + itemsPerPage);

    list.innerHTML = paginatedQuestions.map(q => {
        const isSelected = selectedQuestions.find(sq => sq.id === q.id);
        return `
            <div class="p-5 bg-white border ${isSelected ? 'border-[#7E57C2]' : 'border-gray-100'} rounded-2xl flex justify-between items-center shadow-sm transition-all">
                <div class="flex-1">
                    <div class="flex gap-2 mb-2">
                        <span class="text-[10px] font-bold px-2 py-0.5 bg-gray-100 rounded text-gray-500">${q.year}년</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 bg-[#F3E5F5] rounded text-[#7E57C2]">${q.type}</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 bg-red-50 rounded text-red-500">오답률 ${q.errorRate}</span>
                    </div>
                    <p class="text-sm font-medium text-gray-700">${q.content}</p>
                </div>
                <button onclick="toggleQuestion(${q.id})" class="ml-4 px-4 py-2 rounded-xl text-xs font-bold transition-all ${isSelected ? 'bg-gray-100 text-gray-400' : 'bg-[#7E57C2] text-white hover:bg-[#673AB7]'}">
                    ${isSelected ? '담김' : '+ 담기'}
                </button>
            </div>
        `;
    }).join('');

    if (paginationControls) {
        if (totalPages > 1) {
            paginationControls.classList.replace('hidden', 'flex');
            if (pageInfo) pageInfo.innerHTML = `<span class="text-[#7E57C2]">${currentPage}</span> / ${totalPages}`;
            if (pagePrevBtn) pagePrevBtn.style.opacity = currentPage === 1 ? '0.3' : '1';
            if (pageNextBtn) pageNextBtn.style.opacity = currentPage === totalPages ? '0.3' : '1';
        } else {
            paginationControls.classList.replace('flex', 'hidden');
        }
    }
};

const pagePrevBtn = document.getElementById('pagePrevBtn');
const pageNextBtn = document.getElementById('pageNextBtn');
const step2Section = document.getElementById('step-2');

if (pagePrevBtn) pagePrevBtn.addEventListener('click', () => {
    if (currentPage > 1) { currentPage--; renderQuestionList(); if (step2Section) step2Section.scrollIntoView({ behavior: 'smooth' }); }
});

if (pageNextBtn) pageNextBtn.addEventListener('click', () => {
    if (currentPage < Math.ceil(currentFilteredQuestions.length / itemsPerPage)) { currentPage++; renderQuestionList(); if (step2Section) step2Section.scrollIntoView({ behavior: 'smooth' }); }
});

window.toggleQuestion = (id) => {
    const index = selectedQuestions.findIndex(q => q.id === id);
    if (index > -1) selectedQuestions.splice(index, 1);
    else selectedQuestions.push(questions.find(q => q.id === id));
    renderQuestionList(); 
};

window.renderOrderingList = () => {
    const list = document.getElementById('orderingList');
    if (!list) return; 
    if (selectedQuestions.length === 0) return list.innerHTML = "<p class='text-center text-gray-400 py-10'>선택된 문제가 없습니다.</p>";
    
    list.innerHTML = selectedQuestions.map((q, index) => `
        <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 transition-all duration-200"
             draggable="true" data-index="${index}" ondragstart="dragStart(event)" ondragover="dragOver(event)" ondragenter="dragEnter(event)" ondragleave="dragLeave(event)" ondrop="drop(event)" ondragend="dragEnd(event)">
            <div class="cursor-grab active:cursor-grabbing text-[#7E57C2] font-bold text-lg w-8 h-8 flex items-center justify-center hover:bg-[#F3E5F5] rounded-lg transition-colors" title="여기를 잡아끌어 순서를 변경하세요">${index + 1}</div>
            <div class="flex-1 text-sm text-gray-600 truncate">${q.content}</div>
            <div class="flex gap-1">
                <button onclick="moveQuestion(${index}, -1)" class="p-1 px-2 bg-white border rounded text-xs hover:bg-gray-200">▲</button>
                <button onclick="moveQuestion(${index}, 1)" class="p-1 px-2 bg-white border rounded text-xs hover:bg-gray-200">▼</button>
            </div>
        </div>
    `).join('');
};

window.moveQuestion = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= selectedQuestions.length) return;
    const temp = selectedQuestions[index];
    selectedQuestions[index] = selectedQuestions[newIndex];
    selectedQuestions[newIndex] = temp;
    renderOrderingList(); 
};

let dragStartIndex = null;
window.dragStart = (e) => { dragStartIndex = parseInt(e.currentTarget.getAttribute('data-index')); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => e.currentTarget.classList.add('opacity-40'), 0); };
window.dragOver = (e) => e.preventDefault();
window.dragEnter = (e) => { e.preventDefault(); if (parseInt(e.currentTarget.getAttribute('data-index')) !== dragStartIndex) e.currentTarget.classList.add('border-[#7E57C2]', 'bg-[#F3E5F5]'); };
window.dragLeave = (e) => e.currentTarget.classList.remove('border-[#7E57C2]', 'bg-[#F3E5F5]');
window.drop = (e) => {
    e.preventDefault();
    const dropIndex = parseInt(e.currentTarget.getAttribute('data-index'));
    e.currentTarget.classList.remove('border-[#7E57C2]', 'bg-[#F3E5F5]');
    if (dragStartIndex !== null && dragStartIndex !== dropIndex) {
        const draggedItem = selectedQuestions.splice(dragStartIndex, 1)[0];
        selectedQuestions.splice(dropIndex, 0, draggedItem);
        renderOrderingList();
    }
};
window.dragEnd = (e) => e.currentTarget.classList.remove('opacity-40');