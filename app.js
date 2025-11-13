// Dashboard functionality and section management - FINAL PROJECT VERSION
let currentSection = "notes"
// NOTE: baseApiUrl is now a global variable defined in auth.js.
let activeQuizData = null; // Store the current quiz structure from the backend
let quizAnswers = []; // Store the user's answers for submission
let currentQuestionIndex = 0;

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("authToken")) {
    // If already logged in, call the global setupDashboard
    window.setupDashboard() 
  }
})

// === AUTH AND API UTILITY FUNCTIONS ===

function getAuthHeaders(includeContentType = true) {
    const token = localStorage.getItem("authToken");
    const headers = {
        'Authorization': `Bearer ${token}`
    };
    if (includeContentType) {
        // Note: Content-Type for JSON only. FormData should NOT specify Content-Type.
        headers['Content-Type'] = 'application/json';
    }
    return headers;
}

async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: getAuthHeaders(),
    };

    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        // Uses global baseApiUrl defined in auth.js
        // Check if baseApiUrl exists globally (defined in auth.js)
        if (typeof baseApiUrl === 'undefined') {
            throw new Error("baseApiUrl is undefined. Check auth.js loading order and scope.");
        }
        console.log(`[API] Calling: ${baseApiUrl}/${endpoint} (${method})`); // Added for debug
        const response = await fetch(`${baseApiUrl}/${endpoint}`, options); 

        if (response.status === 401) {
            if (typeof window.showToast === 'function') window.showToast("Session expired. Please log in again.", "error");
            if (typeof window.logout === 'function') window.logout(); 
            return;
        }

        if (!response.ok) {
            const errorData = await response.json();
            console.error(`[API] Failed (Status ${response.status}) ${endpoint}:`, errorData); // Added for debug
            throw new Error(errorData.detail || `API call failed: ${response.statusText}`);
        }

        return response.json();
    } catch (error) {
        console.error(`[API Error] ${endpoint}:`, error);
        if (typeof window.showToast === 'function') window.showToast(error.message || "A network error occurred. Check backend server.", "error");
        return null;
    }
}

async function uploadFileToApi(file) {
    console.log(`[UPLOAD] Preparing to upload file: ${file.name} (Type: ${file.type}, Size: ${file.size} bytes)`); // Added detailed debug info

    const formData = new FormData();
    // CRITICAL FIX: Ensure 'file' variable is a valid File object and is correctly appended
    if (!(file instanceof File)) {
        console.error("[UPLOAD ERROR] Input is not a File object:", file);
        if (typeof window.showToast === 'function') window.showToast("Invalid file detected.", "error");
        throw new Error("Invalid file type provided for upload.");
    }
    formData.append("file", file); 

    try {
        // Check if baseApiUrl exists globally (defined in auth.js)
        if (typeof baseApiUrl === 'undefined') {
            throw new Error("baseApiUrl is undefined. Check auth.js loading order and scope.");
        }
        
        const token = localStorage.getItem("authToken");
        
        console.log(`[UPLOAD] Sending request to: ${baseApiUrl}/upload`); // Log URL before fetch

        const response = await fetch(`${baseApiUrl}/upload`, {
            method: 'POST',
            headers: {
                // IMPORTANT: Do NOT set Content-Type for FormData
                'Authorization': `Bearer ${token}`
            }, 
            body: formData,
        });
        
        console.log(`[UPLOAD] Response status: ${response.status}`); // Added for debug

        if (response.status === 401) {
             if (typeof window.showToast === 'function') window.showToast("Authentication failed during upload. Please log in.", "error");
             if (typeof window.logout === 'function') window.logout();
             return;
        }
        
        if (!response.ok) {
            // Handle non-JSON responses gracefully (e.g., if server returns plain text error)
            const text = await response.text();
            let errorDetail = text;
            try {
                const errorData = JSON.parse(text);
                errorDetail = errorData.detail || text;
            } catch (e) {
                // response body was not json, use plain text
            }
            console.error(`[UPLOAD] Failed (Status ${response.status}):`, errorDetail); // Added for debug
            throw new Error(`Upload failed: ${errorDetail}`);
        }

        const data = await response.json();
        console.log("[UPLOAD] Success data:", data); // Log success payload
        return data;

    } catch (error) {
        console.error("Upload Error (Fetch failed/Network issue):", error);
        if (typeof window.showToast === 'function') window.showToast(error.message || "A network error occurred.", "error");
        throw error;
    }
}


