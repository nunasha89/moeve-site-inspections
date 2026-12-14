async function load() {
  const res = await fetch("/api/inspections");
  const items = await res.json();
  const list = document.getElementById("list");
  list.textContent = "";
  for (const i of items) {
    const li = document.createElement("li");
    li.textContent = i.site + " | " + i.inspector + " | " + i.note + " ";
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = i.status;
    li.appendChild(tag);
    list.appendChild(li);
  }
}
document.getElementById("f").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  await fetch("/api/inspections", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  e.target.reset();
  load();
});
load();
