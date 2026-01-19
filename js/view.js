const grid = document.querySelector('.grid');

const msnry = new Masonry(grid, {
  itemSelector: '.grid-item',
  gutter: 10
});

// Add click event for deleting items
grid.addEventListener('click', async function(event) {
  const item = event.target.closest('.grid-item');
  if (item) {
    const id = item.dataset.id;
    msnry.remove(item);
    msnry.layout();
    // Send delete request
    await fetch('delete.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'id=' + encodeURIComponent(id)
    });
  }
});

// Add hover effect
grid.addEventListener('mouseenter', function(event) {
  const item = event.target.closest('.grid-item');
  if (item) {
    item.classList.add('highlight');
  }
}, true);

grid.addEventListener('mouseleave', function(event) {
  const item = event.target.closest('.grid-item');
  if (item) {
    item.classList.remove('highlight');
  }
}, true);

async function load() {
  const res = await fetch('load.php');
  const items = await res.json();

  const existingItems = Array.from(grid.querySelectorAll('.grid-item'));
  msnry.remove(existingItems);

  items.forEach(i => {
    const el = document.createElement('div');
    el.className = 'grid-item';
    el.style.width = i.w + 'px';
    el.style.height = i.h + 'px';
    el.dataset.id = i.id;

    if (i.type === 'image') {
      const img = document.createElement('img');
      img.src = i.src;
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      el.appendChild(img);
    } else {
      el.textContent = i.text;
    }

    grid.appendChild(el);
    msnry.appended(el);
  });

  msnry.layout();
}

setInterval(load, 6000);
load();