// =======================================================
// === CORE DASHBOARD SETUP (Made Global for auth.js access) ===
// =======================================================

// This must be global so auth.js can call it immediately after login
window.setupDashboard = function() {
  setupNavigation()
  setupTheme()
  setupLogout()
  setupUploadNotes()
  setupFlashcards()
  setupQuizzes()
  setupPlanner()
  setupChat()
  setupResponsive()
  setupAnalytics()
}

// ===== NAVIGATION (UNCHANGED) =====
function setupNavigation() {
  const navItems = document.querySelectorAll(".nav-item")
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const section = item.dataset.section
      switchSection(section)
    })
  })
}

function switchSection(section) {
  document.querySelectorAll(".content-section").forEach((s) => {
    s.classList.remove("active")
  })
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active")
  })
  document.getElementById(section + "-section").classList.add("active")
  document.querySelector(`[data-section="${section}"]`).classList.add("active")
  document.querySelector(".sidebar").classList.remove("open")
  currentSection = section
}

// ===== THEME (UNCHANGED) =====
function setupTheme() {
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) { setTimeout(setupTheme, 100); return; }

  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.classList.toggle("dark-mode", savedTheme === "dark");
  themeToggle.textContent = savedTheme === "dark" ? "🌙" : "☀";

  themeToggle.replaceWith(themeToggle.cloneNode(true));
  const newToggle = document.getElementById("theme-toggle");

  newToggle.addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    newToggle.textContent = isDark ? "🌙" : "☀";
  });
}

// ===== LOGOUT (Calls global logout defined in auth.js) =====
function setupLogout() {
  document.getElementById("logout-btn").addEventListener("click", () => {
    // FIX: Replaced confirm() with direct call to avoid blocking
    console.log("[LOGOUT] User initiated logout.");
    if (typeof window.logout === 'function') window.logout();
  })
}

// ===== UPLOAD NOTES (FIXED dynamic HTML calls) =====
function setupUploadNotes() {
  const fileUpload = document.getElementById("file-upload")
  const filesContainer = document.querySelector(".files-container")

  fileUpload.addEventListener("change", (e) => {
    const files = Array.from(e.target.files)

    files.forEach((file) => {
      uploadFileToApi(file).then((data) => {
        if (data) {
          addFileToList(file.name, filesContainer)
          if (typeof window.showToast === 'function') window.showToast(`${file.name} sent for analysis. Topics added: ${data.topics_added}`, "success");
        }
      }).catch((error) => {
        // Log the catch specifically for file upload attempts
        console.error("[UPLOAD NOTES] File upload attempt failed:", error); 
      });
    })
    fileUpload.value = ""
  })

  const uploadBox = document.querySelector(".upload-box")
  uploadBox.addEventListener("dragover", (e) => {
    e.preventDefault()
    uploadBox.style.borderColor = "var(--accent-primary)"
  })
  uploadBox.addEventListener("dragleave", () => {
    uploadBox.style.borderColor = "var(--border-color)"
  })
  uploadBox.addEventListener("drop", (e) => {
    e.preventDefault()
    uploadBox.style.borderColor = "var(--border-color)"
    fileUpload.files = e.dataTransfer.files
    const event = new Event("change", { bubbles: true })
    fileUpload.dispatchEvent(event)
  })
}

function addFileToList(filename, container) {
  const fileItem = document.createElement("div")
  fileItem.className = "file-item"
  fileItem.innerHTML = `
        <div>
            <div class="file-item-name">📄 ${filename}</div>
            <div class="file-item-time">${new Date().toLocaleString()}</div>
        </div>
        <button onclick="window.deleteFileItem(this)" style="background: var(--error); color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">Remove</button>
    `
  container.appendChild(fileItem)
}

