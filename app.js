// ======= To-Do con localStorage =======
const $ = (sel) => document.querySelector(sel);

const form = $("#todoForm");
const input = $("#todoInput");
const list = $("#todoList");
const count = $("#count");
const clearDoneBtn = $("#clearDone");
const statusEl = $("#status");

const STORAGE_KEY = "todo_pwa_items_v1";

let todos = loadTodos();
render();

// Agregar tarea
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    done: false,
    createdAt: Date.now()
  });

  input.value = "";
  saveTodos();
  render();
});

// Borrar completadas
clearDoneBtn.addEventListener("click", () => {
  todos = todos.filter(t => !t.done);
  saveTodos();
  render();
});

// Delegación de eventos (check y delete)
list.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;

  const id = li.dataset.id;
  if (e.target.matches("input[type='checkbox']")) {
    const t = todos.find(x => x.id === id);
    if (t) t.done = e.target.checked;
    saveTodos();
    render();
  }

  if (e.target.matches("button.del")) {
    todos = todos.filter(x => x.id !== id);
    saveTodos();
    render();
  }
});

function render() {
  list.innerHTML = "";

  for (const t of todos) {
    const li = document.createElement("li");
    li.className = "item" + (t.done ? " done" : "");
    li.dataset.id = t.id;

    li.innerHTML = `
      <input class="chk" type="checkbox" ${t.done ? "checked" : ""} />
      <div class="txt">${escapeHtml(t.text)}</div>
      <button class="del" type="button" title="Eliminar">🗑</button>
    `;
    list.appendChild(li);
  }

  const doneCount = todos.filter(t => t.done).length;
  count.textContent = `Total: ${todos.length} • Completadas: ${doneCount}`;

  // Estado (online/offline)
  statusEl.textContent = navigator.onLine ? "🟢 En línea" : "🟡 Sin conexión (offline)";
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Actualiza label de estado online/offline
window.addEventListener("online", () => render());
window.addEventListener("offline", () => render());

// ======= Registro del Service Worker =======
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("./service-worker.js");
      console.log("SW registrado:", reg.scope);
    } catch (err) {
      console.warn("SW error:", err);
    }
  });
}
