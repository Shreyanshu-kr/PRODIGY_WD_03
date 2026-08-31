/* =========================================
   ELEMENTS
========================================= */

const cells =
    document.querySelectorAll(".cell");

const modeButtons =
    document.querySelectorAll(".mode-btn");

const difficultyButtons =
    document.querySelectorAll(".difficulty-btn");

const boardElement =
    document.getElementById("board");

const turnText =
    document.getElementById("turnText");

const gameStatus =
    document.getElementById("gameStatus");

const gameTimer =
    document.getElementById("gameTimer");

const thinking =
    document.getElementById("thinking");

const winningLine =
    document.getElementById("winningLine");

const newGameBtn =
    document.getElementById("newGameBtn");

const resetScoreBtn =
    document.getElementById("resetScoreBtn");

const themeBtn =
    document.getElementById("themeBtn");

const playerXInput =
    document.getElementById("playerXInput");

const playerOInput =
    document.getElementById("playerOInput");

const playerOLabel =
    document.getElementById("playerOLabel");

const scoreXName =
    document.getElementById("scoreXName");

const scoreOName =
    document.getElementById("scoreOName");

const scoreX =
    document.getElementById("scoreX");

const scoreO =
    document.getElementById("scoreO");

const scoreDraw =
    document.getElementById("scoreDraw");

const message =
    document.getElementById("message");

const messageIcon =
    document.getElementById("messageIcon");

const messageSmall =
    document.getElementById("messageSmall");

const messageTitle =
    document.getElementById("messageTitle");

const messageText =
    document.getElementById("messageText");

const playAgainBtn =
    document.getElementById("playAgainBtn");

const totalGames =
    document.getElementById("totalGames");

const totalWins =
    document.getElementById("totalWins");

const totalLosses =
    document.getElementById("totalLosses");

const totalDraws =
    document.getElementById("totalDraws");

const winRate =
    document.getElementById("winRate");

const streakText =
    document.getElementById("streakText");

const historyList =
    document.getElementById("historyList");

const clearHistory =
    document.getElementById("clearHistory");

const difficultyArea =
    document.getElementById("difficultyArea");


/* =========================================
   GAME VARIABLES
========================================= */

let board = [
    "", "", "",
    "", "", "",
    "", "", ""
];

let currentPlayer = "X";

let gameOver = false;

let gameMode = "player";

let difficulty = "medium";

let aiTimer = null;

let seconds = 0;

let timerInterval = null;

let matchStarted = false;


/* =========================================
   PLAYER NAMES
========================================= */

let players = {

    X: "Player X",

    O: "Player O"

};


/* =========================================
   SCORE
========================================= */

let scores = {

    X: 0,

    O: 0,

    draw: 0

};


/* =========================================
   STATISTICS
========================================= */

let statistics = {

    games: 0,

    wins: 0,

    losses: 0,

    draws: 0,

    streak: 0

};


/* =========================================
   HISTORY
========================================= */

let history = [];


/* =========================================
   WINNING COMBINATIONS
========================================= */

const winningCombinations = [

    [0, 1, 2],

    [3, 4, 5],

    [6, 7, 8],

    [0, 3, 6],

    [1, 4, 7],

    [2, 5, 8],

    [0, 4, 8],

    [2, 4, 6]

];


/* =========================================
   LOAD SAVED DATA
========================================= */

loadSavedData();


/* =========================================
   CELL CLICK
========================================= */

cells.forEach(function(cell) {

    cell.addEventListener(
        "click",
        function() {

            const index =
                Number(cell.dataset.index);

            makeMove(index);

        }
    );

});


/* =========================================
   MAKE MOVE
========================================= */

