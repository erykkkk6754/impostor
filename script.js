const addPlayerBtn = document.getElementById("addPlayerBtn");
const playerListEl = document.getElementById("playerList");
const startGameBtn = document.getElementById("startGameBtn");
const resetPlayersBtn = document.getElementById("resetPlayersBtn");
const nextRoundBtn = document.getElementById("nextRoundBtn");
const unknownImpostorsCheckbox = document.getElementById("unknownImpostors");

const gameScreen = document.querySelector(".gameScreen");
const currentPlayerLabel = document.getElementById("currentPlayerLabel");
const checkRoleBtn = document.getElementById("checkRoleBtn");
const roleDisplay = document.getElementById("roleDisplay");
const hintDisplay = document.getElementById("hintDisplay");
const nextPlayerBtn = document.getElementById("nextPlayerBtn");
const passwordDisplay = document.getElementById("passwordDisplay");
const pwText = document.getElementById("pwText");
const endScreen = document.getElementById("endScreen");
const finalPlayerList = document.getElementById("finalPlayerList");

let players = JSON.parse(localStorage.getItem("players")) || [];
let impostors = [];
let currentIndex = 0;
let usedGames = JSON.parse(localStorage.getItem("usedGames")) || [];
let currentGame = {};

/* ===== HASŁA + PODPOWIEDZI ===== */
const gameData = [
    { password: "SIMPSONOWIE", hint: "" },
    { password: "SIANO", hint: "" },
    { password: "KUCHNIA", hint: "" },
    { password: "DELTA", hint: "" },
    { password: "ZSZYWACZ", hint: "" },
    { password: "PRESJA", hint: "lekarz" },
    { password: "KOMIN", hint: "ŚWIĘTA" },
    { password: "LAS", hint: "" },
    { password: "KREDA", hint: "" },
    { password: "POLICJA", hint: "" },
    { password: "WARSZAWA", hint: "CENTRUM" },
    { password: "FARMA", hint: "" },
    { password: "MYDŁO", hint: "" },
    { password: "RAFA", hint: "FIFA" },
    { password: "SER", hint: "" },
    { password: "JAMAJKA", hint: "BIEGANIE" },
    { password: "DUBAJ", hint: "" },
    { password: "ZDJĘCIE", hint: "PAMIĄTKA" },
    { password: "FIFA", hint: "" },
    { password: "KFC", hint: "" },
    { password: "BATMAN", hint: "" },
    { password: "LODZIK", hint: "" },
    { password: "JAJECZNICA", hint: "PATELNIA" },
    { password: "FIUT", hint: "" },
    { password: "SEKS", hint: "" },
    { password: "DIDDY", hint: "IMPREZA" },
    { password: "SAMOLOT", hint: "" },
    { password: "HYDRAULIK", hint: "" },
    { password: "HARCERZ", hint: "" },
    { password: "MINISTRANT", hint: "SZATA" },
    { password: "KREMÓWKA", hint: "" },
    { password: "MONSTER", hint: "" },
    { password: "KAMIENICA", hint: "" },
    { password: "SÓL", hint: "BIAŁE" },
    { password: "ŚREDNIOWIECZE", hint: "KULTURA" },
    { password: "EPSTEIN", hint: "WYSPA" },
    { password: "TATUAŻ", hint: "" },
    { password: "LABIRYNT", hint: "" },
    { password: "TAJLANDIA", hint: "AZJA" },
    { password: "STAN", hint: "GIBBS" },
    { password: "PLECAK", hint: "YOUNG MULTI" },
    { password: "PODNIEBIENIE", hint: "" },
    { password: "ALFA ROMEO", hint: "" },
    { password: "PUCHAR", hint: "ZŁOTE" },
    { password: "POMYSŁ", hint: "" },
    { password: "BALON", hint: "" },
    { password: "PIANINO", hint: "" },
    { password: "SUKIENKA", hint: "" },
    { password: "ZESZYT", hint: "MATEMATYKA" },
    { password: "PŁOT", hint: "" },
    { password: "CISZA", hint: "SPOKÓJ" },
    { password: "KURCZAK", hint: "" },
    { password: "BAŁWAN", hint: "" },
    { password: "PREZYDENT", hint: "" },
    { password: "FLINSTONOWIE", hint: "" },
    { password: "SPODNIE", hint: "BAWEŁNA" },
    { password: "KAMERA", hint: "CZERWIEŃ" },
    { password: "WYWIAD", hint: "" },
    { password: "WINDA", hint: "" },
    { password: "RZUT KARNY", hint: "" },
    { password: "GŁOWA", hint: "POMYSŁ" },
    { password: "BUT", hint: "STOPA" },
    { password: "KREW", hint: "CZERWONE" },
    { password: "ROZWÓD", hint: "PAPIEROLOGIA" },
    { password: "KREDYT", hint: "CHWILA" },
    { password: "TERAPIA", hint: "OLIWKA" },
    { password: "KAC", hint: "GŁOWA" },
    { password: "PRACA", hint: "" },
    { password: "LIBIDO", hint: "WYSOKIE" },
    { password: "GÓWNO", hint: "SMRÓD" },
    { password: "MINETKA", hint: "JĘZYK" },
    { password: "ORGAZM", hint: "PRZYJEMNOŚĆ" },
    { password: "JĘK", hint: "" },
    { password: "CIPKA", hint: "KOBIETA" },
    { password: "KLAPS", hint: "" }
];

