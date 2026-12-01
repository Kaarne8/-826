
import { createBoard, stopGame } from './board.js';

document.addEventListener('DOMContentLoaded', () => {
    const korttimaaravalinta = document.getElementById('korttimaaravalinta');
    const aloitapeli = document.getElementById('aloitapeli');
    const uudelleenkaynnistys = document.getElementById('uudelleenkaynnistys');
    const uusiPeliLopussa = document.getElementById('uusiPeliLopussa');

    const aloitusvalikko = document.getElementById('aloitusvalikko');
    const pelinakyma = document.getElementById('pelinakyma');
    const lopetusikkuna = document.getElementById('lopetusikkuna');

    function naytaAloitusvalikko() {
        stopGame();

        lopetusikkuna.hidden = true;
        pelinakyma.hidden = true;
        aloitusvalikko.hidden = false;
    }
    function aloitaPeli() {
        const korttimaara = Number(korttimaaravalinta.value);
        createBoard(korttimaara);

        aloitusvalikko.hidden = true;
        pelinakyma.hidden = false;
        lopetusikkuna.hidden = true;
    }

    aloitapeli.addEventListener('click', aloitaPeli);

    uudelleenkaynnistys.addEventListener('click', naytaAloitusvalikko);

    uusiPeliLopussa.addEventListener('click', naytaAloitusvalikko);
});
