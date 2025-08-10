document.querySelectorAll('.complete-lesson').forEach(btn=>{
  btn.onclick = () => {
    const course = btn.dataset.course;
    const uid = localStorage.getItem('currentUserUID');
    fetch(`/progress/${uid}/${course}`, { method:'POST' });
  };
});
