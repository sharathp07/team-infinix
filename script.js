document.addEventListener("DOMContentLoaded", () => {
  // ---------------- Registration Page ----------------
  const form = document.getElementById("registrationForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Collect form data (fingerprint removed)
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const voterid = form.voterid.value.trim();
      const aadhaar = form.aadhaar.value.trim();

      // Create voter object (fingerprint removed)
      const person = { name, phone, voterid, aadhaar };

      // Save to localStorage
      let voters = JSON.parse(localStorage.getItem("voters")) || [];
      voters.push(person);
      localStorage.setItem("voters", JSON.stringify(voters));

      alert("Registration submitted successfully!");

      // Redirect to results page
      window.location.href = "results.html";
    });
  }

  // ---------------- Voting Page ----------------
  const voteForm = document.getElementById("voteForm");
  if (voteForm) {
    voteForm.addEventListener("submit", function (e) {
      e.preventDefault();

      // Collect vote data (fingerprint replaced with aadhaar)
      const voterid = voteForm.voterid.value.trim();
      const aadhaar = voteForm.aadhaar.value.trim();
      const party = voteForm.party.value;
      const messageBox = document.getElementById("voteMessage");

      let voters = JSON.parse(localStorage.getItem("voters")) || [];
      let votes = JSON.parse(localStorage.getItem("votes")) || [];

      const voter = voters.find(v => v.voterid === voterid);

      if (voter) {
        // Match Aadhaar number instead of fingerprint
        if (voter.aadhaar === aadhaar) {
          // Prevent duplicate voting
          const alreadyVoted = votes.find(v => v.voterid === voterid);
          if (alreadyVoted) {
            messageBox.style.color = "orange";
            messageBox.textContent = "⚠️ You have already voted!";
            return;
          }

          // Save vote
          votes.push({ voterid, party });
          localStorage.setItem("votes", JSON.stringify(votes));

          messageBox.style.color = "lightgreen";
          messageBox.textContent = `✅ Vote successful! Confirmation sent to ${voter.phone}`;
        } else {
          messageBox.style.color = "red";
          messageBox.textContent = "🚨 Aadhaar mismatch! Alert sent to nearest police station.";
        }
      } else {
        messageBox.style.color = "red";
        messageBox.textContent = "❌ Voter ID not found! Alert sent to nearest police station.";
      }
    });
  }

  // ---------------- Results Page ----------------
  const resultsTable = document.getElementById("resultsTable");
  if (resultsTable) {
    let voters = JSON.parse(localStorage.getItem("voters")) || [];
    const tbody = resultsTable.querySelector("tbody");

    // Insert registered voters into table (fingerprint column removed)
    voters.forEach((voter, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${voter.name}</td>
        <td>${voter.phone}</td>
        <td>${voter.voterid}</td>
        <td>${voter.aadhaar}</td>
      `;
      tbody.appendChild(row);
    });

    // Show total registered voters (vote count)
    const voteCount = document.getElementById("voteCount");
    if (voteCount) {
      voteCount.textContent = voters.length;
    }

    // ---------------- Party Results ----------------
    const partyResultsDiv = document.getElementById("partyResults");
    if (partyResultsDiv) {
      let votes = JSON.parse(localStorage.getItem("votes")) || [];
      let parties = {};

      // Count votes
      votes.forEach(v => {
        parties[v.party] = (parties[v.party] || 0) + 1;
      });

      let totalVotes = votes.length;
      let highestParty = null;
      let highestVotes = 0;

      let html = "<ul>";
      for (let p in parties) {
        let percent = ((parties[p] / totalVotes) * 100).toFixed(1);
        html += `<li>${p}: ${parties[p]} votes (${percent}%)</li>`;
        if (parties[p] > highestVotes) {
          highestVotes = parties[p];
          highestParty = p;
        }
      }
      html += "</ul>";

      if (highestParty) {
        html += `<p><strong>🏆 Leading Party: ${highestParty}</strong></p>`;
      }

      partyResultsDiv.innerHTML = html;
    }
  }
});