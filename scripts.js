function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<p class="error mb-0">${message}</p>`;
  }
}

function showLoading(elementId, message = "Loading...") {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<p class="small-text mb-0">${message}</p>`;
  }
}

// IP WIDGET
async function loadIPWidget() {
  const widget = document.getElementById("ip-widget");
  if (!widget) return;

  showLoading("ip-widget");

  try {
    const response = await fetch("https://api.ipify.org?format=json");

    if (!response.ok) {
      throw new Error("Could not fetch IP address.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <h5>${data.ip}</h5>
      <p class="small-text mb-0">Your public IP address</p>
    `;
  } catch (error) {
    showError("ip-widget", "Could not load IP address.");
    console.error("IP widget error:", error);
  }
}

// ADVICE WIDGET
async function loadAdviceWidget() {
  const widget = document.getElementById("advice-widget");
  if (!widget) return;

  showLoading("advice-widget");

  try {
    const response = await fetch("https://api.adviceslip.com/advice");

    if (!response.ok) {
      throw new Error("Could not fetch advice.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <p class="mb-0">${data.slip.advice}</p>
    `;
  } catch (error) {
    showError("advice-widget", "Could not load advice.");
    console.error("Advice widget error:", error);
  }
}

// JOKE WIDGET
async function loadJokeWidget() {
  const widget = document.getElementById("joke-widget");
  if (!widget) return;

  showLoading("joke-widget");

  try {
    const response = await fetch("https://official-joke-api.appspot.com/random_joke");

    if (!response.ok) {
      throw new Error("Could not fetch joke.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <p class="mb-2"><strong>${data.setup}</strong></p>
      <p class="mb-0">${data.punchline}</p>
    `;
  } catch (error) {
    showError("joke-widget", "Could not load joke.");
    console.error("Joke widget error:", error);
  }
}

// WEATHER WIDGET
async function loadWeatherWidget() {
  const widget = document.getElementById("weather-widget");
  if (!widget) return;

  showLoading("weather-widget");

  const city = "Helsinki";
  const apiKey = localStorage.getItem("weather_api_key");

  if (!apiKey) {
    showError("weather-widget", "Missing weather API key. Open settings to add it.");
    return;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
    );

    if (!response.ok) {
      throw new Error("Could not fetch weather.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <h5>${data.name}</h5>
      <p class="mb-1"><strong>${data.main.temp} °C</strong></p>
      <p class="mb-1 text-capitalize">${data.weather[0].description}</p>
      <p class="mb-0">Wind: ${data.wind.speed} m/s</p>
    `;
  } catch (error) {
    showError("weather-widget", "Could not load weather.");
    console.error("Weather widget error:", error);
  }
}

// ASK ME STUFF
async function askLLM() {
  const questionInput = document.getElementById("llm-question");
  const answerBox = document.getElementById("llm-answer");

  if (!questionInput || !answerBox) return;

  const question = questionInput.value.trim();
  const apiKey = localStorage.getItem("ollama_api_key");

  if (!question) {
    answerBox.innerHTML = `<p class="error mb-0">Please type a question.</p>`;
    return;
  }

  if (!apiKey) {
    answerBox.innerHTML = `<p class="error mb-0">Missing Ollama API key. Open settings to add it.</p>`;
    return;
  }

  answerBox.innerHTML = `<p><strong>Thinking...</strong><br>Please wait a moment.</p>`;

  try {
    const response = await fetch("https://fip-86-50-229-119.kaj.poutavm.fi/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        model: "qwen3.5:9b",
        prompt: question,
        stream: false
      })
    });

    const text = await response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid server response: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP ${response.status}`);
    }

    answerBox.innerHTML = `<p class="mb-0">${data.response || "No response returned."}</p>`;
  } catch (error) {
    console.error("LLM widget error:", error);
    answerBox.innerHTML = `<p class="error mb-0">${error.message}</p>`;
  }
}

function setupLLMWidget() {
  const askBtn = document.getElementById("ask-btn");
  const questionInput = document.getElementById("llm-question");

  if (askBtn) {
    askBtn.addEventListener("click", askLLM);
  }

  if (questionInput) {
    questionInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        askLLM();
      }
    });
  }
}

// MODAL STUFF
function loadSettingsIntoModal() {
  const weatherKeyInput = document.getElementById("settings-weather-key");
  const ollamaKeyInput = document.getElementById("settings-ollama-key");
  const todoUrlInput = document.getElementById("settings-todo-url");
  const todoKeyInput = document.getElementById("settings-todo-key");
  const errorBox = document.getElementById("settings-error");

  const savedWeatherKey = localStorage.getItem("weather_api_key") || "";
  const savedOllamaKey = localStorage.getItem("ollama_api_key") || "";
  const savedTodoUrl = localStorage.getItem("todo_api_url") || "";
  const savedTodoKey = localStorage.getItem("todo_api_key") || "";

  if (weatherKeyInput) weatherKeyInput.value = savedWeatherKey;
  if (ollamaKeyInput) ollamaKeyInput.value = savedOllamaKey;
  if (todoUrlInput) todoUrlInput.value = savedTodoUrl;
  if (todoKeyInput) todoKeyInput.value = savedTodoKey;
  if (errorBox) errorBox.classList.add("d-none");
}

function saveSettings() {
  const weatherKeyInput = document.getElementById("settings-weather-key");
  const ollamaKeyInput = document.getElementById("settings-ollama-key");
  const todoUrlInput = document.getElementById("settings-todo-url");
  const todoKeyInput = document.getElementById("settings-todo-key");
  const errorBox = document.getElementById("settings-error");

  if (!weatherKeyInput || !ollamaKeyInput || !todoKeyInput || !todoUrlInput || !errorBox) return;

  const weatherKey = weatherKeyInput.value.trim();
  const ollamaKey = ollamaKeyInput.value.trim();
  const todoUrl = todoUrlInput.value.trim();
  const todoKey = todoKeyInput.value.trim();

  if (!todoUrl || !todoKey) {
    errorBox.textContent = "Todo API URL and Todo API key are required.";
    errorBox.classList.remove("d-none");
    return;
  }

  localStorage.setItem("weather_api_key", weatherKey);
  localStorage.setItem("ollama_api_key", ollamaKey);
  localStorage.setItem("todo_api_url", todoUrl);
  localStorage.setItem("todo_api_key", todoKey);

  errorBox.classList.add("d-none");

  const modalElement = document.getElementById("settingsModal");
  const modalInstance = bootstrap.Modal.getInstance(modalElement);
  if (modalInstance) {
    modalInstance.hide();
  }

  loadWeatherWidget();

  // Reload weather and TODO widgets
  loadTodoWidget();
  loadCategories();

}

function setupSettingsModal() {
  const saveSettingsBtn = document.getElementById("save-settings-btn");
  const settingsModal = document.getElementById("settingsModal");

  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", saveSettings);
  }

  if (settingsModal) {
    settingsModal.addEventListener("show.bs.modal", loadSettingsIntoModal);
  }
}



// TODO WIDGET
async function loadTodoWidget() {
  // Get the API URL and key from localStorage (saved in settings)
  const apiUrl = localStorage.getItem("todo_api_url");
  const apiKey = localStorage.getItem("todo_api_key");

  // If no key or URL, show error and stop
  if (!apiKey || !apiUrl) {
    showError("todo-list", "Missing ToDo API key or URL. Open settings ");
    return;
  }

  // Show loading text while we fetch
  showLoading("todo-list");

  try {
    // Fetch all todos for this user
    const response = await fetch(apiUrl + "/todos", {
      headers: {
        "X-API-Key": apiKey
      }
    });

    // If something went wrong, throw an error
    if (!response.ok) {
      throw new Error("Could not fetch todos.");
    }

    // Convert response to JSON
    const todos = await response.json();

    // Find the todo-list div in HTML
    const list = document.getElementById("todo-list");

    // If no todos yet, show a message
    if (todos.length === 0) {
      list.innerHTML = `<p class="small-text mb-0">No tasks yet. Add one below!</p>`;
      return;
    }

    // Loop through todos and build HTML for each one
    list.innerHTML = "";

todos.forEach(todo => {

  const template = document.getElementById("todo-template");

  const clone = template.content.cloneNode(true);

  // title
  const title = clone.querySelector(".todo-title");
  title.textContent = todo.title;

  // if task is done
  if (todo.done) {
    title.classList.add(
      "text-decoration-line-through",
      "text-muted"
    );
  }

  // category
  const category = clone.querySelector(".todo-category");
  category.textContent = todo.category_name || "";

  // done button
  const doneBtn = clone.querySelector(".todo-done-btn");

  doneBtn.classList.add(
    todo.done ? "btn-outline-secondary" : "btn-success"
  );

  doneBtn.addEventListener("click", () => {
    toggleDone(todo.id, !todo.done, todo.title);
  });

  // delete button
  const deleteBtn = clone.querySelector(".todo-delete-btn");

  deleteBtn.addEventListener("click", () => {
    deleteTodo(todo.id);
  });

  // add todo card to page
  list.appendChild(clone);

});

  } catch (error) {
    showError("todo-list", "Could not load todos.");
    console.error("Todo widget error:", error);
  }
}

async function loadCategories() {
  const apiUrl = localStorage.getItem("todo_api_url");
  const apiKey = localStorage.getItem("todo_api_key");

  // If no settings yet, just stop
  if (!apiKey || !apiUrl) return;

  try {
    const response = await fetch(apiUrl + "/categories", {
      headers: { "X-API-Key": apiKey }
    });

    const categories = await response.json();

    
    const select = document.getElementById("category-select");
    if (!select) return;

    // Fill dropdown with categories from the database
    select.innerHTML = `<option value="">Choose a category</option>` +
      categories.map(c => `
        <option value="${c.id}">${c.category_name}</option>
      `).join("");

  } catch (error) {
    console.error("Category load error:", error);
  }
}

async function addTodo() {
  const apiUrl = localStorage.getItem("todo_api_url");
  const apiKey = localStorage.getItem("todo_api_key");

  // Get values from the input fields
  const title = document.getElementById("todo-input").value.trim();
  const categoryId = document.getElementById("category-select").value;

  //  user filled in both fields, if not return
  if (!title || !categoryId) {
    alert("Please enter a task and choose a category.");
    return;
  }

  try {
    // Send POST request to create new todo
    await fetch(apiUrl + "/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        title: title,
        category_id: parseInt(categoryId)
      })
    });

    // Clear the input field
    document.getElementById("todo-input").value = "";

    // Reload the list to show new todo
    loadTodoWidget();

  } catch (error) {
    console.error("Add todo error:", error);
  }
}

async function toggleDone(id, isDone, title) {
  const apiUrl = localStorage.getItem("todo_api_url");
  const apiKey = localStorage.getItem("todo_api_key");

  try {
    await fetch(apiUrl + "/todos/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        title: title,  // send the existing title so it doesn't become null
        done: isDone ? new Date().toISOString() : null
      })
    });

    loadTodoWidget();

  } catch (error) {
    console.error("Toggle done error:", error);
  }
}

async function deleteTodo(id) {
  // Ask user to confirm before deleting
  if (!confirm("Are you sure you want to delete this task?")) return;

  const apiUrl = localStorage.getItem("todo_api_url");
  const apiKey = localStorage.getItem("todo_api_key");

  try {
    // Send DELETE request
    await fetch(apiUrl + "/todos/" + id, {
      method: "DELETE",
      headers: { "X-API-Key": apiKey }
    });

    // Reload the list
    loadTodoWidget();

  } catch (error) {
    console.error("Delete todo error:", error);
  }
}

function setupTodoWidget() {
  // Add click listener to the Add button
  const addBtn = document.getElementById("add-todo-btn");
  if (addBtn) {
    addBtn.addEventListener("click", addTodo);
  }
}


//LETS GET THE PARTY STARTED
document.addEventListener("DOMContentLoaded", () => {
  loadIPWidget();
  loadTodoWidget();
  loadWeatherWidget();
  loadAdviceWidget();
  loadJokeWidget();
  setupLLMWidget();
  setupSettingsModal();
  loadCategories();
  setupTodoWidget();
});