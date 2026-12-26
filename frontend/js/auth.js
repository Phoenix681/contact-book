const $ = (id) => document.getElementById(id);

function showMessage(text, type = "error"){
    $("message").textContent = text;
    $("message").className = type;
    $("message").hidden = !text;
}

function showAuth(){
    $("auth-view").hidden = false;
    $("app-view").hidden = true;
    $("user-nav").hidden = true;
}

async function showApp(){
    try{
        const user = await apiFetch("/auth/me");
        $("user-name").textContent = user.name;
        $("auth-view").hidden = true;
        $("app-view").hidden = false;
        $("user-nav").hidden = false;
        document.dispatchEvent(new Event("logged-in"));
    }catch(error){
        showAuth();
        showMessage(error.message);
    }
}

function showTab(name){
    for(const tab of ["login","register"]){
        $(`${tab}-form`).hidden = tab !== name;
        $(`${tab}-tab`).classList.toggle("active", tab === name);
    }
    showMessage("");
}

async function withLoading(form, action){
    const button = form.querySelector("button[type=submit]");
    const label = button.textContent;
    button.disabled = true;
    button.textContent = "Loading...";
    showMessage("");
    try{
        await action();
    }catch(error){
        showMessage(error.message);
    }finally{
        button.disabled = false;
        button.textContent = label;
    }
}

$("login-tab").addEventListener("click", () => showTab("login"));
$("register-tab").addEventListener("click", () => showTab("register"));

$("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    await withLoading(form, async () => {
        const data = await apiFetch("/auth/login", {
            method: "POST",
            body: new URLSearchParams(new FormData(form)),
        });
        localStorage.setItem("token", data.access_token);
        form.reset();
        await showApp();
    });
});

$("register-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    withLoading(form, async () => {
        await apiFetch("/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });
        form.reset();
        showTab("login");
        showMessage("Registration successful. Please log in.", "success");
    });
});

$("logout-button").addEventListener("click", async () => {
    localStorage.removeItem("token");
    showAuth();
    showMessage("Logged out successfully.", "success");
});

document.addEventListener("DOMContentLoaded", () => {getToken() ? showApp() : showAuth();});