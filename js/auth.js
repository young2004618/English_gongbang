import { signInWithPopup, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { auth } from "./firebase-init.js"; // 방금 만든 설정 파일과 연결합니다

const provider = new GoogleAuthProvider();

// 화면에 있는 구글 버튼을 찾습니다
const googleBtn = document.getElementById('googleLoginBtn');

// 버튼을 누르면 구글 로그인 팝업창을 띄웁니다
if (googleBtn) {
    googleBtn.addEventListener('click', () => {
        signInWithPopup(auth, provider)
            .then((result) => {
                // 로그인에 성공하면 브라우저 콘솔창에 유저 정보를 띄우고 알림을 보냅니다
                console.log("로그인 성공 유저:", result.user);
                alert(`${result.user.displayName}님, 영어공방에 오신 것을 환영합니다!`);
                
                
                // [MVP 다음 단계] 성공 시 문제 선택 페이지(index.html)로 이동하게 만들 예정입니다
                window.location.href = "index.html"; 
            })
            .catch((error) => {
                console.error("로그인 실패 원인:", error);
                alert("로그인에 실패했습니다. 다시 시도해 주세요.");
            });
    });
}