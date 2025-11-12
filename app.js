// Dashboard functionality and section management
let currentSection = "notes"
const baseApiUrl = "http://localhost:3000/api" // Mock API

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("authToken")) {
    setupDashboard()
  }
})

function setupDashboard() {
  setupNavigation()
  setupTheme()
  setupLogout()
  setupUploadNotes()
  setupFlashcards()
  setupQuizzes()
  setupPlanner()
  setupChat()
  setupResponsive()
}

// ===== NAVIGATION =====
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
  // Hide all sections
  document.querySelectorAll(".content-section").forEach((s) => {
    s.classList.remove("active")
  })

  // Remove active from nav
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active")
  })

  // Show selected section
  document.getElementById(section + "-section").classList.add("active")
  document.querySelector(`[data-section="${section}"]`).classList.add("active")

  // Close sidebar on mobile
  document.querySelector(".sidebar").classList.remove("open")

  currentSection = section
}

// ===== THEME =====
function setupTheme() {
  // Wait until the DOM is ready and the button exists
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) {
    // Try again shortly until button is rendered
    setTimeout(setupTheme, 100);
    return;
  }

  // Load saved theme from localStorage
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.classList.toggle("dark-mode", savedTheme === "dark");
  themeToggle.textContent = savedTheme === "dark" ? "🌙" : "☀";

  // Remove any previous listeners to avoid duplicates
  themeToggle.replaceWith(themeToggle.cloneNode(true));
  const newToggle = document.getElementById("theme-toggle");

  // Attach click listener
  newToggle.addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    newToggle.textContent = isDark ? "🌙" : "☀";
  });
}



// ===== LOGOUT =====
function setupLogout() {
  document.getElementById("logout-btn").addEventListener("click", () => {
    if (confirm("Are you sure you want to logout?")) {
      logout()
    }
  })
}

function logout() {
  localStorage.removeItem("authToken")
  localStorage.removeItem("userEmail")

  // Hide dashboard
  document.getElementById("dashboard-page").style.display = "none"
  
  // Show auth page
  document.getElementById("auth-page").style.display = "flex"

  // Optional: Reset forms or tabs to default Sign In
  document.querySelectorAll(".auth-form").forEach(form => form.classList.remove("active"))
  document.querySelector('[data-form="signin"]').classList.add("active")
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"))
  document.querySelector('[data-tab="signin"]').classList.add("active")

  showToast("You have been logged out.", "success")
}


// ===== UPLOAD NOTES =====
function setupUploadNotes() {
  const fileUpload = document.getElementById("file-upload")
  const filesContainer = document.querySelector(".files-container")

  fileUpload.addEventListener("change", (e) => {
    const files = Array.from(e.target.files)

    files.forEach((file) => {
      // Mock API call
      mockApiCall("upload", { file: file.name }).then(() => {
        addFileToList(file.name, filesContainer)
        showToast(`${file.name} uploaded successfully`, "success")
      })
    })

    fileUpload.value = ""
  })

  // Drag and drop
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
        <button onclick="this.parentElement.remove()" style="background: var(--error); color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">Remove</button>
    `
  container.appendChild(fileItem)
}

// ===== FLASHCARDS =====
function setupFlashcards() {
  const generateBtn = document.getElementById("generate-flashcards-btn")

  generateBtn.addEventListener("click", () => {
    mockApiCall("flashcards/generate", {}).then(() => {
      loadFlashcards()
    })
  })
}

function loadFlashcards() {
  const container = document.getElementById("flashcards-container")
  container.innerHTML = ""

  const mockFlashcards = [
    { question: "What is photosynthesis?", answer: "The process by which plants convert light into chemical energy." },
    { question: "Define mitochondria", answer: "Known as the powerhouse of the cell, it produces ATP." },
    { question: "What is osmosis?", answer: "The movement of water across a semipermeable membrane." },
  ]

  mockFlashcards.forEach((card, index) => {
    const flashcard = document.createElement("div")
    flashcard.className = "flashcard"
    flashcard.innerHTML = `
            <div>
                <div class="flashcard-front"><strong>Q:</strong> ${card.question}</div>
                <div class="flashcard-back"><strong>A:</strong> ${card.answer}</div>
            </div>
            <div class="flashcard-controls">
                <button onclick="editFlashcard(${index})">✏ Edit</button>
                <button onclick="this.closest('.flashcard').remove()">🗑 Delete</button>
            </div>
        `

    flashcard.addEventListener("click", (e) => {
      if (!e.target.closest("button")) {
        flashcard.classList.toggle("flipped")
      }
    })

    container.appendChild(flashcard)
  })

  showToast("Flashcards generated successfully", "success")
}

function editFlashcard(index) {
  // Simple edit implementation
  showToast("Edit mode opened", "success")
}

// ===== QUIZZES =====
function setupQuizzes() {
  const startBtn = document.getElementById("start-quiz-btn")

  startBtn.addEventListener("click", () => {
    mockApiCall("quizzes/generate", {}).then(() => {
      loadQuiz()
    })
  })
}

function loadQuiz() {
  const mockQuestions = [
    {
      question: "What is 2 + 2?",
      options: ["3", "4", "5", "6"],
      correct: 1,
    },
    {
      question: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correct: 2,
    },
    {
      question: "What is H2O?",
      options: ["Hydrogen peroxide", "Water", "Oxygen", "Methane"],
      correct: 1,
    },
  ]

  const quizStart = document.getElementById("quiz-start")
  const quizContent = document.getElementById("quiz-content")

  quizStart.style.display = "none"
  quizContent.style.display = "block"
  quizContent.innerHTML = ""

  let currentQuestion = 0
  let score = 0

  function showQuestion() {
    if (currentQuestion < mockQuestions.length) {
      const q = mockQuestions[currentQuestion]
      quizContent.innerHTML = `
                <div class="quiz-container">
                    <div class="quiz-question">
                        <div class="quiz-question-text">
                            ${currentQuestion + 1}. ${q.question}
                        </div>
                        <div class="quiz-options">
                            ${q.options
                              .map(
                                (opt, i) => `
                                <div class="quiz-option" onclick="selectAnswer(${i}, ${q.correct})">
                                    ${opt}
                                </div>
                            `,
                              )
                              .join("")}
                        </div>
                    </div>
                </div>
            `
    }
  }

  window.selectAnswer = (selected, correct) => {
    if (selected === correct) {
      score++
    }
    currentQuestion++

    if (currentQuestion < mockQuestions.length) {
      showQuestion()
    } else {
      showResults(score, mockQuestions.length)
    }
  }

  showQuestion()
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
            <button onclick="resetQuiz()" class="btn btn-primary">Take Another Quiz</button>
        </div>
    `
}

