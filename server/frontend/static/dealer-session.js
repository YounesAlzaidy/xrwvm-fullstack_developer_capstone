const account = document.getElementById("loginlogout");
if (account) {
  for (const key of ["username", "firstname", "lastname"]) {
    const value = account.dataset[key];
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  }
}
