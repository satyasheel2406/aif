// Utility functions for toast notifications and helpers

function showToast(message, type = "success") {
  const toast = document.getElementById("toast")
  toast.textContent = message
  toast.className = `toast show ${type}`

  setTimeout(() => {
    toast.classList.remove("show")
  }, 3000)
}

// Initialize app on load
document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
})

function initializeApp() {
  // Load saved theme preference
  const savedTheme = localStorage.getItem("theme")
  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark-mode")
  }

  // Check authentication status
  const token = localStorage.getItem("authToken")
  if (!token) {
    document.getElementById("auth-page").style.display = "flex"
    document.getElementById("dashboard-page").style.display = "none"
  }
}
