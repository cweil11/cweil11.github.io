const TRIVIA_DECK = [
    {
        category: "Christmas Baking",
        question: "Traditionally, British Christmas pudding is stirred from east to west by every member of the household on 'Stir-up Sunday' while making a wish. What hidden item baked inside symbolizes good luck and wealth for the finder?",
        answer: "A silver sixpence (or coin). Other traditional charms included a ring for marriage and a thimble for thrift."
    },
    {
        category: "Literary Christmas",
        question: "Charles Dickens wrote 'A Christmas Carol' in just six weeks in 1843—partially while taking 15-to-20-mile night walks through London. Who was the very first ghost to visit Ebenezer Scrooge?",
        answer: "Jacob Marley, his deceased business partner, who arrives before the Ghosts of Christmas Past, Present, and Yet to Come."
    },
    {
        category: "Holiday History & Baking",
        question: "Before Queen Victoria popularized decorating whole evergreen trees, gingerbread houses became a Christmas tradition in Germany thanks to the publication of which famous fairy tale?",
        answer: "'Hansel and Gretel' by the Brothers Grimm (1812), which inspired German bakers to craft intricate 'Hexenhäuser' (witch's houses)."
    },
    {
        category: "Winter Walking & Folklore",
        question: "In Icelandic folklore, what giant feline creature is said to prowl the snowy countryside at Christmas, eating anyone who hasn't received new clothes to wear before Christmas Eve?",
        answer: "The Yule Cat (Jólakötturinn)—a tradition originally used by farmers to encourage workers to finish processing autumn wool before winter."
    },
    {
        category: "Festive Origins",
        question: "Which beloved Christmas song was originally written in 1857 by James Lord Pierpont for a Thanksgiving church program rather than Christmas?",
        answer: "'Jingle Bells' (originally titled 'The One Horse Open Sleigh'), which also became the first song ever broadcast from space in 1965."
    }
];

let currentIndex = 0;
let isFlipped = false;

const cardEl = document.getElementById("flashcard");
const categoryEl = document.getElementById("card-category");
const questionEl = document.getElementById("card-question");
const answerEl = document.getElementById("card-answer");
const counterEl = document.getElementById("card-counter");
const prevBtn = document.getElementById("prev-button");
const nextBtn = document.getElementById("next-button");

function renderCardContent(index) {
    const item = TRIVIA_DECK[index];
    categoryEl.textContent = item.category;
    questionEl.textContent = item.question;
    answerEl.textContent = item.answer;
    counterEl.textContent = `Card ${index + 1} of ${TRIVIA_DECK.length}`;
}

function setFlipped(flipState) {
    isFlipped = flipState;
    cardEl.classList.toggle("is-flipped", isFlipped);
    cardEl.setAttribute("aria-pressed", String(isFlipped));
}

function goToCard(nextIndex) {
    const wrappedIndex = (nextIndex + TRIVIA_DECK.length) % TRIVIA_DECK.length;

    cardEl.classList.add("is-switching");

    setTimeout(() => {
        currentIndex = wrappedIndex;
        setFlipped(false);
        renderCardContent(currentIndex);
        cardEl.classList.remove("is-switching");
    }, 220);
}

cardEl.addEventListener("click", () => {
    setFlipped(!isFlipped);
});

cardEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setFlipped(!isFlipped);
    }
});

prevBtn.addEventListener("click", () => goToCard(currentIndex - 1));
nextBtn.addEventListener("click", () => goToCard(currentIndex + 1));

renderCardContent(currentIndex);
