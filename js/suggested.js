// ✅ Firebase Config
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

const app = firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let selectedCourse = "";
let currentTopic = "";
let currentSummary = "";
const userId = "defaultUser"; // You can replace with actual auth userId

window.onload = () => {
  const topicList = document.getElementById("topicList");
  const videoDiv = document.getElementById("videoContainer");
  const summaryDiv = document.getElementById("summaryContent");
  const topicTitle = document.getElementById("topicTitle");
  const progressStatus = document.getElementById("progressStatus");
  const welcomeBox = document.getElementById("welcomeBox");
  const courseSection = document.getElementById("courseSection");

  window.selectCourse = function (course) {
    selectedCourse = course;
    welcomeBox.style.display = "none";
    courseSection.style.display = "block";
    loadTopics();
  };

  function loadTopics() {
    const courseRef = db.ref("courses/" + selectedCourse);
    courseRef.get().then((snapshot) => {
      topicList.innerHTML = "";
      if (snapshot.exists()) {
        const topics = snapshot.val();
        for (let topic in topics) {
          const btn = document.createElement("button");
          btn.className = "topic-btn";
          btn.textContent = topic;
          btn.onclick = () => loadContent(topic, topics[topic]);
          topicList.appendChild(btn);
        }
      } else {
        topicList.innerHTML = "<li>No topics found.</li>";
      }
    });
  }

  function loadContent(topic, data) {
    currentTopic = topic;
    currentSummary = data.summary || "No summary available.";
    topicTitle.textContent = topic;
    videoDiv.innerHTML = `<iframe src="${data.video}" allowfullscreen></iframe>`;
    summaryDiv.innerHTML = "";
    progressStatus.innerText = "";
    checkIfCompleted();
  }

  window.summarizeText = function () {
    summaryDiv.innerText = "🧠 Summary:\n\n" + currentSummary;
  };

  window.markCompleted = function () {
    const progressRef = db.ref(`progress/${userId}/${selectedCourse}/${currentTopic}`);
    progressRef.set(true).then(() => {
      progressStatus.innerText = "✅ Marked as completed!";
      updateProgress();
    });
  };

  function checkIfCompleted() {
    const progressRef = db.ref(`progress/${userId}/${selectedCourse}/${currentTopic}`);
    progressRef.get().then((snap) => {
      if (snap.exists()) {
        progressStatus.innerText = "✅ You have completed this topic.";
      }
    });
  }

  function updateProgress() {
    const allTopicsRef = db.ref(`courses/${selectedCourse}`);
    const completedRef = db.ref(`progress/${userId}/${selectedCourse}`);

    Promise.all([allTopicsRef.get(), completedRef.get()]).then(([all, done]) => {
      if (all.exists()) {
        const total = Object.keys(all.val()).length;
        const completed = done.exists() ? Object.keys(done.val()).length : 0;
        const percent = Math.round((completed / total) * 100);
        progressStatus.innerText += ` | Progress: ${percent}%`;
      }
    });
  }
async function loadNextVideo(userId) {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  const videoContainer = document.getElementById("nextVideo");

  if (userSnap.exists()) {
    const progress = userSnap.data().progress || {};
    const currentCourse = Object.keys(progress)[0]; // for now take first course

    if (currentCourse && courseVideos[currentCourse]) {
      const courseData = progress[currentCourse];
      let nextIndex = courseData.currentTopic || 0;

      if (nextIndex >= courseData.totalTopics) {
        videoContainer.innerHTML = `<p>🎉 You completed ${currentCourse}!</p>`;
      } else {
        videoContainer.innerHTML = `
          <h3>Continue Learning: ${currentCourse}</h3>
          <iframe src="${courseVideos[currentCourse][nextIndex]}" allowfullscreen></iframe>
          <br><br>
          <button onclick="goToNextVideo('${currentCourse}')">✅ Mark Complete & Next</button>
        `;
      }
    } else {
      videoContainer.innerHTML = `<p>No course progress found yet.</p>`;
    }
  } else {
    videoContainer.innerHTML = `<p>No progress data available.</p>`;
  }
}

    // 🔊 Text-to-Speech for summary
  window.speakSummary = function () {
    const summaryText = document.getElementById("summaryContent").innerText;
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(summaryText);
      utterance.lang = 'en-US';
      utterance.pitch = 1;
      utterance.rate = 1;
      speechSynthesis.cancel(); // Stop any previous
      speechSynthesis.speak(utterance);
    } else {
      alert("Sorry, your browser doesn't support speech synthesis.");
    }
  };

};






