/* ===== GRACZE ===== */
function renderPlayerList() {
    playerListEl.innerHTML = "";
    players.forEach((p, i) => {
        const li = document.createElement("li");
        li.textContent = p;
        const delBtn = document.createElement("button");
        delBtn.textContent = "Usuń";
        delBtn.onclick = () => {
            players.splice(i, 1);
            localStorage.setItem("players", JSON.stringify(players));
            renderPlayerList();
        };
        li.appendChild(delBtn);
        playerListEl.appendChild(li);
    });
}
renderPlayerList();

addPlayerBtn.onclick = () => {
    const input = document.getElementById("playerName");
    const name = input.value.trim();
    if (name && !players.includes(name)) {
        players.push(name);
        localStorage.setItem("players", JSON.stringify(players));
        renderPlayerList();
        input.value = "";
    }
};

resetPlayersBtn.onclick = () => {
    if (confirm("Wyczyścić graczy?")) {
        players = [];
        localStorage.removeItem("players");
        renderPlayerList();
    }
};

/* ===== WYBIERANIE HASŁA ===== */
function pickNewGame() {
    const available = gameData.filter(g => !usedGames.includes(g));
    if (!available.length) {
        usedGames = [];
        localStorage.removeItem("usedGames");
        return pickNewGame();
    }
    const game = available[Math.floor(Math.random() * available.length)];
    usedGames.push(game);
    localStorage.setItem("usedGames", JSON.stringify(usedGames));
    return game;
}

/* ===== LOSOWANIE IMPOSTORÓW ===== */
function pickImpostors() {
    if (unknownImpostorsCheckbox && unknownImpostorsCheckbox.checked) {
        const numImp = Math.floor(Math.random() * (players.length - 1)) + 2;
        return [...players].sort(() => Math.random() - 0.5).slice(0, numImp);
    } else {
        const numImp = parseInt(document.getElementById("numImpostors").value);
        return [...players].sort(() => Math.random() - 0.5).slice(0, numImp);
    }
}

/* ===== START GRY ===== */
startGameBtn.onclick = () => {
    if (players.length < 3) return alert("Dodaj min. 3 graczy");

    currentGame = pickNewGame();
    impostors = pickImpostors();

    document.querySelector(".setup").style.display = "none";
    gameScreen.style.display = "block";
    currentIndex = 0;
    showPlayer();
    nextRoundBtn.style.display = "inline-block";
};

/* ===== GRACZ ===== */
function showPlayer() {
    roleDisplay.textContent = "";
    hintDisplay.textContent = "";
    passwordDisplay.style.display = "none";
    nextPlayerBtn.style.display = "none";
    checkRoleBtn.style.display = "inline-block";
    currentPlayerLabel.textContent = `Gracz: ${players[currentIndex]}`;
}

checkRoleBtn.onclick = () => {
    const player = players[currentIndex];

    if (impostors.includes(player)) {
        roleDisplay.textContent = "IMPOSTOR 🔴";
        roleDisplay.style.color = "#ff4444";
        hintDisplay.textContent = currentGame.hint || "Brak podpowiedzi";
        passwordDisplay.style.display = "none";
    } else {
        roleDisplay.textContent = "Gracz ✅";
        roleDisplay.style.color = "#44ff44";
        pwText.textContent = currentGame.password;
        passwordDisplay.style.display = "block";
        hintDisplay.textContent = "";
    }

    nextPlayerBtn.style.display = "inline-block";
    checkRoleBtn.style.display = "none";
};

nextPlayerBtn.onclick = () => {
    currentIndex++;
    currentIndex >= players.length ? endRound() : showPlayer();
};

/* ===== KONIEC RUNDY ===== */
function endRound() {
    currentPlayerLabel.textContent = "Koniec rundy";
    checkRoleBtn.style.display = "none";
    nextPlayerBtn.style.display = "none";
    endScreen.style.display = "block";

    // Ukrywamy hasło na końcu rundy
    passwordDisplay.style.display = "none";

    finalPlayerList.innerHTML = "";
    players.forEach((p, i) => {
        const li = document.createElement("li");
        li.textContent = p;
        li.className = `final-player player-color-${i % 8}`;
        finalPlayerList.appendChild(li);
    });

    let showImpBtn = document.getElementById("showImpostorsBtn");
    if (!showImpBtn) {
        showImpBtn = document.createElement("button");
        showImpBtn.id = "showImpostorsBtn";
        showImpBtn.textContent = "Pokaż impostorów";
        showImpBtn.style.marginTop = "10px";
        endScreen.appendChild(showImpBtn);
    }
    showImpBtn.style.display = "inline-block";
    showImpBtn.onclick = () => {
        [...finalPlayerList.children].forEach(li => {
            if (impostors.includes(li.textContent)) {
                li.textContent += " - IMPOSTOR 🔴";
            } else {
                li.textContent += " - Gracz ✅";
            }
        });
        // dopiero teraz pokazujemy hasło dla wszystkich
        pwText.textContent = currentGame.password;
        passwordDisplay.style.display = "block";
        showImpBtn.style.display = "none";
    };
}

/* ===== NASTĘPNA RUNDA ===== */
nextRoundBtn.onclick = () => {
    currentGame = pickNewGame();
    impostors = pickImpostors();
    currentIndex = 0;
    endScreen.style.display = "none";
    showPlayer();
};
