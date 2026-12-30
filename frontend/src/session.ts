// The login token, kept in the browser so that a page refresh doesn't log the user out.

export function getToken() {
  return localStorage.getItem("token");
}

export function saveToken(token: string) {
  localStorage.setItem("token", token);
}

// Both of these load the page again, which also empties the store. So the next user never sees this user's data.

export function logOut() {
  localStorage.removeItem("token");
  location.assign("/login");
}

/** For an expired login: the user gets this same page back after logging in again. */
export function endSession() {
  localStorage.removeItem("token");
  location.reload();
}
