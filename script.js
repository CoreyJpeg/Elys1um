
const categories = {
    classics: "The Classics",
    fancy: "Feeling Special",
    rocks: "Have it on the Rocks",
    shots: "Let's do SHOTS!",
    jill: "Made by Jill Stingray",
    construction: "Under Construction"
};

let selectedCategory = "all";

// CATEGORY GENERATION

function createCategory(id, name) {
    const section = document.createElement("section");

    section.className = id;

    section.innerHTML = `
        <h2>${name}</h2>
        <div class="cocktail-grid" id="${id}-grid"></div>
    `;

    return section;
}

function createCategoryButtons() {
    const bar = document.getElementById("category-filter");

    const options = {
        all: "All",
        ...categories
    };

    for (const [id, name] of Object.entries(options)) {
        const button = document.createElement("button");

        button.className = "category-button";
        button.textContent = name;

        const color = id === "all"
            ? "var(--text)"
            : id === "construction"
                ? "var(--rnd)"
                : `var(--${id})`;

        button.style.setProperty("--category-color", color);

        if (id === selectedCategory) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            selectedCategory = id;

            bar.querySelectorAll("button").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            filterCocktails(
                document.getElementById("cocktail-search").value
            );
        });

        bar.appendChild(button);
    }
}

function initialiseFont() {
    const button = document.getElementById("font-toggle");

    const savedFont = localStorage.getItem("font") ?? "retro";

    document.body.classList.toggle("retro", savedFont === "retro");

    button.textContent = savedFont === "retro"
        ? "Aa | Readable Font"
        : "Aa | Retro Font";

    button.addEventListener("click", () => {
        const retro = document.body.classList.toggle("retro");

        button.textContent = retro
            ? "Aa | Readable Font"
            : "Aa | Retro Font";

        localStorage.setItem("font", retro ? "retro" : "Readable");
    });
}

// INGREDIENT FORMATTING

function formatIngredient(ingredient) {
    if (ingredient.display) {
        return ingredient.display;
    }

    if (ingredient.ml != null) {
        if (ingredient.mlMax != null) {
            return `${ingredient.ml} - ${ingredient.mlMax} mL ${ingredient.name}`;
        }

        return `${ingredient.ml} mL ${ingredient.name}`;
    }

    return ingredient.name;
}


// INGREDIENT RENDERING

function renderIngredients(ingredients) {
    let html = "";
    let currentGroup = null;

    for (const ingredient of ingredients) {

        if (ingredient.group && ingredient.group !== currentGroup) {
            currentGroup = ingredient.group;

            html += `
    <li class="ingredient-group"
        style="color: ${ingredient.groupColor ?? 'var(--gold)'}">
        ${currentGroup}
    </li>
`;
        }

        html += `<li>${formatIngredient(ingredient)}</li>`;
    }

    return `<ul>${html}</ul>`;
}


// COCKTAIL CARD GENERATION

function createCocktailCard(cocktail) {
    const card = document.createElement("details");

    card.className = "cocktail-card";

    card.innerHTML = `
    <summary>
        <div class="cocktail-heading">
            <h3>${cocktail.name}</h3>

            <span class="std">
                ${cocktail.standardDrinks.toFixed(2)} STD
            </span>
        </div>

        <p class="quote">"${cocktail.quote}"</p>

        <p class="keywords">
            Keywords: ${cocktail.keywords.join(", ")}
        </p>
    </summary>

    <div class="cocktail-content">

        <p>Glass: ${cocktail.glass}</p>

        <h4>Ingredients:</h4>

        ${renderIngredients(cocktail.ingredients)}

        <h4>Method:</h4>

        <p>${cocktail.method}</p>

        ${cocktail.credit
            ? `<p class="credit">${cocktail.credit}</p>`
            : ""}
    </div>
`;

    return card;
}


// LOAD COCKTAILS

async function loadCocktails() {
    const response = await fetch("./cocktails.json");
    const cocktails = await response.json();

    const menu = document.getElementById("cocktail-menu");

    for (const [id, name] of Object.entries(categories)) {

        const section = createCategory(id, name);
        menu.appendChild(section);

        const grid = section.querySelector(".cocktail-grid");

        for (const cocktail of cocktails) {

            if (cocktail.category === id) {
                const card = createCocktailCard(cocktail);
                grid.appendChild(card);
            }
        }
    }
}