// Helper functions that must be global because they are used in HTML onclick attributes
window.deleteFileItem = function(element) {
    element.closest('.file-item').remove();
    if (typeof window.showToast === 'function') window.showToast("File removed.", "success");
}
window.editFlashcard = function(element) {
    if (typeof window.showToast === 'function') window.showToast("Edit mode opened (functionality pending)", "success");
}

// ===== FLASHCARDS (CORRECTED onclick attribute) =====
function setupFlashcards() {
    const generateBtn = document.getElementById("generate-flashcards-btn");

    generateBtn.addEventListener("click", () => {
        const container = document.getElementById("flashcards-container");
        container.innerHTML = '<p style="text-align: center;">Generating flashcards using AI...</p>';

        apiCall("flashcards/generate", 'POST', {}).then((data) => {
            if (data && data.cards) {
                loadFlashcards(data.cards);
                if (typeof window.showToast === 'function') window.showToast(`Generated ${data.cards.length} flashcards successfully.`, "success");
            } else if (data) {
                container.innerHTML = `<p style="text-align: center;">${data.status || "No flashcards found in memory."}</p>`;
                if (typeof window.showToast === 'function') window.showToast("No flashcards were generated.", "error");
            }
        });
    });
}

function loadFlashcards(flashcards) {
    const container = document.getElementById("flashcards-container");
    container.innerHTML = ""; 

    if (!flashcards || flashcards.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No flashcards available. Upload notes first!</p>';
        return;
    }

    flashcards.forEach((card) => {
        // --- START FIX: Add wrappers for 3D flip ---
        const flashcard = document.createElement("div");
        flashcard.className = "flashcard";
        
        flashcard.innerHTML = `
            <div class="flashcard-content-wrapper">
                <div class="flashcard-inner flashcard-front">
                    <div class="flashcard-content"><strong>Q:</strong> ${card.question}</div>
                    <div class="flashcard-controls">
                        <span class="flashcard-tag">${card.topic_tag}</span>
                        <button onclick="window.editFlashcard(this)">✏ Edit</button>
                        <button onclick="this.closest('.flashcard').remove()">🗑 Delete</button>
                    </div>
                </div>
                <div class="flashcard-inner flashcard-back">
                    <div class="flashcard-content"><strong>A:</strong> ${card.answer}</div>
                    <div class="flashcard-controls">
                        <span class="flashcard-tag">${card.topic_tag}</span>
                        <button onclick="window.editFlashcard(this)">✏ Edit</button>
                        <button onclick="this.closest('.flashcard').remove()">🗑 Delete</button>
                    </div>
                </div>
            </div>
        `;
        // --- END FIX: Add wrappers for 3D flip ---

        flashcard.addEventListener("click", (e) => {
            if (!e.target.closest("button") && !e.target.closest(".flashcard-tag")) {
                flashcard.classList.toggle("flipped");
            }
        });

        container.appendChild(flashcard);
    });
}


// ===== QUIZZES (UPDATED FOR REAL AGENT LOGIC) =====

function setupQuizzes() {
  const startBtn = document.getElementById("start-quiz-btn")

  startBtn.addEventListener("click", () => {
    startBtn.textContent = "Generating...";
    startBtn.disabled = true;

    apiCall("quizzes/generate", 'POST', {}).then((data) => {
        startBtn.disabled = false;
        startBtn.textContent = "Start Quiz";

        if (data && data.questions) {
            activeQuizData = data;
            quizAnswers = [];
            currentQuestionIndex = 0;
            window.loadQuiz();
        } else {
            if (typeof window.showToast === 'function') window.showToast(data?.detail || "Failed to generate quiz. Upload notes first!", "error");
        }
    })
  })
}

window.loadQuiz = function() { // Made global for clarity
  if (!activeQuizData) return;

  const quizStart = document.getElementById("quiz-start")
  const quizContent = document.getElementById("quiz-content")

  quizStart.style.display = "none"
  quizContent.style.display = "block"
  quizContent.innerHTML = ""

  // Reset state for new quiz
  currentQuestionIndex = 0;
  quizAnswers = [];

  showQuestion()
}