window.resetQuiz = () => {
  document.getElementById("quiz-start").style.display = "block"
  document.getElementById("quiz-content").style.display = "none"
}

// ===== PLANNER =====
function setupPlanner() {
  const addBtn = document.getElementById("add-task-btn")
  const taskInput = document.getElementById("task-input")
  const taskDate = document.getElementById("task-date")

  addBtn.addEventListener("click", () => {
    const topic = taskInput.value.trim()
    const date = taskDate.value

    if (!topic || !date) {
      showToast("Please fill in all fields", "error")
      return
    }

    addPlannerTask(topic, date)
    taskInput.value = ""
    taskDate.value = ""
  })

  loadPlannerTasks()
}

function addPlannerTask(topic, date) {
  const tasks = JSON.parse(localStorage.getItem("plannerTasks") || "[]")
  tasks.push({ id: Date.now(), topic, date })
  localStorage.setItem("plannerTasks", JSON.stringify(tasks))
  loadPlannerTasks()
  showToast("Task added successfully", "success")
}

function loadPlannerTasks() {
  const container = document.querySelector(".tasks-container")
  const tasks = JSON.parse(localStorage.getItem("plannerTasks") || "[]")

  container.innerHTML = ""

  if (tasks.length === 0) {
    container.innerHTML =
      '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No tasks yet. Add one to get started!</p>'
    return
  }

  tasks.forEach((task) => {
    const taskItem = document.createElement("div")
    taskItem.className = "task-item"
    taskItem.innerHTML = `
            <div class="task-info">
                <div class="task-topic">${task.topic}</div>
                <div class="task-date">${new Date(task.date).toLocaleDateString()}</div>
            </div>
            <button class="task-delete" onclick="deletePlannerTask(${task.id})">Delete</button>
        `
    container.appendChild(taskItem)
  })
}

window.deletePlannerTask = (id) => {
  const tasks = JSON.parse(localStorage.getItem("plannerTasks") || "[]")
  const filtered = tasks.filter((t) => t.id !== id)
  localStorage.setItem("plannerTasks", JSON.stringify(filtered))
  loadPlannerTasks()
  showToast("Task deleted", "success")
}

// ===== CHAT =====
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

  // Add user message
  addChatMessage(message, "user")
  chatInput.value = ""

  // Mock API call
  mockApiCall("chat", { message }).then(() => {
    // Add assistant response
    setTimeout(() => {
      const response = generateMockResponse(message)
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
    "Interesting question. Based on my knowledge, I can tell you...",
    "Let me provide you with more information about this.",
  ]
  return responses[Math.floor(Math.random() * responses.length)]
}

// ===== RESPONSIVE =====
function setupResponsive() {
  const menuToggle = document.getElementById("menu-toggle")
  const sidebar = document.querySelector(".sidebar")

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open")
  })

  // Close sidebar when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".sidebar") && !e.target.closest(".menu-toggle")) {
      sidebar.classList.remove("open")
    }
  })
}

// ===== MOCK API =====
function mockApiCall(endpoint, data) {
  return new Promise((resolve) => {
    console.log(`[API] POST ${baseApiUrl}/${endpoint}`, data)
    setTimeout(resolve, 300)
  })
}

// ===== TOAST =====
function showToast(message, type) {
  const toastContainer = document.getElementById("toast-container")
  const toast = document.createElement("div")
  toast.className = `toast ${type}`
  toast.textContent = message
  toastContainer.appendChild(toast)

  setTimeout(() => {
    toast.remove()
  }, 3000)
}
