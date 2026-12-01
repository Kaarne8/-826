import { createCardElement, flipCard } from './card.js';

const allCards = [
    '🍎', '🍐', '🍒', '🍉', '🍇', '🍓', '🍌', '🍍',
    '🥝', '🥥', '🍑', '🍈', '🍋', '🍊', '🍏', '🥕'
];


const gameBoard = document.getElementById('game-board');
const yritykset = document.getElementById('yritykset');
const oikein = document.getElementById('oikein');
const vaarin = document.getElementById('vaarin');
const peliaika = document.getElementById('peliaika');

const lopetusikkuna = document.getElementById('lopetusikkuna');
const lopetuspisteet = document.getElementById('lopetuspisteet');
const lopetustiedot = document.getElementById('lopetustiedot');


let firstCard = null;
let secondCard = null;
let lockBoard = false;
let loydetytparit = 0;
let pelinparimaara = 0;
let kaantymisajastin = null;
let yritystenmaara = 0;
let vaaratparit = 0;
let sekunnit = 0;
let peliajastin = null;
let audioContext = null;

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [array[i], array[randomIndex]] = [array[randomIndex], array[i]];
    }
}


function soitaPieni(korkeus, aloitus, kesto) {
    if (!audioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        audioContext = new AudioContext();
    }

    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const voimakkuus = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = korkeus;

    voimakkuus.gain.setValueAtTime(0.0001, aloitus);
    voimakkuus.gain.exponentialRampToValueAtTime(0.15, aloitus + 0.02);
    voimakkuus.gain.exponentialRampToValueAtTime(0.0001, aloitus + kesto);

    oscillator.connect(voimakkuus);
    voimakkuus.connect(audioContext.destination);

    oscillator.start(aloitus);
    oscillator.stop(aloitus + kesto);
}

function soitaAani(aani) {
    if (!audioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        audioContext = new AudioContext();
    }

    const aika = audioContext.currentTime;

    if (aani === 'kaanto') {
        soitaPieni(450, aika, 0.12);
    }

    if (aani === 'pari') {
        soitaPieni(600, aika, 0.15);
        soitaPieni(800, aika + 0.13, 0.2);
    }

    if (aani === 'virhe') {
        soitaPieni(300, aika, 0.18);
        soitaPieni(220, aika + 0.16, 0.22);
    }
}

// Laskee lopulliset pisteet.
function laskePisteet() {
    const tulos =
        loydetytparit * 20 - yritystenmaara * 2 - sekunnit * 1;

    return Math.max(0, Math.round(tulos * 10) / 10);
}


function paivitaTilastot() {
    yritykset.textContent = `Yritykset: ${yritystenmaara}`;
    oikein.textContent = `Oikein: ${loydetytparit}`;
    vaarin.textContent = `Väärin: ${vaaratparit}`;
    peliaika.textContent = `Aika: ${sekunnit} sekuntia`;
}

function kaynnistaAjastin() {
    if (peliajastin !== null) return;

    peliajastin = setInterval(() => {
        sekunnit++;
        paivitaTilastot();
    }, 1000);
}

function pysaytaAjastin() {
    clearInterval(peliajastin);
    peliajastin = null;
}


export function stopGame() {
    pysaytaAjastin();

    if (kaantymisajastin !== null) {
        clearTimeout(kaantymisajastin);
        kaantymisajastin = null;
    }

    firstCard = null;
    secondCard = null;
    lockBoard = false;

    gameBoard.innerHTML = '';
    lopetusikkuna.hidden = true;
}


export function createBoard(cardCount) {
    stopGame();

    // Nollaa edellisen pelin tulokset
    loydetytparit = 0;
    vaaratparit = 0;
    pelinparimaara = cardCount / 2;
    yritystenmaara = 0;
    sekunnit = 0;

    paivitaTilastot();

    const selectedCards = allCards.slice(0, cardCount / 2);
    const cards = [...selectedCards, ...selectedCards];

    shuffle(cards);

    cards.forEach(card => {
        const cardElement = createCardElement(card);

        cardElement.addEventListener('click', () => {
            if (lockBoard) return;
            if (cardElement === firstCard) return;

            flipCard(cardElement, handleCardFlip);
        });

        gameBoard.appendChild(cardElement);
    });
}

function handleCardFlip(cardElement) {
    if (lockBoard) return;
    if (cardElement === firstCard) return;

    soitaAani('kaanto');
    kaynnistaAjastin();

    if (!firstCard) {
        firstCard = cardElement;
        return;
    }


    secondCard = cardElement;
    yritystenmaara++;

    paivitaTilastot();

    checkForMatch();
}


function checkForMatch() {
    const isMatch = firstCard.dataset.card === secondCard.dataset.card;

    if (isMatch) {
        soitaAani('pari');
        disableCards();
    } else {
        soitaAani('virhe');
        vaaratparit++;
        paivitaTilastot();
        unflipCards();
    }
}

// Tarkistaa onko peli läpäisty
function disableCards() {
    loydetytparit++;
    resetBoard();
    paivitaTilastot();

    if (loydetytparit === pelinparimaara) {
        lockBoard = true;
        pysaytaAjastin();

        lopetuspisteet.textContent = `${laskePisteet()} pistettä`;

        lopetustiedot.textContent =
            `Yrityksiä: ${yritystenmaara}\n` +
            `Oikein: ${loydetytparit}\n` +
            `Väärin: ${vaaratparit}\n` +
            `Aika: ${sekunnit} sekuntia`;

        lopetusikkuna.hidden = false;
    }
}
function unflipCards() {
    lockBoard = true;

    kaantymisajastin = setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');

        firstCard.textContent = '';
        secondCard.textContent = '';

        kaantymisajastin = null;
        resetBoard();
    }, 1500);
}

function resetBoard() {
    [firstCard, secondCard, lockBoard] = [null, null, false];
}