function showQuestion() {
  if (!activeQuizData || currentQuestionIndex >= activeQuizData.questions.length) {
    return;
  }
    
  const q = activeQuizData.questions[currentQuestionIndex];
  const quizContent = document.getElementById("quiz-content");

  quizContent.innerHTML = `
                <div class="quiz-container" data-question-index="${currentQuestionIndex}">
                    <div class="quiz-question">
                        <div class="quiz-question-text">
                            ${currentQuestionIndex + 1}. ${q.question_text}
                        </div>
                        <div class="flashcard-tag" style="margin-bottom: 20px;">Topic: ${q.topic_tag}</div>
                        <div class="quiz-options">
                            ${q.options
                              .map(
                                (opt) => `
                                <div class="quiz-option" 
                                   onclick="window.selectAnswer(${opt.option_id}, ${q.correct_option_id}, '${q.topic_tag}', this)">
                                    ${opt.option_text}
                                </div>
                            `,
                              )
                              .join("")}
                        </div>
                </div>
                </div>
            `
    // Re-enable options for the new question
    document.querySelectorAll(".quiz-option").forEach(opt => {
        opt.style.pointerEvents = 'auto'; 
    });
}

window.selectAnswer = (selectedId, correctId, topicTag, element) => {
    
    // Disable all options for the current question
    element.closest('.quiz-options').querySelectorAll('.quiz-option').forEach(opt => {
        opt.style.pointerEvents = 'none';
    });
    
    // Store the answer
    quizAnswers.push({
        question_index: currentQuestionIndex,
        selected_option_id: selectedId,
        correct_option_id: correctId,
        topic: topicTag
    });
    
    // Visually mark the selected/correct answer
    element.classList.add('selected');

    if (selectedId === correctId) {
        element.style.background = 'var(--success)';
        element.style.color = 'white';
    } else {
        element.style.background = 'var(--error)';
        element.style.color = 'white';
        // Highlight the correct one temporarily
        element.closest('.quiz-options').querySelectorAll('.quiz-option').forEach(opt => {
            const optOnClick = opt.getAttribute('onclick');
            if (optOnClick && optOnClick.includes(`selectAnswer(${correctId}`)) {
                opt.style.border = '2px solid var(--success)';
            }
        });
    }

    // Move to next question after a brief pause
    setTimeout(() => {
        currentQuestionIndex++;

        if (currentQuestionIndex < activeQuizData.questions.length) {
            showQuestion();
        } else {
            submitQuizResults();
        }
    }, 700);
}

function submitQuizResults() {
    const submissionData = {
        quiz_id: activeQuizData.quiz_id,
        answers: quizAnswers
    };
    
    const quizContent = document.getElementById("quiz-content");
    quizContent.innerHTML = '<p style="text-align: center;">Submitting and calculating score...</p>';

    apiCall("quizzes/submit", 'POST', submissionData).then((data) => {
        if (data && data.score !== undefined) {
            // CRITICAL FIX: Ensure score and total variables from data object are passed
            showResults(data.score, data.total); 
            if (typeof window.showToast === 'function') window.showToast("Quiz submitted! Score recorded.", "success");
        } else {
            quizContent.innerHTML = '<p style="text-align: center; color: var(--error);">Failed to submit quiz results.</p>';
            if (typeof window.showToast === 'function') window.showToast("Submission failed.", "error");
        }
    }).catch(() => {
         // Catch any final network error
         quizContent.innerHTML = '<p style="text-align: center; color: var(--error);">Submission failed due to API error.</p>';
         if (typeof window.showToast === 'function') window.showToast("Submission failed.", "error");
    });
}


function showResults(score, total) {
  const quizContent = document.getElementById("quiz-content")
  const percentage = Math.round((score / total) * 100)

  quizContent.innerHTML = `
        <div class="quiz-results">
            <div class="quiz-score">${score}/${total}</div>
            <div class="quiz-summary">
                You scored ${percentage}%. Great effort!
            </div>
            <button onclick="window.resetQuiz()" class="btn btn-primary">Take Another Quiz</button>
        </div>
    `
}

window.resetQuiz = () => {
  document.getElementById("quiz-start").style.display = "block"
  document.getElementById("quiz-content").style.display = "none"
  activeQuizData = null; // Clear quiz state
}

