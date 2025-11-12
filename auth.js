// Authentication and form handling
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

function setupAuthForms() {
  const signinForm = document.getElementById("signin-form")
  const signupForm = document.getElementById("signup-form")

  signinForm.addEventListener("submit", (e) => {
    e.preventDefault()
    if (validateSignIn()) {
      const email = document.getElementById("signin-email").value
      localStorage.setItem("authToken", "token_" + Date.now())
      localStorage.setItem("userEmail", email)
      showDashboard()
    }
  })

  signupForm.addEventListener("submit", (e) => {
    e.preventDefault()
    if (validateSignUp()) {
      const email = document.getElementById("signup-email").value
      localStorage.setItem("authToken", "token_" + Date.now())
      localStorage.setItem("userEmail", email)
      showDashboard()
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
  })
}

function checkAuthStatus() {
    // Always show login/signup first
  document.getElementById("auth-page").style.display = "flex"
  document.getElementById("dashboard-page").style.display = "none"
}

function showDashboard() {
  document.getElementById("auth-page").style.display = "none"
  document.getElementById("dashboard-page").style.display = "flex"

  // Ensure dashboard setup runs after DOM is visible
  setTimeout(() => {
    if (typeof setupDashboard === "function") {
      setupDashboard()
    } else {
      console.error("setupDashboard function not found!")
    }
  }, 50)
}


function logout() {
  localStorage.removeItem("authToken")
  localStorage.removeItem("userEmail")
  document.getElementById("dashboard-page").style.display = "none"
  document.getElementById("auth-page").style.display = "flex"
}
