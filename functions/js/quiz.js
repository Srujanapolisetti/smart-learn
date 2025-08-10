import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
  child,
  set
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCW9iF0j5aA5-oSsj4-d4N13KxW8bRCKN8",
  authDomain: "smartlearn-7503f.firebaseapp.com",
  databaseURL: "https://smartlearn-7503f-default-rtdb.firebaseio.com",
  projectId: "smartlearn-7503f",
  storageBucket: "smartlearn-7503f.appspot.com",
  messagingSenderId: "1004234602736",
  appId: "1:1004234602736:web:abdc00d40a2402ab8b2a35",
  measurementId: "G-LP2VSC3XXZ"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const dbRef = ref(db);

const quizContainer = document.getElementById("quizContainer");
const resultContainer = document.getElementById("resultContainer");
const submitBtn = document.getElementById("submitBtn");
const timerElement = document.getElementById("timer");

let selectedAnswers = {};
let correctAnswers = {};
let timerInterval = null;

// Start timer
function startTimer(duration) {
  let remaining = duration;
  timerInterval = setInterval(() => {
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    timerElement.textContent = `⏱ Time: ${mins}:${secs.toString().padStart(2, '0')}`;
    if (--remaining < 0) {
      clearInterval(timerInterval);
      submitQuiz();
    }
  }, 1000);
}

// Save selected answer
window.saveAnswer = function (qid, ans) {
  selectedAnswers[qid] = ans;
};

// Submit quiz
function submitQuiz() {
  clearInterval(timerInterval);
  let score = 0;
  const total = Object.keys(correctAnswers).length;

  Object.keys(correctAnswers).forEach(qid => {
    if (selectedAnswers[qid] === correctAnswers[qid]) {
      score++;
    }
  });

  resultContainer.innerHTML = `<h3>✅ You scored ${score} / ${total}</h3>`;
  submitBtn.disabled = true;

  // Mark progress for demo user
  const progressRef = ref(db, "progress/defaultUser/Java");
  set(progressRef, true);
}

// Load quiz from Firebase
function loadQuiz() {
  get(child(dbRef, "quizzes/quiz1")).then((snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const questions = data.questions || {};
      const duration = parseInt(data.duration || 30) * 60;
      startTimer(duration);

      quizContainer.innerHTML = "";

      Object.keys(questions).forEach((qid, idx) => {
        const q = questions[qid];
        correctAnswers[qid] = q.answer;

        const div = document.createElement("div");
        div.classList.add("question");

        div.innerHTML = `
          <h3>Q${idx + 1}: ${q.question}</h3>
          <div class="options">
            ${Object.entries(q.options).map(([key, val]) => `
              <label>
                <input type="radio" name="${qid}" value="${key}" onchange="saveAnswer('${qid}', '${key}')">
                ${key}. ${val}
              </label>
            `).join("")}
          </div>
        `;

        quizContainer.appendChild(div);
      });
    } else {
      quizContainer.innerHTML = "<p>❌ Quiz not found in database.</p>";
    }
  }).catch((error) => {
    quizContainer.innerHTML = "<p>Error loading quiz.</p>";
    console.error("Firebase Error:", error);
  });
}

submitBtn.addEventListener("click", submitQuiz);
loadQuiz();
