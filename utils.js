// utils.js // Utility functions for toast notifications and helpers

// Make showToast global so all other scripts (auth.js, app.js) can use it
window.showToast = function(message, type = "success") {
  // In your HTML, the toast element has the ID 'toast'
  const toastContainer = document.getElementById("toast");
    
  if (!toastContainer) {
      console.error("Toast element (#toast) missing from HTML!");
      return; // Safely exit to prevent crash
  }

  // 1. Create the new toast message element
  const toast = document.createElement("div");
  
  // 2. Assign classes and content
  toast.className = `toast show ${type}`;
  toast.textContent = message;

  // 3. Append the new toast message to the container
  toastContainer.appendChild(toast); 

  // 4. Remove the toast after 3 seconds
  setTimeout(() => {
    toast.remove();
  }, 3000);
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