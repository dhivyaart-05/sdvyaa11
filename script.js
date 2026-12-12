// =================================
// HER-DAILY MAIN JAVASCRIPT
// =================================

// DATA FUNCTIONS

function getData(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// CURRENT USER

function getCurrentUser() {
    return JSON.parse(
        sessionStorage.getItem("herDailyUser") ||
        localStorage.getItem("herDailyUser") ||
        "null"
    );
}

function setCurrentUser(user, remember) {
    sessionStorage.removeItem("herDailyUser");
    localStorage.removeItem("herDailyUser");

    if (remember) {
        localStorage.setItem("herDailyUser", JSON.stringify(user));
    } else {
        sessionStorage.setItem("herDailyUser", JSON.stringify(user));
    }
}

// SIGN UP

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("confirmPassword").value;
    const dob = document.getElementById("signupDOB").value;
    const message = document.getElementById("signupMessage");

    if (password.length < 8) {
        message.textContent = "Password must have at least 8 characters.";
        return;
    }

    if (password !== confirm) {
        message.textContent = "Passwords do not match!";
        return;
    }

    let users = getData("herDailyUsers");

    if (users.some(user => user.email === email)) {
        message.textContent = "This email is already registered!";
        return;
    }

    users.push({
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        dob: dob,
        phone: "",
        about: "",
        role: "user",
        createdAt: new Date().toISOString()
    });

    saveData("herDailyUsers", users);

    message.textContent = "Account created successfully! Please login.";
    message.style.color = "green";

    document.getElementById("signupForm").reset();
}

// LOGIN

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const remember = document.getElementById("rememberMe").checked;
    const message = document.getElementById("loginMessage");

    const users = getData("herDailyUsers");

    const user = users.find(
        item => item.email === email &&
                item.password === password
    );

    if (!user) {
        message.textContent = "Incorrect email or password!";
        message.style.color = "red";
        return;
    }

    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    setCurrentUser(safeUser, remember);

    message.textContent = "Login successful!";
    message.style.color = "green";

    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 700);
}

// LOGOUT

function logout() {
    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    sessionStorage.removeItem("herDailyUser");
    localStorage.removeItem("herDailyUser");

    window.location.href = "login.html";
}

// SHOW / HIDE PASSWORD

function setupPasswordToggle(checkboxId, inputIds) {
    const checkbox = document.getElementById(checkboxId);

    if (!checkbox) return;

    checkbox.addEventListener("change", function() {
        inputIds.forEach(id => {
            const input = document.getElementById(id);

            if (input) {
                input.type = this.checked ? "text" : "password";
            }
        });
    });
}

// PROFILE

function loadProfile() {
    const user = getCurrentUser();

    if (!user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const users = getData("herDailyUsers");
    const fullUser = users.find(item => item.id === user.id);

    if (!fullUser) {
        alert("User account not found. Please login again.");
        logout();
        return;
    }

    document.getElementById("profileHeading").textContent =
        fullUser.name;

    document.getElementById("profileName").value =
        fullUser.name || "";

    document.getElementById("profileEmail").value =
        fullUser.email || "";

    document.getElementById("profileDOB").value =
        fullUser.dob || "";

    document.getElementById("profilePhone").value =
        fullUser.phone || "";

    document.getElementById("profileAbout").value =
        fullUser.about || "";
}

// SAVE PROFILE

function updateProfile(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user) return;

    let users = getData("herDailyUsers");

    const index = users.findIndex(item => item.id === user.id);

    if (index === -1) return;

    users[index].name =
        document.getElementById("profileName").value.trim();

    users[index].dob =
        document.getElementById("profileDOB").value;

    users[index].phone =
        document.getElementById("profilePhone").value.trim();

    users[index].about =
        document.getElementById("profileAbout").value.trim();

    saveData("herDailyUsers", users);

    const updatedUser = {
        id: users[index].id,
        name: users[index].name,
        email: users[index].email,
        role: users[index].role
    };

    const remembered =
        localStorage.getItem("herDailyUser") !== null;

    setCurrentUser(updatedUser, remembered);

    document.getElementById("profileHeading").textContent =
        users[index].name;

    document.getElementById("profileMessage").textContent =
        "Profile updated successfully! 💗";
}

// TASK FUNCTIONS

function addTask(task) {
    if (!task.trim()) {
        alert("Please enter a task!");
        return;
    }

    let tasks = getData("herDailyTasks");

    tasks.push({
        id: Date.now(),
        name: task,
        completed: false,
        date: new Date().toISOString()
    });

    saveData("herDailyTasks", tasks);
    alert("Task added successfully!");
}

function completeTask(id) {
    let tasks = getData("herDailyTasks");

    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }
        return task;
    });

    saveData("herDailyTasks", tasks);
}

function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    let tasks = getData("herDailyTasks");

    tasks = tasks.filter(task => task.id !== id);

    saveData("herDailyTasks", tasks);
    alert("Task deleted!");
}

// DATE AND NOTIFICATION HELPERS

function getToday() {
    return new Date().toLocaleDateString("en-MY", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

function showMessage(message) {
    alert(message);
}

// CONNECT ALL FORMS AND BUTTONS

document.addEventListener("DOMContentLoaded", function() {

    console.log("HER-DAILY loaded successfully!");

    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", registerUser);
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", loginUser);
    }

    const profileForm = document.getElementById("profileForm");
    if (profileForm) {
        profileForm.addEventListener("submit", updateProfile);
        loadProfile();
    }

    setupPasswordToggle("showSignupPassword", [
        "signupPassword",
        "confirmPassword"
    ]);

    setupPasswordToggle("showLoginPassword", [
        "loginPassword"
    ]);
});