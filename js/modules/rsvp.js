function initRsvp() {
  const form = document.querySelector("#rsvpForm");
  const success = document.querySelector("#rsvpSuccess");
  const edit = document.querySelector("#editRsvp");
  const count = document.querySelector("#guestCount");
  const minus = document.querySelector("#guestMinus");
  const plus = document.querySelector("#guestPlus");
  const eventChoices = document.querySelector("#eventsChoice");
  const allEvents = document.querySelector("#allEvents");
  const attendance = [...document.querySelectorAll("input[name='attendance']")];

  const changeCount = (amount) => {
    const next = Math.max(1, Math.min(10, Number(count.value) + amount));
    count.value = next;
  };

  minus?.addEventListener("click", () => changeCount(-1));
  plus?.addEventListener("click", () => changeCount(1));

  attendance.forEach((radio) => radio.addEventListener("change", () => {
    const attending = radio.value === "yes" && radio.checked;
    eventChoices.classList.toggle("is-disabled", !attending);
    eventChoices.querySelectorAll("input").forEach((input) => {
      input.disabled = !attending;
    });
  }));

  allEvents?.addEventListener("change", () => {
    eventChoices.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
      checkbox.checked = allEvents.checked;
    });
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    form.hidden = true;
    success.classList.add("is-visible");
  });

  edit?.addEventListener("click", () => {
    success.classList.remove("is-visible");
    form.hidden = false;
    form.querySelector("input[name='name']")?.focus();
  });
}

initRsvp();