function makeMove(index) {

    if (gameOver) {
        return;
    }


    if (board[index] !== "") {
        return;
    }


    if (
        gameMode === "computer" &&
        currentPlayer === "O"
    ) {
        return;
    }


    board[index] =
        currentPlayer;


    matchStarted = true;


    startTimer();


    updateBoard();


    const result =
        checkWinner();


    if (result) {

        finishGame(
            result.winner,
            result.combo
        );

        return;
    }


    if (
        board.every(
            value => value !== ""
        )
    ) {

        finishDraw();

        return;
    }


    switchPlayer();


    if (
        gameMode === "computer" &&
        currentPlayer === "O"
    ) {

        computerTurn();

    }

}


/* =========================================
   UPDATE BOARD
========================================= */

function updateBoard() {

    cells.forEach(
        function(cell, index) {

            const value =
                board[index];


            cell.textContent =
                value;


            cell.classList.remove(
                "x",
                "o"
            );


            if (value === "X") {

                cell.classList.add("x");

            }


            if (value === "O") {

                cell.classList.add("o");

            }


            cell.disabled =
                value !== "" ||
                gameOver ||
                (
                    gameMode === "computer" &&
                    currentPlayer === "O"
                );

        }
    );

}


/* =========================================
   SWITCH PLAYER
========================================= */

function switchPlayer() {

    currentPlayer =
        currentPlayer === "X"
            ? "O"
            : "X";


    updateTurnText();

}


/* =========================================
   TURN TEXT
========================================= */

function updateTurnText() {

    if (
        gameMode === "computer" &&
        currentPlayer === "O"
    ) {

        turnText.textContent =
            "Nova AI is thinking...";

        return;
    }


    turnText.textContent =
        `${players[currentPlayer]}'s turn`;

}


/* =========================================
   CHECK WINNER
========================================= */

function checkWinner() {

    for (
        const combo of winningCombinations
    ) {

        const [a, b, c] =
            combo;


        if (

            board[a] !== "" &&

            board[a] === board[b] &&

            board[a] === board[c]

        ) {

            return {

                winner: board[a],

                combo: combo

            };

        }

    }


    return null;

}


/* =========================================
   FINISH GAME
========================================= */

function finishGame(
    winner,
    combo
) {

    gameOver = true;


    stopTimer();


    scores[winner]++;


    statistics.games++;


    const humanWinner =
        winner === "X";


    if (humanWinner) {

        statistics.wins++;

        statistics.streak++;

    }
    else {

        statistics.losses++;

        statistics.streak = 0;

    }


    saveData();


    updateScores();

    updateStatistics();


    combo.forEach(
        function(index) {

            cells[index]
                .classList
                .add("winner");

        }
    );


    drawWinningLine(combo);


    gameStatus.textContent =
        `● ${players[winner].toUpperCase()} WON`;


    gameStatus.style.color =
        "var(--purple)";


    if (
        gameMode === "computer" &&
        winner === "O"
    ) {

        showResult(

            "🤖",

            "Nova AI Wins",

            "The AI got the better of this round.",

            "LOSS"

        );

    }
    else {

        showResult(

            "🏆",

            `${players[winner]} Wins!`,

            "Great move. That was a clean finish.",

            "WIN"

        );

    }


    addHistory(
        winner === "X"
            ? "win"
            : "loss",
        `${players[winner]} won`
    );

}


/* =========================================
   DRAW
========================================= */

function finishDraw() {

    gameOver = true;


    stopTimer();


    scores.draw++;


    statistics.games++;

    statistics.draws++;

    statistics.streak = 0;


    saveData();


    updateScores();

    updateStatistics();


    gameStatus.textContent =
        "● DRAW";


    gameStatus.style.color =
        "var(--muted)";


    showResult(

        "🤝",

        "It's a Draw",

        "Nobody takes this round. Try again!",

        "DRAW"

    );


    addHistory(
        "draw",
        "The game ended in a draw"
    );

}


/* =========================================
   UPDATE SCORES
========================================= */

function updateScores() {

    scoreX.textContent =
        scores.X;

    scoreO.textContent =
        scores.O;

    scoreDraw.textContent =
        scores.draw;


    scoreXName.textContent =
        players.X.toUpperCase();


    scoreOName.textContent =
        players.O.toUpperCase();

}


