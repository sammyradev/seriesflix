// ======== VARIÁVEIS GLOBAIS ========
let filmes = []; 
let index = 0;
let trocaAutomaticaID;

// ======== ELEMENTOS HTML ========
const featured = document.querySelector(".featured");
const infoBox = document.querySelector(".info-box");
const campoBusca = document.querySelector("#campo-busca"); 
const botaoBusca = document.querySelector("#botao-busca"); 
const galeriaResultados = document.querySelector("#galeria-resultados"); 

// ======== CONFIGURAÇÃO DAS SEÇÕES POR GÊNERO ========
const SECOES = [
    { id: "galeria-romance", genero: "Romance" },
    { id: "galeria-terror", genero: "Terror" },
    { id: "galeria-ficcao-cientifica", genero: "Ficção Científica" },
    { id: "galeria-drama", genero: "Drama" }
];

// =============================
// === FUNÇÕES DE DESTAQUE ===
// =============================
function mostrarFilme(i) {
    if (i < 0 || i >= filmes.length) return; 
    
    infoBox.innerHTML = `
        <h1>${filmes[i].titulo}</h1>
        <div class="metadata">
          <span>${filmes[i].ano}</span>
          <span class="age-rating">${filmes[i].idade}</span>
          <span>${filmes[i].duracao}</span>
          <span>${filmes[i].genero}</span>
        </div>
        <p>${filmes[i].sinopse}</p>
        <button class="btn-watch">▶️ WATCH</button>
        <button class="btn-mylist">+ MY LIST</button>
    `;
    featured.style.backgroundImage = `url(${filmes[i].img})`;
}

function iniciarTrocaAutomatica() {
    clearInterval(trocaAutomaticaID); 
    trocaAutomaticaID = setInterval(() => {
        index = (index + 1) % filmes.length;
        mostrarFilme(index);
    }, 4000);
}

// =============================
// === RENDERIZAÇÃO DE SEÇÕES ===
// =============================
function renderizarSecao(elementoId, listaDeFilmes) {
    const elementoSecao = document.querySelector(`#${elementoId}`);
    if (!elementoSecao) return;
    
    elementoSecao.innerHTML = ""; 
    
    if (listaDeFilmes.length === 0) {
        elementoSecao.innerHTML = "<p style='color: white;'>Nenhum filme encontrado.</p>";
        return;
    }
    
    listaDeFilmes.forEach((filme) => {
        let card = document.createElement("div");
        card.classList.add("card");
        
        const originalIndex = filmes.indexOf(filme);
        card.setAttribute('data-index', originalIndex); 
        
        card.innerHTML = `
            <img src="${filme.img}" alt="${filme.titulo}">
            <h3>${filme.titulo}</h3>
            <p>${filme.sinopse.substring(0, 70)}...</p>
        `;
        
        elementoSecao.appendChild(card);
    });

    conectarCardsAoHeroBanner(elementoId);
}

function realizarBusca() {
    const termoBusca = campoBusca.value.toLowerCase();
    
    const resultados = filmes.filter(filme => 
        filme.titulo.toLowerCase().includes(termoBusca) || 
        filme.genero.toLowerCase().includes(termoBusca)
    );

    renderizarSecao("galeria-resultados", resultados); 
}

// =============================
// === INTERAÇÃO COM HERO ===
// =============================
function conectarCardsAoHeroBanner(containerId) {
    const cardsAtuais = document.querySelectorAll(`#${containerId} .card`); 

    cardsAtuais.forEach((card) => {
        card.addEventListener('click', () => {
            const filmeIndex = parseInt(card.getAttribute('data-index')); 
            
            if (!isNaN(filmeIndex)) {
                clearInterval(trocaAutomaticaID);
                mostrarFilme(filmeIndex);
                setTimeout(iniciarTrocaAutomatica, 10000); 
                index = filmeIndex;
            }
        });
    });
}

// =============================
// === INICIALIZAÇÃO ===
// =============================
async function carregarDados() {
    try {
        let resposta = await fetch("data.json");
        filmes = await resposta.json();
        iniciarApp(); 
    } catch (erro) {
        console.error("Erro ao carregar dados do JSON:", erro);
        galeriaResultados.innerHTML = "<p style='color: red; text-align: center;'>Erro ao carregar a lista de filmes.</p>";
    }
}

function iniciarApp() {
    SECOES.forEach(secao => {
        const filmesFiltrados = filmes.filter(f => f.genero.includes(secao.genero));
        renderizarSecao(secao.id, filmesFiltrados);
    });
    
    renderizarSecao("galeria-resultados", filmes);

    mostrarFilme(index);
    iniciarTrocaAutomatica();

    campoBusca.addEventListener('input', realizarBusca);
    botaoBusca.addEventListener('click', realizarBusca);
}

carregarDados();

// =============================
// === CARROSSEIS (NÃO ALTERADO) ===
// =============================
document.querySelectorAll('.carrossel').forEach((carrossel, index) => {

    const slides = carrossel.querySelectorAll('.carrossel-track img');
    const track = carrossel.querySelector('.carrossel-track');
    const container = carrossel.querySelector('.carrossel-container');
    const nextButton = carrossel.querySelector('.btn.next');
    const prevButton = carrossel.querySelector('.btn.prev');
    const slidesPorVez = 1;
    
    let paginaAtual = 0;
    const totalPaginas = Math.ceil(slides.length / slidesPorVez);
    
    function atualizarBotoes() {
        if (prevButton) prevButton.disabled = paginaAtual === 0;
        if (nextButton) nextButton.disabled = paginaAtual >= totalPaginas - 1;
    }

    function moverParaPagina(pagina) {
        const slideLargura = slides.length > 0 ? slides[0].offsetWidth : 0;
        if (slideLargura === 0) return atualizarBotoes();

        const estilo = window.getComputedStyle(track);
        const gap = parseInt(estilo.gap) || 0;
        const larguraRealDoItem = slideLargura + gap;

        const containerLargura = container.clientWidth;
        const trackLarguraTotal = track.scrollWidth;

        let deslocamento = pagina * larguraRealDoItem * slidesPorVez;
        let deslocamentoMaximo = Math.max(0, trackLarguraTotal - containerLargura);

        deslocamento = Math.max(0, Math.min(deslocamento, deslocamentoMaximo));

        track.style.transform = `translateX(-${deslocamento}px)`;

        paginaAtual = pagina;
        atualizarBotoes();
    }

    nextButton.addEventListener('click', () => {
        if (paginaAtual < totalPaginas - 1) moverParaPagina(paginaAtual + 1);
    }); 

    prevButton.addEventListener('click', () => {
        if (paginaAtual > 0) moverParaPagina(paginaAtual - 1);
    });

    window.addEventListener('resize', () => moverParaPagina(paginaAtual));

    setTimeout(() => moverParaPagina(0), 100);
});

// =============================
// === FILTRO DE CATEGORIAS (NOVO) ===
// =============================

const searchInput = document.getElementById('searchBar');
const allSections = document.querySelectorAll('.section-title');

searchInput.addEventListener('input', () => {
    const termo = searchInput.value.toLowerCase();

    allSections.forEach(title => {
        const categoria = title.textContent.toLowerCase();
        const carrossel = title.nextElementSibling;

        if (categoria.includes(termo) || termo === "") {
            title.style.display = "block";
            carrossel.style.display = "block";
        } else {
            title.style.display = "none";
            carrossel.style.display = "none";
        }
    });
});