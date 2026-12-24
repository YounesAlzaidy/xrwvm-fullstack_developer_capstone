function csrfToken() {
  const cookie = document.cookie.split("; ").find((value) => value.startsWith("csrftoken="));
  return cookie ? decodeURIComponent(cookie.slice("csrftoken=".length)) : "";
}

export async function authRequest(action, payload = {}) {
  const response = await fetch("/djangoapp/" + action, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken(),
    },
    body: JSON.stringify(payload),
  });
  if (response.status === 403) {
    throw new Error("Your form session expired. Reload this page and try again.");
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "The request could not be completed.");
  return result;
}

export function saveSession({ userName = "", firstName = "", lastName = "" }) {
  for (const [key, value] of Object.entries({ username: userName, firstname: firstName, lastname: lastName })) {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  }
}