/* =========================================
   NEW GAME
========================================= */

function newGame() {

    clearTimeout(aiTimer);


    board = [
        "", "", "",
        "", "", "",
        "", "", ""
    ];


    currentPlayer = "X";

    gameOver = false;

    seconds = 0;

    matchStarted = false;


    stopTimer();


    gameTimer.textContent =
        "00:00";


    thinking.classList.remove(
        "show"
    );


    winningLine.classList.remove(
        "show"
    );


    winningLine.style.width =
        "0";


    cells.forEach(
        function(cell) {

            cell.textContent = "";

            cell.disabled = false;

            cell.classList.remove(
                "x",
                "o",
                "winner"
            );

        }
    );


    gameStatus.textContent =
        "● PLAYING";


    gameStatus.style.color =
        "var(--green)";


    updateTurnText();

}


/* =========================================
   RESET SCORE
========================================= */

function resetScores() {

    const confirmed =
        confirm(
            "Reset all scores and statistics?"
        );


    if (!confirmed) {
        return;
    }


    scores = {

        X: 0,

        O: 0,

        draw: 0

    };


    statistics = {

        games: 0,

        wins: 0,

        losses: 0,

        draws: 0,

        streak: 0

    };


    history = [];


    saveData();


    updateScores();

    updateStatistics();

    renderHistory();

    newGame();

}


/* =========================================
   TIMER
========================================= */

function startTimer() {

    if (timerInterval) {
        return;
    }


    timerInterval =
        setInterval(
            function() {

                seconds++;

                updateTimer();

            },
            1000
        );

}


function stopTimer() {

    clearInterval(
        timerInterval
    );

    timerInterval = null;

}


function updateTimer() {

    const minutes =
        Math.floor(
            seconds / 60
        );


    const secs =
        seconds % 60;


    gameTimer.textContent =

        String(minutes)
            .padStart(2, "0")

        + ":" +

        String(secs)
            .padStart(2, "0");

}


/* =========================================
   AI TURN
========================================= */

function computerTurn() {

    thinking.classList.add(
        "show"
    );


    updateBoard();


    aiTimer =
        setTimeout(
            function() {

                thinking.classList.remove(
                    "show"
                );


                if (gameOver) {
                    return;
                }


                let move;


                if (
                    difficulty === "easy"
                ) {

                    move =
                        randomMove();

                }

                else if (
                    difficulty === "medium"
                ) {

                    move =
                        mediumMove();

                }

                else {

                    move =
                        impossibleMove();

                }


                board[move] = "O";


                updateBoard();


                const result =
                    checkWinner();


                if (result) {

                    finishGame(
                        result.winner,
                        result.combo
                    );

                    return;
                }


                if (
                    board.every(
                        value =>
                            value !== ""
                    )
                ) {

                    finishDraw();

                    return;
                }


                switchPlayer();

            },
            650
        );

}


/* =========================================
   RANDOM MOVE
========================================= */

function randomMove() {

    const available =
        getAvailableMoves();


    return available[
        Math.floor(
            Math.random() *
            available.length
        )
    ];

}


/* =========================================
   MEDIUM AI
========================================= */

function mediumMove() {

    let move =
        findBestMove("O");


    if (move !== -1) {
        return move;
    }


    move =
        findBestMove("X");


    if (move !== -1) {
        return move;
    }


    if (board[4] === "") {
        return 4;
    }


    const corners =
        [0, 2, 6, 8]
            .filter(
                index =>
                    board[index] === ""
            );


    if (corners.length) {

        return corners[
            Math.floor(
                Math.random() *
                corners.length
            )
        ];

    }


    return randomMove();

}


/* =========================================
   IMPOSSIBLE AI
========================================= */

