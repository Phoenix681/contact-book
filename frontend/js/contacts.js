const contactForm = $("contact-form");
let editingId = null;
let latestRequest = 0;
let searchTimer;

function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function resetForm() {
  editingId = null;
  contactForm.reset();
  $("form-title").textContent = "New contact";
  contactForm.querySelector("[type=submit]").textContent = "Add contact";
  $("cancel-btn").hidden = true;
}

function startEdit(contact) {
  editingId = contact.id;
  for (const field of ["name", "email", "phone", "company", "category"]) {
    contactForm.elements[field].value = contact[field] ?? "";
  }
  $("form-title").textContent = "Edit contact";
  contactForm.querySelector("[type=submit]").textContent = "Save changes";
  $("cancel-btn").hidden = false;
  contactForm.scrollIntoView({ behavior: "smooth" });
}

async function deleteContact(contact) {
  if (!confirm(`Delete ${contact.name}?`)) return;
  try {
    await apiFetch(`/contacts/${contact.id}`, { method: "DELETE" });
    if (editingId === contact.id) resetForm();
    showMessage("Contact deleted.", "success");
    await loadContacts();
  } catch (error) {
    showMessage(error.message);
  }
}

function contactCard(contact) {
  const info = element("div", "", "info");
  info.append(element("strong", contact.name));
  for (const value of [contact.email, contact.phone, contact.company]) {
    if (value) info.append(element("span", value));
  }

  const edit = element("button", "Edit", "secondary");
  edit.addEventListener("click", () => startEdit(contact));
  const remove = element("button", "Delete", "danger");
  remove.addEventListener("click", () => deleteContact(contact));

  const actions = element("div", "", "actions");
  actions.append(edit, remove);

  const card = element("div", "", "card contact");
  card.append(info, actions);
  return card;
}

async function loadContacts() {
  const requestId = ++latestRequest;
  const params = new URLSearchParams();
  const search = $("search").value.trim();
  const category = $("category-filter").value;
  if (search) params.set("search", search);
  if (category) params.set("category", category);

  $("list-status").textContent = "Loading...";
  try {
    const contacts = await apiFetch(`/contacts?${params}`);
    if (requestId !== latestRequest) return; // a newer search replaced this one

    $("contact-list").replaceChildren();
    let group = "";
    for (const contact of contacts) {
      if (contact.category !== group) {
        group = contact.category;
        $("contact-list").append(element("h3", group));
      }
      $("contact-list").append(contactCard(contact));
    }
    $("list-status").textContent = contacts.length ? "" : "No contacts found.";
  } catch (error) {
    if (requestId !== latestRequest) return;
    $("list-status").textContent = "Could not load contacts.";
    showMessage(error.message);
  }
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(contactForm));
  for (const key in data) data[key] = data[key].trim() || null;

  const id = editingId;
  let saved = false;
  await withLoading(contactForm, async () => {
    await apiFetch(id ? `/contacts/${id}` : "/contacts", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    saved = true;
  });

  if (saved) {
    resetForm();
    showMessage(id ? "Contact updated." : "Contact added.", "success");
    await loadContacts();
  }
});

$("cancel-btn").addEventListener("click", resetForm);
$("category-filter").addEventListener("change", loadContacts);
$("search").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadContacts, 300);
});

document.addEventListener("logged-in", () => {
  resetForm();
  showMessage("");
  $("search").value = "";
  $("category-filter").value = "";
  $("contact-list").replaceChildren();
  loadContacts();
});