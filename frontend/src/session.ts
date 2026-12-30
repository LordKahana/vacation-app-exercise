// The login token, kept in the browser so that a page refresh doesn't log the user out.

export function getToken() {
  return localStorage.getItem("token");
}

export function saveToken(token: string) {
  localStorage.setItem("token", token);
}

export function endSession() {
  localStorage.removeItem("token");
  // Reloading also clears the store, so the next user never sees this user's data.
  location.reload();
}