function impossibleMove() {

    let bestScore = -Infinity;

    let move = -1;


    for (
        const index of getAvailableMoves()
    ) {

        board[index] = "O";


        const score =
            minimax(
                board,
                0,
                false
            );


        board[index] = "";


        if (score > bestScore) {

            bestScore = score;

            move = index;

        }

    }


    return move;

}


/* =========================================
   MINIMAX
========================================= */

function minimax(
    position,
    depth,
    isMaximizing
) {

    const result =
        getMinimaxResult(
            position
        );


    if (result !== null) {

        return result - depth;

    }


    if (isMaximizing) {

        let bestScore =
            -Infinity;


        for (
            const index of getAvailableMoves()
        ) {

            position[index] = "O";


            const score =
                minimax(
                    position,
                    depth + 1,
                    false
                );


            position[index] = "";


            bestScore =
                Math.max(
                    bestScore,
                    score
                );

        }


        return bestScore;

    }
    else {

        let bestScore =
            Infinity;


        for (
            const index of getAvailableMoves()
        ) {

            position[index] = "X";


            const score =
                minimax(
                    position,
                    depth + 1,
                    true
                );


            position[index] = "";


            bestScore =
                Math.min(
                    bestScore,
                    score
                );

        }


        return bestScore;

    }

}


/* =========================================
   MINIMAX RESULT
========================================= */

function getMinimaxResult(
    position
) {

    for (
        const combo of winningCombinations
    ) {

        const [a, b, c] =
            combo;


        if (

            position[a] !== "" &&

            position[a] === position[b] &&

            position[a] === position[c]

        ) {

            return position[a] === "O"
                ? 10
                : -10;

        }

    }


    if (
        position.every(
            value => value !== ""
        )
    ) {

        return 0;

    }


    return null;

}


/* =========================================
   FIND BEST MOVE
========================================= */

function findBestMove(player) {

    for (
        const combo of winningCombinations
    ) {

        const values =
            combo.map(
                index =>
                    board[index]
            );


        const playerCount =
            values.filter(
                value =>
                    value === player
            ).length;


        const empty =
            combo.find(
                index =>
                    board[index] === ""
            );


        if (
            playerCount === 2 &&
            empty !== undefined
        ) {

            return empty;

        }

    }


    return -1;

}


/* =========================================
   AVAILABLE MOVES
========================================= */

function getAvailableMoves() {

    return board
        .map(
            (value, index) =>
                value === ""
                    ? index
                    : null
        )
        .filter(
            value =>
                value !== null
        );

}


/* =========================================
   WINNING LINE
========================================= */

function drawWinningLine(
    combo
) {

    const first =
        cells[combo[0]];

    const last =
        cells[combo[2]];


    const boardRect =
        boardElement.getBoundingClientRect();


    const firstRect =
        first.getBoundingClientRect();


    const lastRect =
        last.getBoundingClientRect();


    const x1 =
        firstRect.left
        + firstRect.width / 2
        - boardRect.left;


    const y1 =
        firstRect.top
        + firstRect.height / 2
        - boardRect.top;


    const x2 =
        lastRect.left
        + lastRect.width / 2
        - boardRect.left;


    const y2 =
        lastRect.top
        + lastRect.height / 2
        - boardRect.top;


    const dx =
        x2 - x1;


    const dy =
        y2 - y1;


    const length =
        Math.sqrt(
            dx * dx +
            dy * dy
        );


    const angle =
        Math.atan2(
            dy,
            dx
        )
        * 180
        / Math.PI;


    winningLine.style.left =
        `${x1}px`;


    winningLine.style.top =
        `${y1}px`;


    winningLine.style.transform =
        `rotate(${angle}deg)`;


    winningLine.style.width =
        `${length}px`;


    winningLine.classList.add(
        "show"
    );

}


/* =========================================
   RESULT POPUP
========================================= */

