const grid = document.querySelector('.grid');

const msnry = new Masonry(grid, {
  itemSelector: '.grid-item',
  gutter: 10
});

let items = [];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function resizeImage(file, maxWidth, maxHeight, callback) {
  const img = new Image();
  img.onload = function() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    let { width, height } = img;
    if (width > height) {
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
    } else {
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }
    }
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);
    canvas.toBlob((blob) => callback(blob, width, height), 'image/jpeg', 0.8);
  };
  img.src = URL.createObjectURL(file);
}

async function addItem() {
  const textInput = document.getElementById('text').value || 'Item';
  let w = parseInt(document.getElementById('w').value) || 200;
  let h = parseInt(document.getElementById('h').value) || 150;
  const imageInput = document.getElementById('image');

  // Clamp sizes
  w = clamp(w, 100, 400);
  h = clamp(h, 100, 400);

  const id = Date.now() + Math.random();

  if (imageInput.files.length > 0) {
    // Add image
    const file = imageInput.files[0];
    resizeImage(file, 200, 200, async (blob, resizedW, resizedH) => {
      const reader = new FileReader();
      reader.onload = async function() {
        const src = reader.result;
        const data = { id, type: 'image', src, w: resizedW, h: resizedH };
        items.push(data);

        const el = document.createElement('div');
        el.className = 'grid-item';
        el.style.width = resizedW + 'px';
        el.style.height = resizedH + 'px';
        el.dataset.id = id;
        const img = document.createElement('img');
        img.src = src;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        el.appendChild(img);

        grid.appendChild(el);
        msnry.appended(el);
        msnry.layout();

        await fetch('save.php', {
          method: 'POST',
          body: JSON.stringify(items)
        });
      };
      reader.readAsDataURL(blob);
    });
  } else {
    // Add text
    const data = { id, type: 'text', text: textInput, w, h };
    items.push(data);

    const el = document.createElement('div');
    el.className = 'grid-item';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.dataset.id = id;
    el.textContent = textInput;

    grid.appendChild(el);
    msnry.appended(el);
    msnry.layout();

    await fetch('save.php', {
      method: 'POST',
      body: JSON.stringify(items)
    });
  }

  // Clear inputs
  document.getElementById('text').value = '';
  document.getElementById('w').value = '';
  document.getElementById('h').value = '';
  imageInput.value = '';
}

function clearItems() {
  grid.querySelectorAll('.grid-item').forEach(el => el.remove());
  
  items = [];
  
  fetch('save.php', {
    method: 'POST',
    body: JSON.stringify(items)
  });
  

  msnry.layout();
}

async function load() {
  const res = await fetch('load.php');
  items = await res.json();

  const existingItems = Array.from(grid.querySelectorAll('.grid-item'));
  msnry.remove(existingItems);
  existingItems.forEach(el => el.remove());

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
  });

  msnry.appended(grid.querySelectorAll('.grid-item'));
  msnry.layout();
}

load();
setInterval(load, 6000);
