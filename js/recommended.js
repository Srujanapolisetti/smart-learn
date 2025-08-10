const email = localStorage.getItem('userEmail');
fetch(`/recommend/${email}`)
  .then(res => res.json())
  .then(({ recommendations }) => {
    const container = document.getElementById('videoContainer');
    recommendations.forEach(r => {
      const section = document.createElement('div');
      section.innerHTML = `
        <h4>${r.course}</h4>
        <p>${r.text.slice(0,200)}…</p>
        ${r.videos.map(v=>`<iframe src="${v}"></iframe>`).join('')}
      `;
      container.appendChild(section);
    });
  });