// COCKTAIL SEARCH

// COCKTAIL SEARCH

const aliases = {
    // SERVING STYLE
    ice: ["ice", "rocks"],
    rocks: ["ice", "rocks"],

    // MIXERS
    coke: ["coke", "cola"],
    cola: ["coke", "cola"],

    // RUM
    bacardi: ["bacardi", "white rum"],
    baccardi: ["bacardi", "white rum"],
    rum: ["rum", "bacardi", "malibu", "sailor jerry"],
    "white rum": ["white rum", "bacardi"],
    "spiced rum": ["spiced rum", "sailor jerry"],
    "sailor jerry": ["sailor jerry", "spiced rum"],

    // WHISKY
    whisky: ["whisky", "whiskey", "bourbon", "rye", "jim beam"],
    whiskey: ["whisky", "whiskey", "bourbon", "rye", "jim beam"],
    bourbon: ["bourbon", "jim beam"],
    "jim beam": ["jim beam", "bourbon"],

    // LIQUEURS
    amaretto: ["amaretto", "disaronno"],
    disaronno: ["disaronno", "amaretto"],
    midori: ["midori", "melon liqueur"],
    chambord: ["chambord", "raspberry liqueur"],
    kahlua: ["kahlua", "coffee liqueur"],
    "coffee liqueur": ["kahlua", "coffee liqueur"],

    // SPELLING
    curacao: ["curacao", "curaçao"],
    "curaçao": ["curacao", "curaçao"],
    coupe: ["coupe", "coup"]
};

function filterCocktails(query) {
    query = query.toLowerCase().trim();

    const searchTerms = aliases[query] ?? [query];

    const sections = document.querySelectorAll(
        "#cocktail-menu section"
    );

    for (const section of sections) {

        const cards = section.querySelectorAll(".cocktail-card");

        let visibleCards = 0;

        for (const card of cards) {

            const text = card.textContent.toLowerCase();

            const words = text.split(/[^\p{L}\p{N}]+/u);

const matches = query === "" || searchTerms.some(term => {

    const termWords = term.split(" ");

    return words.some((word, index) =>
        termWords.every((termWord, offset) =>
            words[index + offset]?.startsWith(termWord)
        )
    );

});

            card.hidden = !matches;

            if (matches) {
                visibleCards++;
            }
        }

        const categoryMatches =
    selectedCategory === "all" ||
    section.classList.contains(selectedCategory);

section.hidden = visibleCards === 0 || !categoryMatches;
    }
    updateSearchResults();
}


// SEARCH RESULTS AND RANDOM COCKTAIL

function getVisibleCocktails() {
    return [...document.querySelectorAll("#cocktail-menu .cocktail-card")]
        .filter(card => !card.hidden && !card.closest("section").hidden);
}

function updateSearchResults() {
    const empty = getVisibleCocktails().length === 0;
    document.getElementById("no-results").hidden = !empty;
    document.getElementById("random-cocktail").disabled = empty;
}

let highlightTimer;

function randomCocktail() {
    const cards = getVisibleCocktails();
    if (!cards.length) return;

    const selected = cards[Math.floor(Math.random() * cards.length)];
    clearTimeout(highlightTimer);
    document.querySelectorAll(".cocktail-card").forEach(card => {
        card.open = false;
        card.classList.remove("random-selected");
    });
    selected.open = true;
    selected.classList.add("random-selected");
    selected.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center"
    });
    highlightTimer = setTimeout(() => {
        selected.classList.remove("random-selected");
    }, 2000);
}

// INITIALISATION

// INITIALISATION

async function initialise() {
    await loadCocktails();
createCategoryButtons();

    const search = document.getElementById("cocktail-search");

    search.addEventListener("input", () => {
        filterCocktails(search.value);
    });

    filterCocktails(search.value);

    document.getElementById("random-cocktail")
        .addEventListener("click", randomCocktail);

    initialiseFont();
}

initialise();