// =======================================================
// ===== PLANNER (UPDATED FOR REAL AGENT LOGIC) =====
// =======================================================

function setupPlanner() {
    const addBtn = document.getElementById("add-task-btn")
    const taskInput = document.getElementById("task-input")
    const taskDate = document.getElementById("task-date")

    addBtn.addEventListener("click", () => {
        const topic = taskInput.value.trim()
        const date = taskDate.value

        if (!topic || !date) {
            if (typeof window.showToast === 'function') window.showToast("Please fill in all fields", "error");
            return
        }
        // Manual tasks still go to local storage for now
        addManualPlannerTask(topic, date) 
        taskInput.value = ""
        taskDate.value = ""
    })

    // Load both adaptive (API) and manual (Local Storage) tasks
    loadPlannerTasks()
}

function addManualPlannerTask(topic, date) {
    const tasks = JSON.parse(localStorage.getItem("plannerTasks") || "[]")
    tasks.push({ id: Date.now(), topic, date, is_manual: true })
    localStorage.setItem("plannerTasks", JSON.stringify(tasks))
    loadPlannerTasks()
    if (typeof window.showToast === 'function') window.showToast("Manual task added successfully", "success");
}

function deletePlannerTask(id) {
    const tasks = JSON.parse(localStorage.getItem("plannerTasks") || "[]")
    const filtered = tasks.filter((t) => t.id !== id)
    localStorage.setItem("plannerTasks", JSON.stringify(filtered))
    loadPlannerTasks()
    if (typeof window.showToast === 'function') window.showToast("Manual task deleted", "success");
}


async function loadPlannerTasks() {
    const container = document.querySelector(".tasks-container");
    container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Loading adaptive schedule...</p>';
    
    // 1. Fetch Adaptive Tasks from Planner Agent
    const apiData = await apiCall("planner/tasks", 'GET');
    const adaptiveTasks = apiData?.tasks || [];
    
    // 2. Get Manual Tasks from Local Storage
    const manualTasks = JSON.parse(localStorage.getItem("plannerTasks") || "[]");

    const allTasks = [...adaptiveTasks, ...manualTasks];

    container.innerHTML = ""; // Clear loading message

    if (allTasks.length === 0) {
        container.innerHTML =
            '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No adaptive or manual tasks yet. Upload notes and take a quiz to get started!</p>'
        return
    }
    
    // Separate lists for organization
    const adaptiveList = document.createElement("div");
    const manualList = document.createElement("div");
    
    // Render Adaptive Tasks
    if (adaptiveTasks.length > 0) {
        adaptiveList.innerHTML = '<h4>🧠 Adaptive Review Tasks (From Quizzes)</h4>';
        adaptiveList.className = 'tasks-container-list';
        adaptiveTasks.forEach((task) => {
            const taskItem = document.createElement("div")
            const isOverdue = new Date(task.next_review) < new Date();
            const statusClass = isOverdue ? 'task-overdue' : 'task-adaptive';
            
            taskItem.className = `task-item ${statusClass}`;
            taskItem.style.borderLeftColor = isOverdue ? 'var(--error)' : 'var(--accent-primary)';
            
            taskItem.innerHTML = `
                <div class="task-info">
                    <div class="task-topic">${isOverdue ? '🚨 OVERDUE: ' : 'Review: '} ${task.topic}</div>
                    <div class="task-date">Next Review: ${new Date(task.next_review).toLocaleDateString()} 
                    (Avg Score: ${task.avg_score_percent}%)</div>
                </div>
            `;
            adaptiveList.appendChild(taskItem)
        })
        container.appendChild(adaptiveList);
    }
    
    // Render Manual Tasks
    if (manualTasks.length > 0) {
        manualList.innerHTML = '<h4>📅 Manual Study Tasks</h4>';
        manualList.className = 'tasks-container-list';
        manualTasks.forEach((task) => {
            const taskItem = document.createElement("div")
            taskItem.className = "task-item";
            taskItem.innerHTML = `
                <div class="task-info">
                    <div class="task-topic">${task.topic}</div>
                    <div class="task-date">Due: ${new Date(task.date).toLocaleDateString()}</div>
                </div>
                <button class="task-delete" onclick="window.deletePlannerTask(${task.id})">Delete</button>
            `;
            manualList.appendChild(taskItem)
        })
        container.appendChild(manualList);
    }
}