function showResult(
    icon,
    title,
    text,
    result
) {

    messageIcon.textContent =
        icon;

    messageSmall.textContent =
        result === "WIN"
            ? "YOU WON"
            : result === "LOSS"
                ? "GAME OVER"
                : "ROUND COMPLETE";


    messageTitle.textContent =
        title;


    messageText.textContent =
        `${text}  Time: ${formatTime(seconds)}`;


    message.classList.remove(
        "hidden"
    );

}


/* =========================================
   FORMAT TIME
========================================= */

function formatTime(totalSeconds) {

    const mins =
        Math.floor(
            totalSeconds / 60
        );


    const secs =
        totalSeconds % 60;


    return (
        String(mins).padStart(2, "0")
        + ":" +
        String(secs).padStart(2, "0")
    );

}


/* =========================================
   HIDE RESULT
========================================= */

playAgainBtn.addEventListener(
    "click",
    function() {

        message.classList.add(
            "hidden"
        );

        newGame();

    }
);


/* =========================================
   MODE BUTTONS
========================================= */

modeButtons.forEach(
    function(button) {

        button.addEventListener(
            "click",
            function() {

                modeButtons.forEach(
                    btn =>
                        btn.classList.remove(
                            "active"
                        )
                );


                button.classList.add(
                    "active"
                );


                gameMode =
                    button.dataset.mode;


                if (
                    gameMode === "computer"
                ) {

                    playerOInput.value =
                        "Nova AI";

                    playerOInput.disabled =
                        true;

                    playerOLabel.textContent =
                        "AI Opponent";

                    difficultyArea.style.display =
                        "flex";

                }
                else {

                    playerOInput.disabled =
                        false;

                    playerOLabel.textContent =
                        "Player O";

                    difficultyArea.style.display =
                        "none";

                }


                savePlayerNames();

                newGame();

            }
        );

    }
);


/* =========================================
   DIFFICULTY
========================================= */

difficultyButtons.forEach(
    function(button) {

        button.addEventListener(
            "click",
            function() {

                difficultyButtons.forEach(
                    btn =>
                        btn.classList.remove(
                            "active"
                        )
                );


                button.classList.add(
                    "active"
                );


                difficulty =
                    button.dataset.difficulty;

            }
        );

    }
);


/* =========================================
   PLAYER NAMES
========================================= */

playerXInput.addEventListener(
    "input",
    savePlayerNames
);


playerOInput.addEventListener(
    "input",
    savePlayerNames
);


function savePlayerNames() {

    players.X =
        playerXInput.value.trim()
        || "Player X";


    players.O =
        playerOInput.value.trim()
        || (
            gameMode === "computer"
                ? "Nova AI"
                : "Player O"
        );


    updateScores();

    updateTurnText();

}


/* =========================================
   THEME
========================================= */

themeBtn.addEventListener(
    "click",
    function() {

        const light =
            document.body.classList.contains(
                "light"
            );


        if (light) {

            document.body.classList.remove(
                "light"
            );

            themeBtn.textContent =
                "☀️";

            localStorage.setItem(
                "ticTheme",
                "dark"
            );

        }
        else {

            document.body.classList.add(
                "light"
            );

            themeBtn.textContent =
                "🌙";

            localStorage.setItem(
                "ticTheme",
                "light"
            );

        }

    }
);


/* =========================================
   STATS
========================================= */

function updateStatistics() {

    totalGames.textContent =
        statistics.games;


    totalWins.textContent =
        statistics.wins;


    totalLosses.textContent =
        statistics.losses;


    totalDraws.textContent =
        statistics.draws;


    const rate =
        statistics.games === 0
            ? 0
            : (
                statistics.wins /
                statistics.games
            ) * 100;


    winRate.textContent =
        `${rate.toFixed(1)}%`;


    streakText.textContent =
        `🔥 ${statistics.streak} streak`;

}


/* =========================================
   MATCH HISTORY
========================================= */

