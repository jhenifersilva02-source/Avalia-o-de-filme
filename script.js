
let currentUser = localStorage.getItem("geekUser") || "";

let posts = JSON.parse(localStorage.getItem("geekPosts")) || [];
let favorites = JSON.parse(localStorage.getItem("geekFavorites")) || [];
let likes = JSON.parse(localStorage.getItem("geekLikes")) || {};

function saveData() {
    localStorage.setItem("geekPosts", JSON.stringify(posts));
    localStorage.setItem("geekFavorites", JSON.stringify(favorites));
    localStorage.setItem("geekLikes", JSON.stringify(likes));
}

function login() {
    const name = document.getElementById("username").value.trim();

    if (!name) {
        alert("Digite seu nome!");
        return;
    }

    currentUser = name;
    localStorage.setItem("geekUser", name);
    showApp();
}

function logout() {
    localStorage.removeItem("geekUser");
    currentUser = "";
    location.reload();
}

function showApp() {
    document.getElementById("login").style.display = "none";
    document.getElementById("app").style.display = "block";

    document.getElementById("userDisplay").textContent = currentUser;
    document.getElementById("profileName").textContent =
        "Usuário: " + currentUser;

    renderPosts();
    renderFavorites();
}

function publish() {
    const category = document.getElementById("category").value;
    const title = document.getElementById("title").value.trim();
    const content = document.getElementById("content").value.trim();
    const rating = Number(document.getElementById("rating").value);

    if (!title || !content || !Number.isFinite(rating) ||
        rating < 0 || rating > 10) {
        alert("Preencha todos os campos corretamente!");
        return;
    }

    posts.unshift({
        id: Date.now(),
        user: currentUser,
        category,
        title,
        content,
        rating,
        date: new Date().toLocaleString("pt-BR")
    });

    saveData();

    document.getElementById("title").value = "";
    document.getElementById("content").value = "";

    renderPosts();
}

function renderPosts() {
    const container = document.getElementById("posts");
    container.innerHTML = "";

    document.getElementById("postCount").textContent =
        "Publicações: " + posts.filter(p => p.user === currentUser).length;

    posts.forEach(post => {
        const likesCount = likes[post.id] || 0;

        const article = document.createElement("article");
        article.className = "post";

        const heading = document.createElement("h3");
        heading.textContent = "👤 " + post.user;

        const details = document.createElement("p");
        details.textContent = post.category + ": " + post.title;

        const review = document.createElement("p");
        review.textContent = post.content;

        const score = document.createElement("p");
        score.textContent = "⭐ Nota: " + post.rating + "/10";

        const date = document.createElement("small");
        date.textContent = post.date;

        const actions = document.createElement("div");
        actions.className = "actions";

        const likeButton = document.createElement("button");
        likeButton.textContent = "❤️ Curtir (" + likesCount + ")";
        likeButton.onclick = () => likePost(post.id);

        const commentButton = document.createElement("button");
        commentButton.textContent = "💬 Comentar";
        commentButton.onclick = () => commentPost(post.id);

        actions.append(likeButton, commentButton);
        article.append(heading, details, review, score, date, actions);
        container.appendChild(article);
    });
}

function likePost(id) {
    likes[id] = (likes[id] || 0) + 1;
    saveData();
    renderPosts();
}

function commentPost(id) {
    const comment = prompt("Digite seu comentário:");

    if (!comment || !comment.trim()) return;

    const key = "geekComments_" + id;
    const comments = JSON.parse(localStorage.getItem(key)) || [];

    comments.push({
        user: currentUser,
        text: comment.trim()
    });

    localStorage.setItem(key, JSON.stringify(comments));

    alert("Comentário publicado!");
}

function addFavorite() {
    const name = document.getElementById("favoriteName").value.trim();

    if (!name) return;

    favorites.push(name);

    saveData();
    renderFavorites();

    document.getElementById("favoriteName").value = "";
}

function renderFavorites() {
    const list = document.getElementById("favorites");
    list.innerHTML = "";

    favorites.forEach((favorite, index) => {
        const item = document.createElement("li");
        item.textContent = favorite + " ";

        const remove = document.createElement("button");
        remove.textContent = "Remover";
        remove.onclick = () => {
            favorites.splice(index, 1);
            saveData();
            renderFavorites();
        };

        item.appendChild(remove);
        list.appendChild(item);
    });
}

// API de filmes TMDB
const API_KEY = "SUA_CHAVE_TMDB";

async function searchMovies() {
    const query = document.getElementById("searchMovie").value.trim();

    if (!query) return;

    if (API_KEY === "SUA_CHAVE_TMDB") {
        alert("Configure sua chave da API TMDB primeiro.");
        return;
    }

    const results = document.getElementById("movieResults");
    results.textContent = "Pesquisando...";

    try {
        const url =
            "https://api.themoviedb.org/3/search/movie?api_key=" +
            encodeURIComponent(API_KEY) +
            "&language=pt-BR&query=" + encodeURIComponent(query);

        const response = await fetch(url);

        if (!response.ok) throw new Error("Erro na consulta");

        const data = await response.json();
        results.innerHTML = "";

        data.results.forEach(movie => {
            const card = document.createElement("div");
            card.className = "movie";

            if (movie.poster_path) {
                const img = document.createElement("img");
                img.src =
                    "https://image.tmdb.org/t/p/w500" +
                    movie.poster_path;
                img.alt = movie.title;
                card.appendChild(img);
            }

            const title = document.createElement("h3");
            title.textContent = movie.title;

            const description = document.createElement("p");
            description.textContent =
                movie.overview || "Sinopse não disponível.";

            const button = document.createElement("button");
            button.textContent = "Adicionar aos favoritos";
            button.onclick = () => {
                favorites.push(movie.title);
                saveData();
                renderFavorites();
            };

            card.append(title, description, button);
            results.appendChild(card);
        });

    } catch (error) {
        results.textContent = "Não foi possível buscar os filmes.";
    }
}

// Inicialização
if (currentUser) {
    showApp();
}
