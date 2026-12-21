// Mailing list: not connected yet. Put the form endpoint URL here to switch it on.
// While this is empty, nothing a visitor types is sent or stored anywhere.
const MAILING_LIST_ENDPOINT = "";

document.querySelectorAll("form.signup").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = form.querySelector(".signup-msg");
    const name = (form.elements.name.value || "").trim();
    const first = name.split(/\s+/)[0] || "there";
    if (!MAILING_LIST_ENDPOINT) {
      msg.textContent = "Thanks, " + first + ". Our mailing list isn't switched on yet, so nothing was sent or saved. Please check back soon.";
      form.reset();
      return;
    }
    try {
      const res = await fetch(MAILING_LIST_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: form.elements.email.value.trim() }) });
      msg.textContent = res.ok ? "Thanks, " + first + ". You're on the list." : "Sorry, that didn't go through. Please try again later.";
      if (res.ok) form.reset();
    } catch (err) { msg.textContent = "Sorry, that didn't go through. Please try again later."; }
  });
});
