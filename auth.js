const USERS_KEY = "myNotesAppUsers";
const CURRENT_USER_KEY = "myNotesAppCurrentUser";

function getUsers() {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse users from LocalStorage", e);
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function handleLoginSubmit(event) {
  event.preventDefault();

  const usernameInput = document.getElementById("loginUsername");
  const passwordInput = document.getElementById("loginPassword");
  const errorDiv = document.getElementById("loginError");

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!username || !password) {
    errorDiv.textContent = "Please enter both username and password.";
    errorDiv.classList.remove("d-none");
    return;
  }

  const users = getUsers();
  const user = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (!user || user.password !== password) {
    errorDiv.textContent = "Invalid username or password.";
    errorDiv.classList.remove("d-none");
    return;
  }

  // Success
  localStorage.setItem(CURRENT_USER_KEY, user.username);
  window.location.href = "index.html";
}

function handleSignupSubmit(event) {
  event.preventDefault();

  const usernameInput = document.getElementById("signupUsername");
  const passwordInput = document.getElementById("signupPassword");
  const confirmPasswordInput = document.getElementById("signupConfirmPassword");
  const errorDiv = document.getElementById("signupError");

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!username || !password || !confirmPassword) {
    errorDiv.textContent = "Please fill in all fields.";
    errorDiv.classList.remove("d-none");
    return;
  }

  if (password !== confirmPassword) {
    errorDiv.textContent = "Passwords do not match.";
    errorDiv.classList.remove("d-none");
    return;
  }

  const users = getUsers();
  const existing = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (existing) {
    errorDiv.textContent = "That username is already taken.";
    errorDiv.classList.remove("d-none");
    return;
  }

  const newUser = { username, password };
  users.push(newUser);
  saveUsers(users);

  // Auto‑login after signup
  localStorage.setItem(CURRENT_USER_KEY, username);
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");

  if (loginForm) {
    const loginError = document.getElementById("loginError");
    loginError.classList.add("d-none");
    loginForm.addEventListener("submit", handleLoginSubmit);

    const goToSignup = document.getElementById("goToSignup");
    if (goToSignup) {
      goToSignup.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "signup.html";
      });
    }
  }

  if (signupForm) {
    const signupError = document.getElementById("signupError");
    signupError.classList.add("d-none");
    signupForm.addEventListener("submit", handleSignupSubmit);

    const goToLogin = document.getElementById("goToLogin");
    if (goToLogin) {
      goToLogin.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "login.html";
      });
    }
  }
}
);


