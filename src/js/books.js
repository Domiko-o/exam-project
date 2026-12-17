import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase-config.js";

const booksRef = collection(db, "books");
const tbody = document.querySelector("#books-body");
const form = document.querySelector("#book-form");
const messageEl = document.querySelector("#books-message");
const logoutBtn = document.querySelector("#logout-btn");

function showMessage(text) {
  if (!messageEl) return;
  messageEl.textContent = text;
  messageEl.classList.remove("hidden");
}

function hideMessage() {
  if (!messageEl) return;
  messageEl.textContent = "";
  messageEl.classList.add("hidden");
}

function makeCell(value, field) {
  const td = document.createElement("td");
  td.className = "px-2 py-1 border border-accent";
  const input = document.createElement("input");
  input.className = "w-full px-2 py-1 bg-surface border border-accent rounded";
  input.type = field === "year" ? "number" : "text";
  input.value = value ?? "";
  input.dataset.field = field;
  td.appendChild(input);
  return td;
}

function makeButton(text, className, id, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = className;
  button.dataset.id = id;
  button.dataset.action = action;
  return button;
}

async function loadBooks() {
  const snapshot = await getDocs(booksRef);
  tbody.innerHTML = "";

  snapshot.forEach((item) => {
    const data = item.data();
    const id = item.id;
    const row = document.createElement("tr");

    row.appendChild(makeCell(data.title, "title"));
    row.appendChild(makeCell(data.author, "author"));
    row.appendChild(makeCell(data.year, "year"));
    row.appendChild(makeCell(data.genre, "genre"));

    const actions = document.createElement("td");
    actions.className = "px-2 py-1 border border-accent whitespace-nowrap";
    actions.appendChild(
      makeButton("✓", "save-btn px-3 py-1 mr-2 font-bold text-primary border border-primary rounded cursor-pointer hover:bg-primary hover:text-surface", id, "save"),
    );
    actions.appendChild(
      makeButton("Удалить", "delete-btn px-3 py-1 text-danger border border-danger rounded cursor-pointer hover:bg-danger hover:text-surface", id, "delete"),
    );
    row.appendChild(actions);

    tbody.appendChild(row);
  });
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage();

  const book = {
    title: form.title.value.trim(),
    author: form.author.value.trim(),
    year: Number(form.year.value),
    genre: form.genre.value.trim(),
  };

  try {
    await addDoc(booksRef, book);
    form.reset();
    await loadBooks();
  } catch (error) {
    showMessage("Не удалось добавить книгу");
  }
});

tbody?.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;

  try {
    if (button.dataset.action === "save") {
      const row = button.closest("tr");
      await updateDoc(doc(db, "books", id), {
        title: row.querySelector('[data-field="title"]').value.trim(),
        author: row.querySelector('[data-field="author"]').value.trim(),
        year: Number(row.querySelector('[data-field="year"]').value),
        genre: row.querySelector('[data-field="genre"]').value.trim(),
      });
    } else if (button.dataset.action === "delete") {
      await deleteDoc(doc(db, "books", id));
    }
    await loadBooks();
  } catch (error) {
    showMessage("Не удалось выполнить операцию");
  }
});

logoutBtn?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "./index.html";
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  const userSnap = await getDoc(doc(db, "users", user.uid));
  if (!userSnap.exists() || userSnap.data().role !== "admin") {
    await signOut(auth);
    window.location.href = "./index.html";
    return;
  }

  try {
    await loadBooks();
  } catch (error) {
    showMessage("Не удалось загрузить книги");
  }
});
