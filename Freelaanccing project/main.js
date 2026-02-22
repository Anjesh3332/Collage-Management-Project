// Load header & footer
fetch('header.html')
  .then(res => res.text())
  .then(data => document.getElementById('header').innerHTML = data);

fetch('footer.html')
  .then(res => res.text())
  .then(data => document.getElementById('footer').innerHTML = data);

// Remove skeleton when image loads
document.querySelectorAll('.img-wrapper img').forEach(img => {
  img.addEventListener('load', () => {
    img.parentElement.classList.remove('skeleton');
    img.style.opacity = '1';
  });
});
