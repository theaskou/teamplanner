import { fetchEmployees } from "/lib/employees.js";
import { findGroupsPowerSet } from "/algorithm/powerset.js";

const tableBody = document.getElementById("table-body");
const resultsDiv = document.getElementById("results");

// Load and initialize application
(async () => {
  try {
    // Fetch employee data from backend
    const employees = await fetchEmployees();

    // Render employee table
    let rowElements = "";
    for (const [name, skills] of employees) {
      rowElements += `<tr>
          <td class="pl-5 text-gray-700">${name}</td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("A") ? "checked" : ""} /></td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("B") ? "checked" : ""} /></td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("C") ? "checked" : ""} /></td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("D") ? "checked" : ""} /></td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("E") ? "checked" : ""} /></td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("F") ? "checked" : ""} /></td>
          <td class="text-center"><input type="checkbox" class="accent-emerald-600" ${skills.has("G") ? "checked" : ""} /></td>
        </tr>`;
    }
    tableBody.innerHTML = rowElements;

    // Set up event listeners
    const submitButton = document.getElementById("submit-button");
    const checkboxes = document.querySelectorAll(
      '#team-filters input[type="checkbox"]',
    );

    submitButton.addEventListener("click", () => {
      if (resultsDiv) {
        resultsDiv.innerHTML = "";
      }
      const selected = [];

      checkboxes.forEach((checkbox) => {
        if (checkbox.checked) {
          selected.push(checkbox.value);
        }
      });
      const requiredSkills = new Set(selected);
      const results = findGroupsPowerSet(employees, requiredSkills);

      displayResults(results);
    });
  } catch (error) {
    console.error("Failed to load employees:", error);
    tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-red-600 p-4">
      Failed to load employee data. Please ensure the backend server is running.
    </td></tr>`;
  }
})();

function displayResults(results) {
  const resultsDiv = document.getElementById("results");

  if (results.length === 0) {
    resultsDiv.innerHTML =
      "<p>Ingen teams fundet med de påkrævede kompetencer.</p>";
    return;
  }

  let html = `<h3>${results.length} teams fundet.</h3><ul>`;

  results.forEach((group, index) => {
    html += `<li><strong>Team ${index + 1}:</strong> ${group.join(", ")}</li>`;
  });

  html += "</ul>";
  resultsDiv.innerHTML = html;
}
