document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const moviesData = [
    {
      id: 1,
      title: "Ужин в Америке",
      year: 2020,
      imdb: "7.5/10",
      genre: "драма / инди",
      story:
        "Ошметки пиццы на полу чужой кухни, запах пота и дешевого лака для волос.",
      tags: ["грязь", "отбросы", "солнце", "чужой дом"],
      poster: "assets/images/dinner_in_america.jpg",
      trailerSearch: "Ужин в Америке 2020 трейлер",
    },
    {
      id: 2,
      title: "Солнцестояние",
      year: 2019,
      imdb: "7.1/10",
      genre: "ужасы / фолк",
      story:
        "Бесконечный светлый день, от которого тошнит. Трава под босыми ногами. Цветочные венки, гниющие на солнце.",
      tags: ["hopecore", "свет", "жертва", "ритуал", "улыбка"],
      poster: "assets/images/midsommar.jpg",
      trailerSearch: "Midsommar 2019 official trailer",
    },
    {
      id: 3,
      title: "Ведьма",
      year: 2015,
      imdb: "7/10",
      genre: "ужасы / исторический",
      story:
        "Холодный каменный пол, запах сырой шерсти и прогорклого масла, страх в горле.",
      tags: ["losercore", "изгой", "лес", "ритуал", "освобождение"],
      poster: "assets/images/witch.jpg",
      trailerSearch: "The Witch 2015 official trailer",
    },
    {
      id: 4,
      title: "Прерванная жизнь",
      year: 1999,
      imdb: "7.3/10",
      genre: "драма / психология",
      story:
        "Запах казенных сигарет и лекарств. Желтые стены палаты. Рисунки ногтями на стенах.",
      tags: ["больница", "безумие", "свобода", "рисунки", "изоляция"],
      poster: "assets/images/girl_interrupted.jpg",
      trailerSearch: "Girl Interrupted 1999 trailer",
    },
    {
      id: 5,
      title: "Я верю в единорогов",
      year: 2014,
      imdb: "6.4/10",
      genre: "инди / романтика",
      story:
        "Агрессивная краска на серой стене. Неловкое молчание в машине, все кончится плохо.",
      tags: ["рана", "игра", "агрессия", "машина"],
      poster: "assets/images/unicorns.jpg",
      trailerSearch: "I Believe in Unicorns 2014 trailer",
    },
    {
      id: 6,
      title: "Маленькая мисс Саншайн",
      year: 2006,
      imdb: "7.8/10",
      genre: "драма / комедия",
      story:
        "Запах бензина и жареных чипсов в фургоне. Семья ненавидит друг друга, но толкает машину в гору, стыд и нежность одновременно.",
      tags: ["hopecore", "семья", "уродство", "дорога", "танец"],
      poster: "assets/images/miss_sunshine.jpg",
      trailerSearch: "Little Miss Sunshine 2006 trailer",
    },
  ];

  const $ = (selector, root = document) => root.querySelector(selector);

  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  const cardsContainer = $(".cards-container");
  const searchForm = $(".search-container form");
  const searchInput = $("#mood-input") || $(".search-container input");

  const STORAGE_ONBOARDING = "moodframe_onboarding_seen";
  const STORAGE_COLLECTIONS = "moodframe_collections";

  let currentFilteredMovies = [...moviesData];
  let currentModalMovie = null;

  $$(".movie-card").forEach((card) => {
    const title = $("h3", card)?.textContent.trim().toLocaleLowerCase("ru");
    const image = $("img", card);

    const movie = moviesData.find(
      (item) => item.title.toLocaleLowerCase("ru") === title,
    );

    if (movie && image?.getAttribute("src")) {
      movie.poster = image.getAttribute("src");
    }
  });

  const escapeHTML = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );

  const getSelectedTags = () =>
    $$('input[name="mood-tag"]:checked').map((checkbox) =>
      checkbox.value.toLocaleLowerCase("ru"),
    );

  function setupSearchAndFilterUI() {
    if (!searchForm || !searchInput) return;

    let inputRow = $(".search-input-row", searchForm);

    if (!inputRow) {
      inputRow = document.createElement("div");
      inputRow.className = "search-input-row";

      searchInput.parentNode.insertBefore(inputRow, searchInput);
      inputRow.appendChild(searchInput);
    }

    let filterButton = $(".btn-filter-toggle", inputRow);

    if (!filterButton) {
      filterButton = document.createElement("button");
      filterButton.type = "button";
      filterButton.className = "btn-filter-toggle";

      filterButton.setAttribute("aria-label", "Открыть фильтр по тегам");

      filterButton.setAttribute("aria-expanded", "false");

      filterButton.innerHTML = `
        <svg width="28" height="28" viewBox="0 0 24 24"
          fill="currentColor" aria-hidden="true">
          <path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z"></path>
        </svg>
      `;

      inputRow.appendChild(filterButton);
    }

    const allTags = [
      "солнце",
      "освобождение",
      "чужой дом",
      "больница",
      "hopecore",
      "безумие",
      "жертва",
      "изоляция",
      "ритуал",
      "агрессия",
      "losercore",
      "семья",
      "изгой",
      "дорога",
      "лес",
      "грязь",
      "свобода",
      "свет",
      "улыбка",
      "машина",
      "танец",
      "рана",
    ];

    let popover = $(".tags-popover", inputRow);

    if (!popover) {
      popover = document.createElement("div");
      popover.className = "tags-popover";

      popover.innerHTML = `
        <div class="tags-popover-header">
          <span>ТЕГИ</span>

          <svg width="22" height="22" viewBox="0 0 24 24"
            fill="#122019" aria-hidden="true">
            <path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z"></path>
          </svg>
        </div>

        <div class="tags-grid-2col">
          ${allTags
            .map(
              (tag) => `
            <label>
              <input type="checkbox"
                name="mood-tag"
                value="${escapeHTML(tag)}">

              <span>${escapeHTML(tag)}</span>
            </label>
          `,
            )
            .join("")}
        </div>
      `;

      inputRow.appendChild(popover);
    }

    $(".filters-section")?.classList.add("is-hidden");

    const closePopover = () => {
      popover.classList.remove("open");
      filterButton.classList.remove("active");

      filterButton.setAttribute("aria-expanded", "false");
    };

    filterButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const willOpen = !popover.classList.contains("open");

      popover.classList.toggle("open", willOpen);
      filterButton.classList.toggle("active", willOpen);

      filterButton.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (event) => {
      if (
        !popover.contains(event.target) &&
        !filterButton.contains(event.target)
      ) {
        closePopover();
      }
    });

    popover.addEventListener("change", (event) => {
      if (event.target.matches('input[name="mood-tag"]')) {
        performSearch();
      }
    });

    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();

      closePopover();
      performSearch();

      $(".movies-grid")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    searchInput.setAttribute("autocomplete", "off");

    searchInput.setAttribute(
      "placeholder",
      "например: свет, одиночество, дорога...",
    );
  }

  function normalizeText(value) {
    return String(value || "")
      .toLocaleLowerCase("ru")
      .replace(/ё/g, "е")
      .replace(/[^\p{L}\p{N}\s-]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function performSearch() {
    const query = normalizeText(searchInput?.value);
    const selectedTags = getSelectedTags();

    const queryWords = query.split(/[\s-]+/).filter((word) => word.length > 2);

    if (!queryWords.length && !selectedTags.length) {
      currentFilteredMovies = [...moviesData];
      renderCards(currentFilteredMovies);
      return;
    }

    const ranked = moviesData.map((movie) => {
      const searchable = normalizeText(
        [movie.title, movie.genre, movie.story, ...movie.tags].join(" "),
      );

      let score = 0;

      selectedTags.forEach((tag) => {
        if (
          movie.tags.some((movieTag) =>
            normalizeText(movieTag).includes(normalizeText(tag)),
          )
        ) {
          score += 5;
        }
      });

      queryWords.forEach((word) => {
        if (searchable.includes(word)) {
          score += 2;
        } else if (word.length > 4 && searchable.includes(word.slice(0, -1))) {
          score += 1;
        }
      });

      return { movie, score };
    });

    currentFilteredMovies = ranked
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.movie.id - b.movie.id)
      .map((item) => item.movie);

    renderCards(currentFilteredMovies);
  }

  function renderCards(movies) {
    if (!cardsContainer) return;
    cardsContainer.innerHTML = "";

    if (!movies.length) {
      const empty = document.createElement("div");
      empty.className = "empty-results-msg";
      empty.textContent =
        "По вашему настроению пока ничего не нашлось. Попробуйте изменить запрос или убрать часть тегов.";
      cardsContainer.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();

    movies.forEach((movie) => {
      const card = document.createElement("article");
      card.className = "movie-card";
      card.dataset.id = String(movie.id);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Подробнее о фильме «${movie.title}»`);

      card.innerHTML = `
        <img src="${escapeHTML(movie.poster)}" alt="Кадр или постер фильма «${escapeHTML(movie.title)}»" loading="lazy">
        <div class="movie-card-default">
          <div class="card-title-wrap">
            <h3>${escapeHTML(movie.title)}</h3>
            <span class="year">${movie.year}</span>
          </div>
          <div class="imdb-rating">IMDB ${escapeHTML(movie.imdb)}</div>
        </div>
        <div class="movie-card-hover">
          <div class="card-info-top">
            <div class="card-title-wrap">
              <h3>${escapeHTML(movie.title)}</h3>
              <span class="year">${movie.year}</span>
            </div>
            <div class="imdb-rating">IMDB ${escapeHTML(movie.imdb)}</div>
          </div>
          <div class="movie-details">
            <div class="genre">${escapeHTML(movie.genre)}</div>
            <div class="story">${escapeHTML(movie.story)}</div>
            <div class="tags">Теги: ${movie.tags.map(escapeHTML).join(", ")}.</div>
          </div>
        </div>`;

      card.addEventListener("click", () => {
        if (
          window.matchMedia("(hover: none)").matches &&
          !card.classList.contains("is-tapped")
        ) {
          $$(".movie-card.is-tapped").forEach((item) =>
            item.classList.remove("is-tapped"),
          );
          card.classList.add("is-tapped");
          return;
        }
        openMovieModal(movie);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMovieModal(movie);
        }
      });

      fragment.appendChild(card);
    });

    cardsContainer.appendChild(fragment);
  }

  function setupCarousel() {
    const previous = $("#scroll-prev");
    const next = $("#scroll-next");

    const move = (direction) => {
      const card = $(".movie-card", cardsContainer || document);
      if (!cardsContainer || !card) return;

      const gap = parseFloat(getComputedStyle(cardsContainer).gap) || 20;

      cardsContainer.scrollBy({
        left: direction * (card.getBoundingClientRect().width + gap),
        behavior: "smooth",
      });
    };

    previous?.addEventListener("click", () => move(-1));
    next?.addEventListener("click", () => move(1));
  }

  function setupResultButtons() {
    $$(".results-controls .btn-secondary").forEach((button) => {
      const label = button.textContent.toLocaleLowerCase("ru");

      if (label.includes("перемеш")) {
        button.addEventListener("click", () => {
          const shuffled = [...currentFilteredMovies];

          for (let i = shuffled.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }

          currentFilteredMovies = shuffled;
          renderCards(currentFilteredMovies);

          cardsContainer?.scrollTo({
            left: 0,
            behavior: "smooth",
          });
        });
      } else if (label.includes("сохран")) {
        button.addEventListener("click", openSaveCollectionModal);
      }
    });
  }

  function openMovieModal(movie) {
    currentModalMovie = movie;

    let overlay = $("#movie-detail-modal");

    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "mf-overlay";
      overlay.id = "movie-detail-modal";
      document.body.appendChild(overlay);
    }

    const similar = moviesData
      .filter((item) => item.id !== movie.id)
      .map((item) => ({
        movie: item,
        common: item.tags.filter((tag) => movie.tags.includes(tag)).length,
      }))
      .sort((a, b) => b.common - a.common)
      .slice(0, 3)
      .map((item) => item.movie);

    overlay.innerHTML = `
      <section class="mf-modal-card" role="dialog" aria-modal="true" aria-labelledby="movie-modal-title">
        <button class="btn-close-modal" type="button" aria-label="Закрыть">&times;</button>

        <img src="${escapeHTML(movie.poster)}" alt=""
          style="width:100%;max-height:280px;object-fit:cover;border-radius:12px;margin-bottom:16px">

        <h2 class="save-modal-title" id="movie-modal-title">
          ${escapeHTML(movie.title)}
          <span style="font-size:.65em">(${movie.year})</span>
        </h2>

        <p class="save-modal-subtitle">
          ${escapeHTML(movie.genre)} · IMDb ${escapeHTML(movie.imdb)}
        </p>

        <p style="margin:16px 0;line-height:1.5">
          ${escapeHTML(movie.story)}
        </p>

        <p style="font-size:14px;margin-bottom:18px">
          Теги: ${movie.tags.map(escapeHTML).join(", ")}
        </p>

        <a class="btn-primary"
          style="display:inline-block;text-decoration:none;font-size:22px;padding:8px 20px"
          target="_blank"
          rel="noopener noreferrer"
          href="https://www.youtube.com/results?search_query=${encodeURIComponent(movie.trailerSearch)}">
          Найти трейлер
        </a>

        <div class="saved-collections-wrap">
          <h3 class="saved-collections-heading">
            Похожие по настроению
          </h3>

          <div class="similar-movies-list">
            ${similar
              .map(
                (item) => `
              <button type="button"
                class="btn-secondary similar-movie"
                data-movie-id="${item.id}"
                style="display:block;width:100%;margin-top:8px;text-align:left;font-size:18px">
                ${escapeHTML(item.title)} · ${escapeHTML(item.genre)}
              </button>
            `,
              )
              .join("")}
          </div>
        </div>
      </section>`;

    overlay.classList.add("active");

    $(".btn-close-modal", overlay).addEventListener("click", () => {
      overlay.classList.remove("active");
    });

    overlay.addEventListener(
      "click",
      (event) => {
        if (event.target === overlay) {
          overlay.classList.remove("active");
        }
      },
      { once: true },
    );

    $$(".similar-movie", overlay).forEach((button) => {
      button.addEventListener("click", () => {
        const selected = moviesData.find(
          (item) => item.id === Number(button.dataset.movieId),
        );

        if (selected) openMovieModal(selected);
      });
    });
  }

  function readCollections() {
    try {
      const parsed = JSON.parse(
        localStorage.getItem(STORAGE_COLLECTIONS) || "[]",
      );

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function openSaveCollectionModal() {
    let modal = $("#save-collection-modal");

    if (!modal) {
      modal = document.createElement("div");
      modal.className = "mf-overlay";
      modal.id = "save-collection-modal";
      document.body.appendChild(modal);
    }

    const savedCollections = readCollections();

    function renderModalContent() {
      modal.innerHTML = `
        <section class="mf-modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-modal-heading">

          <button class="btn-close-modal"
            id="close-save-modal"
            type="button"
            aria-label="Закрыть">
            &times;
          </button>

          <h2 class="save-modal-title" id="save-modal-heading">
            Сохранить подборку
          </h2>

          <p class="save-modal-subtitle">
            Дайте название текущему настроению
            (${currentFilteredMovies.length} фильмов):
          </p>

          <form id="save-collection-form">
            <input class="save-input"
              id="collection-name-input"
              type="text"
              maxlength="60"
              placeholder="например, тихая тревога"
              required>

            <button class="btn-primary save-submit-btn" type="submit">
              Сохранить список
            </button>
          </form>

          <div class="saved-collections-wrap">
            <h3 class="saved-collections-heading">
              Ваши сохраненные подборки
            </h3>

            ${
              savedCollections.length === 0
                ? '<p class="saved-empty-text">Пока нет сохраненных подборок</p>'
                : savedCollections
                    .map(
                      (collection, index) => `
                <div class="saved-list-item">
                  <div>
                    <div class="saved-item-name">
                      ${escapeHTML(collection.name)}
                    </div>

                    <div class="saved-item-movies">
                      ${(collection.movies || []).map(escapeHTML).join(", ")}
                    </div>
                  </div>

                  <button type="button"
                    class="btn-delete-saved"
                    data-delete="${index}"
                    aria-label="Удалить подборку">
                    &times;
                  </button>
                </div>
              `,
                    )
                    .join("")
            }
          </div>
        </section>`;

      $("#close-save-modal", modal).addEventListener("click", () => {
        modal.classList.remove("active");
      });

      $("#save-collection-form", modal).addEventListener("submit", (event) => {
        event.preventDefault();

        const nameInput = $("#collection-name-input", modal);
        const name = nameInput.value.trim();

        if (!name) {
          nameInput.focus();
          return;
        }

        if (!currentFilteredMovies.length) {
          nameInput.setCustomValidity("Сначала найдите фильмы для подборки");

          nameInput.reportValidity();
          return;
        }

        savedCollections.unshift({
          name,
          movies: currentFilteredMovies.map((item) => item.title),
          createdAt: new Date().toISOString(),
        });

        try {
          localStorage.setItem(
            STORAGE_COLLECTIONS,
            JSON.stringify(savedCollections),
          );
        } catch {
          alert(
            "Не удалось сохранить подборку. Проверьте настройки хранилища браузера.",
          );
        }

        renderModalContent();
      });

      $$("[data-delete]", modal).forEach((button) => {
        button.addEventListener("click", () => {
          savedCollections.splice(Number(button.dataset.delete), 1);

          localStorage.setItem(
            STORAGE_COLLECTIONS,
            JSON.stringify(savedCollections),
          );

          renderModalContent();
        });
      });
    }

    renderModalContent();
    modal.classList.add("active");

    modal.onclick = (event) => {
      if (event.target === modal) {
        modal.classList.remove("active");
      }
    };
  }

  function createOnboardingStories() {
    if ($("#onboarding-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "mf-overlay";
    overlay.id = "onboarding-overlay";

    overlay.innerHTML = `
      <section class="onboarding-story-box"
        role="dialog"
        aria-modal="true"
        aria-label="Как пользоваться MoodFrame">

        <div class="story-progress" aria-hidden="true">
          <span class="story-bar active"></span>
          <span class="story-bar"></span>
        </div>

        <button class="btn-close-modal"
          id="close-onboarding"
          type="button"
          aria-label="Закрыть онбординг">
          &times;
        </button>

        <!-- ПЕРВАЯ СТОРИС -->

        <article class="story-slide active" data-slide="0">

          <h2 class="story-title">
            ДОБРО ПОЖАЛОВАТЬ НА MOODFRAME!
          </h2>

          <div class="story-step-title">
            1. ОПИШИТЕ СОСТОЯНИЕ, КОТОРОЕ ХОТИТЕ ОЩУТИТЬ
          </div>

          <p class="story-handwritten">
            Введите ассоциативный ряд или короткое описание настроения
          </p>

          <div class="story-mock-input" aria-hidden="true"></div>

          <p class="story-step-title">
            2. НЕ ЗНАЕТЕ, С ЧЕГО НАЧАТЬ? ВЫБЕРИТЕ ТЕГИ
          </p>

          <div class="story-mock-row">

            <p class="story-handwritten">
              Нажмите на значок фильтра рядом со строкой поиска
            </p>

            <div class="story-mock-tags">
              <strong>ТЕГИ　▼</strong><br>
              □ солнце　 □ свобода<br>
              □ ритуал　 □ дорога<br>
              □ изгой　 □ семья
            </div>

          </div>

          <div class="story-mock-row story-mock-row-center">
            <span class="story-mock-btn">
              ПОИСК
            </span>
          </div>

          <p class="story-handwritten story-col-right">
            Нажмите «Поиск» — и подборка готова
          </p>

        </article>

        <!-- ВТОРАЯ СТОРИС -->

        <article class="story-slide" data-slide="1">

          <h2 class="story-title">
            ВАША ПОДБОРКА ГОТОВА
          </h2>

          <div class="story-step-title">
            3. ЛИСТАЙТЕ ФИЛЬМЫ И ИЗУЧАЙТЕ ИХ АТМОСФЕРУ
          </div>

          <div class="story-mock-carousel" aria-hidden="true">

            <img src="assets/images/witch.jpg" alt="">

            <img src="assets/images/midsommar.jpg" alt="">

            <img src="assets/images/miss_sunshine.jpg" alt="">

          </div>

          <p class="story-handwritten">
            Листайте карусель стрелками. На компьютере наведите курсор,
            а на телефоне коснитесь карточки, чтобы прочитать описание.
          </p>

          <div class="story-step-title">
            4. СОХРАНЯЙТЕ ИЛИ ПЕРЕМЕШИВАЙТЕ ПОДБОРКУ
          </div>

          <div class="story-mock-row story-mock-row-center">

            <span class="story-mock-btn story-mock-btn-irch">
              Перемешать
            </span>

            <span class="story-mock-btn story-mock-btn-irch">
              Сохранить
            </span>

          </div>

          <p class="story-handwritten">
            «Перемешать» покажет другие фильмы по вашему запросу.
            «Сохранить» добавит подборку в ваш список в этом браузере.
          </p>

          <p class="story-step-title">
            ПРИЯТНОГО ПРОСМОТРА!
          </p>

          <p class="story-handwritten">
            Онбординг всегда можно открыть снова через пункт меню
            в шапке сайта.
          </p>

        </article>

        <!-- ПЕРЕКЛЮЧЕНИЕ СЛАЙДОВ -->

        <div class="story-nav-arrows">

          <button
            class="story-arrow-btn is-hidden-btn"
            id="story-prev"
            type="button"
            aria-label="Предыдущий слайд">
            ❮
          </button>

          <button
            class="story-arrow-btn"
            id="story-next"
            type="button"
            aria-label="Следующий слайд">
            ❯
          </button>

        </div>

      </section>
    `;

    document.body.appendChild(overlay);

    const slides = $$(".story-slide", overlay);
    const bars = $$(".story-bar", overlay);

    const previous = $("#story-prev", overlay);
    const next = $("#story-next", overlay);
    const close = $("#close-onboarding", overlay);

    let activeSlide = 0;
    let touchStartX = null;

    function showSlide(index) {
      activeSlide = Math.max(0, Math.min(index, slides.length - 1));

      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("active", slideIndex === activeSlide);
      });

      bars.forEach((bar, barIndex) => {
        bar.classList.toggle("active", barIndex <= activeSlide);
      });

      previous.classList.toggle("is-hidden-btn", activeSlide === 0);

      const isLast = activeSlide === slides.length - 1;

      next.textContent = isLast ? "ГОТОВО" : "❯";

      next.classList.toggle("is-done", isLast);

      next.setAttribute(
        "aria-label",
        isLast ? "Завершить онбординг" : "Следующий слайд",
      );
    }

    function closeOnboarding() {
      overlay.classList.remove("active");

      try {
        localStorage.setItem(STORAGE_ONBOARDING, "true");
      } catch {}
    }

    previous.addEventListener("click", () => {
      showSlide(activeSlide - 1);
    });

    next.addEventListener("click", () => {
      if (activeSlide < slides.length - 1) {
        showSlide(activeSlide + 1);
      } else {
        closeOnboarding();
      }
    });

    close.addEventListener("click", closeOnboarding);

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        closeOnboarding();
      }
    });

    const storyBox = $(".onboarding-story-box", overlay);

    storyBox.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true },
    );

    storyBox.addEventListener(
      "touchend",
      (event) => {
        if (touchStartX === null) return;

        const deltaX = event.changedTouches[0].clientX - touchStartX;

        if (Math.abs(deltaX) > 55) {
          showSlide(activeSlide + (deltaX < 0 ? 1 : -1));
        }

        touchStartX = null;
      },
      { passive: true },
    );

    function openOnboarding(event) {
      event?.preventDefault();

      showSlide(0);
      overlay.classList.add("active");
    }

    let hasSeenOnboarding = false;

    try {
      hasSeenOnboarding = localStorage.getItem(STORAGE_ONBOARDING) === "true";
    } catch {
      hasSeenOnboarding = false;
    }

    if (!hasSeenOnboarding) {
      openOnboarding();
    }

    $$("header nav a").forEach((link, index) => {
      if (
        link.textContent.toLocaleLowerCase("ru").includes("онбординг") ||
        index === 1
      ) {
        link.addEventListener("click", openOnboarding);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      $$(".mf-overlay.active").forEach((overlay) => {
        overlay.classList.remove("active");
      });

      $$(".movie-card.is-tapped").forEach((card) => {
        card.classList.remove("is-tapped");
      });
    }
  });

  setupSearchAndFilterUI();

  renderCards(currentFilteredMovies);

  setupCarousel();

  setupResultButtons();

  createOnboardingStories();
});
