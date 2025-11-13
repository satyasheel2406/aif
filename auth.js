// Authentication and form handling - UPDATED FOR FASTAPI INTEGRATION & GLOBAL SCOPE RELIABILITY

// CRITICAL FIX: Define baseApiUrl globally (using 'var' or setting on window) 
// so app.js can access it, as app.js and auth.js are separate script files.
// IMPORTANT: Set the correct URL for your running backend server
var baseApiUrl = "http://127.0.0.1:8000/api" 
console.log(`[AUTH] Backend API URL set to: ${baseApiUrl}`); // Added for debug

document.addEventListener("DOMContentLoaded", () => {
  setupAuthTabs()
  setupAuthForms()
  setupGuestButton()
  checkAuthStatus()
})

function setupAuthTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn")

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const tabName = e.target.dataset.tab

      // Update active tab
      tabBtns.forEach((b) => b.classList.remove("active"))
      e.target.classList.add("active")

      // Update active form
      document.querySelectorAll(".auth-form").forEach((form) => {
        form.classList.remove("active")
      })
      document.querySelector(`[data-form="${tabName}"]`).classList.add("active")
    })
  })
}

// =======================================================
// API Communication Handler
// =======================================================
async function handleAuth(endpoint, email, password) {
    console.log(`[AUTH] Attempting to ${endpoint} user: ${email}`); // Added for debug
    try {
        const response = await fetch(`${baseApiUrl}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const errorData = await response.json();
            // CRITICAL FIX: Log response status and detailed error
            console.error(`[AUTH] API Failed (Status ${response.status}):`, errorData); 
            throw new Error(errorData.detail || `Authentication failed: ${response.statusText}`);
        }

        const data = await response.json();
        
        localStorage.setItem("authToken", data.access_token);
        localStorage.setItem("userEmail", email);
        showDashboard();
        if (typeof window.showToast === 'function') window.showToast("Authentication successful!", "success");

    } catch (error) {
        console.error("Auth Error (Fetch failed/Network issue):", error);
        if (typeof window.showToast === 'function') window.showToast(error.message || "A network error occurred. Check backend server.", "error");
    }
}


function setupAuthForms() {
  const signinForm = document.getElementById("signin-form")
  const signupForm = document.getElementById("signup-form")

  signinForm.addEventListener("submit", (e) => {
    e.preventDefault()
    if (validateSignIn()) {
      const email = document.getElementById("signin-email").value
      const password = document.getElementById("signin-password").value
      
      handleAuth("signin", email, password)
    }
  })

  signupForm.addEventListener("submit", (e) => {
    e.preventDefault()
    if (validateSignUp()) {
      const email = document.getElementById("signup-email").value
      const password = document.getElementById("signup-password").value
      
      handleAuth("signup", email, password)
    }
  })
}

function validateSignIn() {
  const email = document.getElementById("signin-email")
  const password = document.getElementById("signin-password")
  let isValid = true

  clearErrors("signin")

  if (!email.value || !isValidEmail(email.value)) {
    showError("signin-email", "Please enter a valid email")
    isValid = false
  }

  if (!password.value || password.value.length < 6) {
    showError("signin-password", "Password must be at least 6 characters")
    isValid = false
  }

  return isValid
}

function validateSignUp() {
  const email = document.getElementById("signup-email")
  const password = document.getElementById("signup-password")
  const confirm = document.getElementById("signup-confirm")
  let isValid = true

  clearErrors("signup")

  if (!email.value || !isValidEmail(email.value)) {
    showError("signup-email", "Please enter a valid email")
    isValid = false
  }

  if (!password.value || password.value.length < 6) {
    showError("signup-password", "Password must be at least 6 characters")
    isValid = false
  }

  if (confirm.value !== password.value) {
    showError("signup-confirm", "Passwords do not match")
    isValid = false
  }

  return isValid
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function showError(fieldId, message) {
  const field = document.getElementById(fieldId)
  const errorMsg = field.parentElement.querySelector(".error-msg")
  field.classList.add("error")
  errorMsg.textContent = message
}

function clearErrors(formName) {
  document.querySelectorAll(`[data-form="${formName}"] .error-msg`).forEach((msg) => {
    msg.textContent = ""
    msg.parentElement.querySelector("input").classList.remove("error")
  })
}

function setupGuestButton() {
  document.getElementById("guest-btn").addEventListener("click", () => {
    localStorage.setItem("authToken", "guest_" + Date.now())
    localStorage.setItem("userEmail", "guest@example.com")
    showDashboard()
    if (typeof window.showToast === 'function') window.showToast("Welcome, Guest!", "success");
  })
}

function checkAuthStatus() {
    // Always show login/signup first
  document.getElementById("auth-page").style.display = "flex"
  document.getElementById("dashboard-page").style.display = "none"
}

// Function to transition to dashboard (called after successful login/signup)
function showDashboard() {
  document.getElementById("auth-page").style.display = "none"
  document.getElementById("dashboard-page").style.display = "flex"

  // CRITICAL FIX: Call the global setupDashboard defined in app.js
  setTimeout(() => {
    if (typeof window.setupDashboard === "function") {
      window.setupDashboard() // <-- Calls the global function defined in app.js
    } else {
      console.error("setupDashboard function not found! Make sure app.js is loaded and defined globally.")
    }
  }, 50)
}

// Make logout globally accessible (used by app.js for logout button and API errors)
window.logout = function() {
  localStorage.removeItem("authToken")
  localStorage.removeItem("userEmail")
  
  document.getElementById("dashboard-page").style.display = "none"
  document.getElementById("auth-page").style.display = "flex"
  
  document.querySelectorAll(".auth-form").forEach(form => form.classList.remove("active"))
  document.querySelector('[data-form="signin"]').classList.add("active")
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"))
  document.querySelector('[data-tab="signin"]').classList.add("active")
  
  if (typeof window.showToast === 'function') window.showToast("You have been logged out.", "success");
}