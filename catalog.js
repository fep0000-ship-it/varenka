// ============================================
// Логика каталога с галереей, коллекциями и видео
// ============================================

const grid = document.getElementById("grid");
const filtersBox = document.getElementById("filters");

// Модальное окно
const modal = document.getElementById("myModal");
const modalImg = document.getElementById("modalImg");
const captionText = document.getElementById("caption");
const closeBtn = document.querySelector(".close");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");
const collectionLink = document.getElementById("collectionLink");

let currentImages = [];
let currentIndex = 0;

// Собираем список категорий
const categories = ["Все", ...new Set(products.map(p => p.category))];

// Кнопки фильтров
categories.forEach(cat => {
  const btn = document.createElement("button");
  btn.className = "filter-btn" + (cat === "Все" ? " active" : "");
  btn.textContent = cat;
  btn.onclick = () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    render(cat === "Все" ? products : products.filter(p => p.category === cat));
  };
  filtersBox.appendChild(btn);
});

// Отрисовка карточек
function render(list) {
  grid.innerHTML = "";
  if (list.length === 0) {
    grid.innerHTML = "<p style='color:#7a6a60'>Пока нет товаров в этой категории.</p>";
    return;
  }
  
  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    
    const mainImage = p.images[0]; 
    const secondImage = p.images[1]; 
    // Проверяем, есть ли вторая картинка для переключения (и является ли она картинкой, а не видео)
    const isSecondImageVideo = secondImage ? (secondImage.toLowerCase().endsWith('.mp4') || secondImage.toLowerCase().endsWith('.webm') || secondImage.toLowerCase().endsWith('.mov')) : false;
    const hasMultipleCovers = p.images.length > 1 && !isSecondImageVideo;

    card.innerHTML = `
      <div class="photo">
        <img src="${mainImage}" alt="${p.name}" loading="lazy" class="card-img">
        ${hasMultipleCovers ? `
          <button class="card-arrow left" style="display:none;">&#10094;</button>
          <button class="card-arrow right">&#10095;</button>
        ` : ''}
      </div>
      <div class="body">
        <div class="cat-label">${p.category}</div>
        <h3>${p.name}</h3>
        <p class="desc">${p.description}</p>
        <div class="price">${p.price}</div>
      </div>
    `;

    // Переключение обложек (1-е и 2-е фото) на самой карточке
    if (hasMultipleCovers) {
      const imgEl = card.querySelector(".card-img");
      const btnLeft = card.querySelector(".card-arrow.left");
      const btnRight = card.querySelector(".card-arrow.right");
      let showingSecond = false;

      const switchCover = (e) => {
        e.stopPropagation(); // Останавливаем клик, чтобы не открылась галерея
        showingSecond = !showingSecond;
        imgEl.src = showingSecond ? secondImage : mainImage;
        btnLeft.style.display = showingSecond ? "flex" : "none";
        btnRight.style.display = showingSecond ? "none" : "flex";
      };

      btnRight.onclick = switchCover;
      btnLeft.onclick = switchCover;
    }

    // Клик по карточке (кроме стрелочек) открывает галерею
    card.onclick = (e) => {
      if (e.target.closest('.card-arrow')) return;
      openModal(p);
    };
    
    grid.appendChild(card);
  });
}

// Открытие галереи
function openModal(product) {
  currentImages = product.images;
  currentIndex = 0;
  modal.style.display = "block";
  showMedia(currentImages[currentIndex]); // Вызываем новую функцию
  captionText.innerHTML = product.name;
  
  // Проверяем, есть ли у товара коллекция
  if (product.linkedIds) {
    collectionLink.innerHTML = `<button class="btn-collection" onclick="filterByCollection('${product.linkedIds}')">Собрать полную коллекцию</button>`;
  } else {
    collectionLink.innerHTML = ""; 
  }
}

// Функция для показа картинки ИЛИ видео
function showMedia(src) {
  // Проверяем, является ли файл видео
  const isVideo = src.toLowerCase().endsWith('.mp4') || src.toLowerCase().endsWith('.webm') || src.toLowerCase().endsWith('.mov');
  
  // Ищем или создаем тег video
  let videoEl = document.getElementById("modalVideo");
  if (!videoEl) {
    videoEl = document.createElement("video");
    videoEl.id = "modalVideo";
    videoEl.className = "modal-content";
    videoEl.controls = true;
    videoEl.autoplay = true;
    videoEl.loop = true;
    videoEl.playsInline = true; // Для мобильных
    modal.insertBefore(videoEl, document.querySelector(".close").nextSibling);
  }

  if (isVideo) {
    // Показываем видео, скрываем картинку
    modalImg.style.display = "none";
    videoEl.style.display = "block";
    videoEl.src = src;
    videoEl.play().catch(e => console.log("Ошибка автоплея:", e));
  } else {
    // Показываем картинку, скрываем видео
    if (videoEl) {
      videoEl.style.display = "none";
      videoEl.pause(); // Останавливаем видео, чтобы не играло в фоне
    }
    modalImg.style.display = "block";
    modalImg.src = src;
  }
}

// Функция перехода к конкретной коллекции (по ID товаров)
function filterByCollection(idsString) {
  modal.style.display = "none";
  const ids = idsString.split(',').map(Number);
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  const collectionProducts = products.filter(p => ids.includes(p.id));
  render(collectionProducts);
  document.querySelector(".catalog-header h1").textContent = "Выбранная коллекция";
}

// Закрытие
closeBtn.onclick = () => {
  modal.style.display = "none";
  const videoEl = document.getElementById("modalVideo");
  if (videoEl) videoEl.pause();
};
modal.onclick = (e) => { 
  if (e.target === modal) {
    modal.style.display = "none";
    const videoEl = document.getElementById("modalVideo");
    if (videoEl) videoEl.pause();
  }
};

// Листание
prevBtn.onclick = () => {
  currentIndex = (currentIndex > 0) ? currentIndex - 1 : currentImages.length - 1;
  showMedia(currentImages[currentIndex]);
};
nextBtn.onclick = () => {
  currentIndex = (currentIndex < currentImages.length - 1) ? currentIndex + 1 : 0;
  showMedia(currentImages[currentIndex]);
};

// Поддержка ссылки вида catalog.html?cat=Гирлянды
const params = new URLSearchParams(location.search);
const catParam = params.get("cat");

if (catParam) {
  const searchWord = catParam.toLowerCase();
  const buttons = document.querySelectorAll(".filter-btn");
  
  buttons.forEach(btn => {
    if (btn.textContent.toLowerCase().includes(searchWord)) {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    }
  });

  const filtered = products.filter(p => p.category.toLowerCase().includes(searchWord));
  render(filtered.length > 0 ? filtered : products);
} else {
  render(products);
}
