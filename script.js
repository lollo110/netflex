const API_KEY = 'bd4b3699710fd93834f02cdd5f71e73f';
const POPULAR_URL = 'https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc';
const SEARCH_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const search = document.getElementById('searchBar');
const moviesGrid = document.getElementById('movies-grid');
const textLoading = document.getElementById('loading');
const spinner = document.getElementById('load');

// Charger les films populaires au démarrage
window.addEventListener('DOMContentLoaded', loadPopularMovies);

async function loadPopularMovies() {
  spinner.style.display = "flex";
  textLoading.textContent = "";
  try {
    const res = await fetch(`${POPULAR_URL}&api_key=${API_KEY}&language=fr-FR`);
    const data = await res.json();
    renderMovies(data.results);
  } catch (err) {
    console.error(err);
    moviesGrid.innerHTML = "<h3>Erreur de chargement 😢</h3>";
  } finally {
    spinner.style.display = "none";
  }
}

function renderMovies(list) {
  moviesGrid.innerHTML = "";
  list.forEach(movie => {
    const year = movie.release_date ? movie.release_date.slice(0,4) : "N/A";
    const overview = movie.overview
      ? movie.overview.slice(0,120) + "..."
      : "Pas de description disponible.";
    const poster = movie.poster_path
      ? IMG_URL + movie.poster_path
      : "film.jpg";

    const div = document.createElement("div");
    div.className = "movie";
    div.innerHTML = `
      <img class="poster" src="${poster}" alt="${movie.title}">
      <div class="info">
        <p class="title">${movie.title}</p>
        <p class="sub">${year}</p>
      </div>
      <div class="overlay">${overview}</div>
    `;
    moviesGrid.appendChild(div);
  });
}

// Recherche
search.addEventListener('input', () => {
  const query = search.value.trim();
  if (query.length === 0) {
    loadPopularMovies();
  } else {
    setTimeout(() => {
      searchMovies(query);
    },500);
    
  }
});

async function searchMovies(query) {
  textLoading.textContent = "Recherche en cours...";
  spinner.style.display = "flex";
  try {
    const res = await fetch(`${SEARCH_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=fr-FR`);
    const data = await res.json();
    textLoading.textContent = "";
    displayMovies(data.results);
  } catch (error) {
    console.error(error);
    textLoading.textContent = "Erreur lors du chargement";
  } finally {
    spinner.style.display = "none";
  }
}

function displayMovies(movies) {
  moviesGrid.innerHTML = "";
  if (!movies || movies.length === 0) {
    textLoading.textContent = "Aucun résultat";
    return;
  }
  movies.forEach(movie => {
    const poster = movie.poster_path
      ? IMG_URL + movie.poster_path
      : "film.jpg";
    const div = document.createElement("div");
    div.className = "movie";
    div.innerHTML = `
      <img class="poster" src="${poster}" alt="${movie.title}">
      <div class="info">
        <p class="title">${movie.title}</p>
        <p class="sub">⭐ ${movie.vote_average}</p>
      </div>
    `;
    moviesGrid.appendChild(div);
  });
}

const modal = document.querySelector("#modal");
const closeBtn = document.querySelector("#close-modal");
const modalBody = document.querySelector("#modal-body");

function openModal(content) {
  modalBody.innerHTML = content;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.add("hidden");
  modalBody.innerHTML = "";
  document.body.style.overflow = "auto";
}

// Fermer avec le bouton X
closeBtn.addEventListener("click", closeModal);

// Fermer en cliquant sur l'overlay
modal.addEventListener("click", (event) => {
  if (event.target.classList.contains("modal-overlay")) {
    closeModal();
  }
});

// Fermer avec la touche Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.classList.contains("hidden")) {
    closeModal();
  }
});

let movie = document.getElementsByClassName("movie");

moviesGrid.addEventListener("click", async (event) => {
  let target = event.target;
  while (target && !target.classList.contains("movie")) {
    target = target.parentElement;
  }

  if (target) {
    const title = target.querySelector(".title").textContent;
    const res = await fetch(`${SEARCH_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(title)}&language=fr-FR`);
    const data = await res.json();

    if (data.results && data.results.length > 0) {
      const movie = data.results[0];
      const fullDetails = await getMovieDetails(movie.id);
      const trailer = getTrailer(fullDetails);

      const year = movie.release_date ? movie.release_date.slice(0,4) : "N/A";
      const poster = movie.poster_path ? IMG_URL + movie.poster_path : "film.jpg";
      const overview = movie.overview || "Pas de description disponible.";
      
      const trailerEmbed = trailer
        ? `<iframe width="100%" height="315" src="https://www.youtube.com/embed/${trailer.key}" frameborder="0" allowfullscreen></iframe>`
        : "<p>🎬 Pas de bande-annonce disponible</p>";

        const content = `
        <h2>${movie.title} (${year})</h2>
        <div class="locandina">
        <img class="modal-poster" src="${poster}" alt="${movie.title}">
        <div class="trailer">
        ${trailerEmbed}
        </div>
        </div>
        <p>${overview}</p>
        `;
        
        openModal(content);
        
    }
  }
});

async function getMovieDetails(movieId) {
  const url = `${SEARCH_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=videos&language=fr-FR`;

  try {
    const response = await fetch(url);
    const movie = await response.json();
    return movie;
  } catch (error) {
    console.error("Erreur:", error);
    return null;
  }
}

function getTrailer(movie) {
  const videos = movie.videos.results;

  // Chercher un trailer officiel sur YouTube
  const trailer = videos.find(
    (video) => video.type === "Trailer" && video.site === "YouTube"
  );

  return trailer;
}
