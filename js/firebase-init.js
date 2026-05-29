// 구글 파이어베이스 시스템을 불러오는 코드입니다
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// ★ 중요: 아래의 내용 전체를 1단계 6번에서 메모장에 복사해 둔 본인의 코드로 덮어쓰기 하세요!
const firebaseConfig = {
    apiKey: "AIzaSyBrPEZ9pohA9p6BkkASgsnbxtpKIdJCuyc",
    authDomain: "english-gongbang.firebaseapp.com",
    projectId: "english-gongbang",
    storageBucket: "english-gongbang.firebasestorage.app",
    messagingSenderId: "150753133925",
    appId: "1:150753133925:web:ccdc3b91fac45f658d8d8c",
    measurementId: "G-7GYDFZ5WDX"
};

// 파이어베이스를 시작하고 로그인 기능을 외부에 쓸 수 있게 내보냅니다
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);