function addHistory(
    type,
    text
) {

    const now =
        new Date();


    const time =
        now.toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    history.unshift({

        type: type,

        text: text,

        time: time

    });


    if (history.length > 8) {

        history =
            history.slice(0, 8);

    }


    saveData();

    renderHistory();

}


/* =========================================
   RENDER HISTORY
========================================= */

function renderHistory() {

    if (
        history.length === 0
    ) {

        historyList.innerHTML = `

            <div class="empty-history">
                No matches played yet.
            </div>

        `;

        return;

    }


    historyList.innerHTML =
        history
            .map(
                item => `

                <div class="history-item">

                    <span
                        class="history-result ${item.type}">
                        ${getHistoryIcon(item.type)}
                        ${item.text}
                    </span>

                    <span class="history-time">
                        ${item.time}
                    </span>

                </div>

            `
            )
            .join("");

}


function getHistoryIcon(type) {

    if (type === "win") {
        return "🏆";
    }

    if (type === "loss") {
        return "🤖";
    }

    return "🤝";

}


/* =========================================
   CLEAR HISTORY
========================================= */

clearHistory.addEventListener(
    "click",
    function() {

        history = [];

        saveData();

        renderHistory();

    }
);


/* =========================================
   LOCAL STORAGE
========================================= */

function saveData() {

    localStorage.setItem(
        "ticScores",
        JSON.stringify(scores)
    );


    localStorage.setItem(
        "ticStats",
        JSON.stringify(statistics)
    );


    localStorage.setItem(
        "ticHistory",
        JSON.stringify(history)
    );


    localStorage.setItem(
        "ticPlayers",
        JSON.stringify(players)
    );

}


function loadSavedData() {

    const savedScores =
        localStorage.getItem(
            "ticScores"
        );


    const savedStats =
        localStorage.getItem(
            "ticStats"
        );


    const savedHistory =
        localStorage.getItem(
            "ticHistory"
        );


    const savedPlayers =
        localStorage.getItem(
            "ticPlayers"
        );


    if (savedScores) {

        scores =
            JSON.parse(
                savedScores
            );

    }


    if (savedStats) {

        statistics =
            JSON.parse(
                savedStats
            );

    }


    if (savedHistory) {

        history =
            JSON.parse(
                savedHistory
            );

    }


    if (savedPlayers) {

        players =
            JSON.parse(
                savedPlayers
            );

    }


    playerXInput.value =
        players.X;


    playerOInput.value =
        players.O;


    const savedTheme =
        localStorage.getItem(
            "ticTheme"
        );


    if (savedTheme === "light") {

        document.body.classList.add(
            "light"
        );

        themeBtn.textContent =
            "🌙";

    }
    else {

        themeBtn.textContent =
            "☀️";

    }


    updateScores();

    updateStatistics();

    renderHistory();


    difficultyArea.style.display =
        "none";

}


/* =========================================
   RESET SCORE BUTTON
========================================= */

resetScoreBtn.addEventListener(
    "click",
    resetScores
);


/* =========================================
   NEW GAME
========================================= */

newGameBtn.addEventListener(
    "click",
    newGame
);


/* =========================================
   KEYBOARD CONTROLS
========================================= */

document.addEventListener(
    "keydown",
    function(event) {

        const key =
            event.key.toLowerCase();


        if (key === "r") {

            message.classList.add(
                "hidden"
            );

            newGame();

            return;

        }


        if (key === "d") {

            themeBtn.click();

            return;

        }


        const number =
            Number(event.key);


        if (
            number >= 1 &&
            number <= 9
        ) {

            makeMove(
                number - 1
            );

        }

    }
);


/* =========================================
   WINDOW RESIZE
========================================= */

window.addEventListener(
    "resize",
    function() {

        const winner =
            checkWinner();


        if (
            winner &&
            gameOver
        ) {

            drawWinningLine(
                winner.combo
            );

        }

    }
);


/* =========================================
   INITIAL SETUP
========================================= */

newGame();

updateScores();

updateStatistics();

renderHistory();