// Ensure the window function definition is correctly handled for global use
window.deletePlannerTask = deletePlannerTask;
window.addManualPlannerTask = addManualPlannerTask;

// ===== ANALYTICS / PERFORMANCE TRACKING (NEW) =====
function setupAnalytics() {
    // Automatically load data when the section is clicked or dashboard loads
    const analyticsNav = document.querySelector('[data-section="analytics"]');
    if (analyticsNav) {
        analyticsNav.addEventListener('click', loadAnalyticsDashboard);
    }
}

async function loadAnalyticsDashboard() {
    const container = document.getElementById("performance-dashboard");
    container.innerHTML = '<p style="text-align: center;">Fetching performance metrics...</p>';

    const data = await apiCall("performance", 'GET');
    
    if (data && data.topic_breakdown) {
        renderPerformanceDashboard(data, container);
    } else {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No quiz data found yet. Take some quizzes!</p>';
    }
}

function renderPerformanceDashboard(data, container) {
    let topicRows = data.topic_breakdown.map(t => `
        <div class="file-item" style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 10px;">
            <div class="file-item-name">${t.topic}</div>
            <div class="file-item-time">${t.correct}/${t.total} Questions</div>
            <div class="file-item-name" style="font-weight: bold; color: ${t.avg_percent < 50 ? 'var(--error)' : 'var(--success)'};">${t.avg_percent}%</div>
        </div>
    `).join('');

    container.innerHTML = `
        <div style="background: var(--bg-secondary); padding: 20px; border-radius: 8px; margin-bottom: 20px; text-align: center; border: 1px solid var(--border-color);">
            <h4>Overall Mastery Score</h4>
            <div class="quiz-score" style="font-size: 36px; margin: 10px 0; color: var(--accent-primary);">
                ${data.overall_score}%
            </div>
            <p style="color: var(--text-secondary);">(${data.total_questions_answered} total questions answered)</p>
        </div>
        
        <h4>Topic Breakdown (Lowest Scores First)</h4>
        <div class="files-container" style="display: flex; flex-direction: column; gap: 8px;">
            ${topicRows}
            </div>
    `;
}

// ===== CHAT (UNCHANGED) =====
function setupChat() {
  const chatInput = document.getElementById("chat-input")
  const sendBtn = document.getElementById("send-chat-btn")

  sendBtn.addEventListener("click", sendMessage)
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage()
  })
}

function sendMessage() {
  const chatInput = document.getElementById("chat-input")
  const chatMessages = document.getElementById("chat-messages")
  const message = chatInput.value.trim()

  if (!message) return

  addChatMessage(message, "user")
  chatInput.value = ""

  apiCall("chat", 'POST', { message }).then((data) => {
    setTimeout(() => {
      const response = data ? data.response : generateMockResponse(message) 
      addChatMessage(response, "assistant")
    }, 500)
  })
}

function addChatMessage(message, sender) {
  const chatMessages = document.getElementById("chat-messages")
  const messageDiv = document.createElement("div")
  messageDiv.className = `chat-message ${sender}`
  messageDiv.innerHTML = `
        <div class="chat-bubble">${message}</div>
    `
  chatMessages.appendChild(messageDiv)
  chatMessages.scrollTop = chatMessages.scrollHeight
}

function generateMockResponse(message) {
  const responses = [
    "That's a great question! Let me help you with that.",
    "I understand. Here's what I think about that topic...",
    "Interesting question. Based on my knowledge, I can tell you... (If this is mock, it means the API call failed.)",
    "Let me provide you with more information about this.",
  ]
  return responses[Math.floor(Math.random() * responses.length)]
}

// ===== RESPONSIVE (UNCHANGED) =====
function setupResponsive() {
  const menuToggle = document.getElementById("menu-toggle")
  const sidebar = document.querySelector(".sidebar")

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open")
  })

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".sidebar") && !e.target.closest(".menu-toggle")) {
      sidebar.classList.remove("open")
    }
  })
}