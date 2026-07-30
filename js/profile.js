import { signUp, login, logout, getUser } from "./auth.js";
import { supabase } from "./supabase.js";

const loginBox = document.getElementById("loginBox");

const accountBox = document.getElementById("accountBox");

const emailInput = document.getElementById("email");

const passwordInput = document.getElementById("password");

const userEmail = document.getElementById("userEmail");

const adminBox = document.getElementById("adminBox");

const themeToggle = document.getElementById("themeToggle");

// LOGIN CHECK

async function checkUser() {
  const user = await getUser();

  if (user) {
    loginBox.hidden = true;

    accountBox.hidden = false;

    userEmail.textContent = user.email;

    checkAdmin(user.id);
  }
}

// ADMIN CHECK

async function checkAdmin(id) {
  const { data, error } = await supabase

    .from("profiles")

    .select("is_admin")

    .eq("id", id)

    .single();

  if (error) {
    console.error(error);

    return;
  }

  if (data?.is_admin) {
    adminBox.hidden = false;
  }
}

// LOGIN

document.getElementById("loginButton").onclick = async () => {
  const result = await login(
    emailInput.value,

    passwordInput.value,
  );

  if (result) {
    checkUser();
  }
};

// SIGNUP

document.getElementById("signupButton").onclick = async () => {
  const result = await signUp(
    emailInput.value,

    passwordInput.value,
  );

  if (result) {
    alert("Account created! Check your email to confirm your account.");
  }
};

// LOGOUT

document.getElementById("logoutButton").onclick = async () => {
  const success = await logout();

  if (!success) {
    alert("Logout failed");
  }
};

// THEME

function loadTheme() {
  const theme = localStorage.getItem("theme");

  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }
}

function syncThemeColor() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const meta = document.getElementById("themeColor");
  if (meta) {
    meta.setAttribute("content", isDark ? "#0F172A" : "#2A9D8F");
  }
}

themeToggle.onclick = () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("theme", "light");
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "dark");
  }
  syncThemeColor();
};

syncThemeColor();

checkUser();
