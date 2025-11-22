// Get the login form
const form = document.getElementById('loginForm');

// When the user submits the form
form.addEventListener('submit', function(event) {
  event.preventDefault(); // stop default reload

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (email === "" || password === "") {
    alert("Please enter both email and password!");
    return;
  }

  // Save current user email in localStorage
  localStorage.setItem("currentUser", email);

  // Redirect to resume.html after 2 seconds
  setTimeout(() => {
    window.location.href = "resume.html";
  }, 2000);
});

// Optional Google sign-in placeholder
function googleSignIn() {
  alert("Google Sign-In coming soon!");
}
