const tokenIds = [...Array(10).keys()]; // 0..9
let certificates = [];

async function loadCertificates() {
  const results = [];
  for (const id of tokenIds) {
    try {
      const res = await fetch(`./metadata/${id}.json`);
      const data = await res.json();
      results.push({ id, ...data });
    } catch (e) {
      console.error("Error loading metadata for", id, e);
    }
  }
  certificates = results;
  renderGallery();
}

function renderGallery() {
  const gallery = document.getElementById("gallery");
  gallery.innerHTML = "";

  const searchValue = document.getElementById("searchInput").value.toLowerCase();
  const programFilter = document.getElementById("programFilter").value;
  const gradeFilter = document.getElementById("gradeFilter").value;

  const filtered = certificates.filter(cert => {
    const gradAttr = cert.attributes.find(a => a.trait_type === "Graduate");
    const programAttr = cert.attributes.find(a => a.trait_type === "Program");
    const gradeAttr = cert.attributes.find(a => a.trait_type === "Grade");

    const name = gradAttr ? gradAttr.value.toLowerCase() : "";
    const program = programAttr ? programAttr.value : "";
    const grade = gradeAttr ? gradeAttr.value : "";

    const matchesSearch = name.includes(searchValue);
    const matchesProgram = !programFilter || program === programFilter;
    const matchesGrade = !gradeFilter || grade === gradeFilter;

    return matchesSearch && matchesProgram && matchesGrade;
  });

  if (filtered.length === 0) {
    gallery.innerHTML = "<p>No certificates found.</p>";
    return;
  }

  for (const cert of filtered) {
    const gradAttr = cert.attributes.find(a => a.trait_type === "Graduate");
    const programAttr = cert.attributes.find(a => a.trait_type === "Program");
    const gradeAttr = cert.attributes.find(a => a.trait_type === "Grade");

    const name = gradAttr ? gradAttr.value : "Unknown";
    const program = programAttr ? programAttr.value : "Unknown";
    const grade = gradeAttr ? gradeAttr.value : "?";

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${cert.image}" alt="${cert.name}">
      <h2>${cert.name}</h2>
      <p><strong>Graduate:</strong> ${name}</p>
      <p><strong>Program:</strong> ${program}</p>
      <div class="badges">
        <span class="badge">ID #${cert.id}</span>
        <span class="badge grade-${grade}">Grade ${grade}</span>
      </div>
    `;
    gallery.appendChild(card);
  }
}

document.getElementById("searchInput").addEventListener("input", renderGallery);
document.getElementById("programFilter").addEventListener("change", renderGallery);
document.getElementById("gradeFilter").addEventListener("change", renderGallery);

loadCertificates();
