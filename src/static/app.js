document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  // Load activities and display them
  async function loadActivities() {
    try {
      const response = await fetch(`/activities?ts=${Date.now()}`, { cache: "no-store" });
      const activities = await response.json();

      activitiesList.innerHTML = "";
      activitySelect.innerHTML = "<option value=''>-- Select an activity --</option>";

      Object.entries(activities).forEach(([name, info]) => {
        // Create activity card
        const card = document.createElement("div");
        card.className = "activity-card";

        const participantCount = info.participants.length;
        const spotsLeft = info.max_participants - participantCount;

        card.innerHTML = `
          <h4>${name}</h4>
          <p>${info.description}</p>
          <p><strong>Schedule:</strong> ${info.schedule}</p>
          <p><strong>Max Participants:</strong> ${info.max_participants}</p>
          <div class="participants-section">
            <strong>Participants (${participantCount}/${info.max_participants}):</strong>
            <span class="spots-left">${spotsLeft} spot${
          spotsLeft !== 1 ? "s" : ""
        } remaining</span>
            <ul class="participants-list">
              ${participantCount > 0
                ? info.participants
                    .map(
                      (email) => `
                        <li class="participant-item">
                          <span class="participant-email">${email}</span>
                          <button
                            type="button"
                            class="participant-remove"
                            title="Remove"
                            aria-label="Unregister ${email}"
                            data-activity="${name}"
                            data-email="${email}"
                          >🗑️</button>
                        </li>`
                    )
                    .join("")
                : '<li><em>No participants yet - be the first!</em></li>'}
            </ul>
          </div>
        `;

        activitiesList.appendChild(card);

        // Add to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      console.error("Error loading activities:", error);
      document.getElementById("activities-list").innerHTML =
        "<p>Error loading activities. Please refresh the page.</p>";
    }
  }

  // Handle signup form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (response.ok) {
        messageDiv.className = "message success";
        messageDiv.textContent = data.message;
        messageDiv.classList.remove("hidden");

        // Reload activities to show updated participant list
        await loadActivities();

        // Reset form
        signupForm.reset();
      } else {
        messageDiv.className = "message error";
        messageDiv.textContent = data.detail || "Error signing up";
        messageDiv.classList.remove("hidden");
      }
    } catch (error) {
      messageDiv.className = "message error";
      messageDiv.textContent = "Error signing up. Please try again.";
      messageDiv.classList.remove("hidden");
    }
  });

  // Handle unregister clicks
  activitiesList.addEventListener("click", async (event) => {
    const button = event.target.closest("button.participant-remove");
    if (!button) return;

    const activity = button.getAttribute("data-activity");
    const email = button.getAttribute("data-email");

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/unregister?email=${encodeURIComponent(email)}`,
        { method: "POST" }
      );

      const data = await response.json();

      if (response.ok) {
        messageDiv.className = "message success";
        messageDiv.textContent = data.message;
        messageDiv.classList.remove("hidden");
        await loadActivities();
      } else {
        messageDiv.className = "message error";
        messageDiv.textContent = data.detail || "Error removing participant";
        messageDiv.classList.remove("hidden");
      }
    } catch (error) {
      messageDiv.className = "message error";
      messageDiv.textContent = "Error removing participant. Please try again.";
      messageDiv.classList.remove("hidden");
    }
  });

  // Initialize app
  loadActivities();
});
