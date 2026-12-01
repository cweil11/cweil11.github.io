const DODGE_LIMIT = 10;
const QUIZ_DATA = [
    {
        question: "Anyone can land a plane.",
        options: [
            { text: "True", correct: false, popup: "I know you don't think this is the answer. Try again!", move: true },
            { text: "False", correct: true }
        ]
    },
    {
        question: "What does a pilot actually do during a 6-hour flight?",
        options: [
            { text: "Constantly battle the wind with a white-knuckle grip on the yoke", correct: false, popup: "If you actually do this please don't tell us! Try again." },
            { text: "Monitor systems and handle airspace transitions. Oh and also fly the plane", correct: true },
            { text: "Argue with Air Traffic Control about why they can't go faster", correct: false, popup: "No wonder ATC has a large job turnover rate (I do not think that is actually true). Try again!" },
            { text: "Press one button at takeoff and play Sudoku until it is time to land", correct: false, popup: "This actually sounds kind of fun. Try again!" }
        ]
    },
    {
        question: "What does the \"Fasten Seatbelt\" sign actually indicate during a flight?",
        options: [
            { text: "Severe, life-threatening atmospheric instability", correct: false, popup: "Very scary, but no! Try again!" },
            { text: "The pilot needs a clear aisle to walk to the lavatory without making small talk", correct: false, popup: "Don't they have their own bathroom? Try again!" },
            { text: "A subtle reminder to passengers that physics still applies at 30,000 feet", correct: false, popup: "Sometimes people need these reminders. Try again!" },
            { text: "To prevent injuries from sudden aircraft movement please remain in your seat", correct: true },
            { text: "The plane has entered a localized pocket of zero-gravity", correct: false, popup: "This would be extremely interesting, but I am not sure if I would want to experience this. Try again!" }
        ]
    }
];

let currentIndex = 0;
let score = 0;
let answeredCurrent = false;

const qCounter = document.getElementById("q-counter");
const qPrompt = document.getElementById("q-prompt");
const optionsBox = document.getElementById("options-box");
const feedbackBox = document.getElementById("feedback-box");
const scoreLabel = document.getElementById("score-label");
const prevBtn = document.getElementById("prev-button");
const nextBtn = document.getElementById("next-button");
const resetBtn = document.getElementById("reset-button");

function showWrongFeedback(message) {
    feedbackBox.textContent = message;
    feedbackBox.className = "alert alert-warning mt-4";
}

function renderQuestion() {
    answeredCurrent = false;
    feedbackBox.className = "alert d-none mt-4";
    prevBtn.classList.add("d-none");
    nextBtn.classList.add("d-none");
    resetBtn.classList.add("d-none");
    optionsBox.textContent = "";

    const q = QUIZ_DATA[currentIndex];
    qCounter.textContent = `Question ${currentIndex + 1} of ${QUIZ_DATA.length}`;
    qPrompt.textContent = q.question;

    if (currentIndex > 0 && currentIndex < QUIZ_DATA.length) {
        prevBtn.classList.remove("d-none");
    }

    q.options.forEach((option) => {
        const btn = el("button", option.text, "btn, btn-outline-dark text-start py-2 px-3 dodge-btn");
        if (option.move) {
            let dodges = 0;
            btn.addEventListener("pointerenter", (e) => {
                if (answeredCurrent || e.pointerType !== "mouse" || dodges >= DODGE_LIMIT) return;
                dodges += 1;
                const dx = (Math.random() > 0.5 ? 1 : -1) * (100 + Math.floor(Math.random() * 100));
                const dy = (Math.random() > 0.5 ? 1 : -1) * (50 + Math.floor(Math.random() * 50));
                btn.style.transform = `translate(${dx}px, ${dy}px)`;
            });
        }

        btn.addEventListener("click", () => {
            if (answeredCurrent) return;

            if (option.correct) {
                answeredCurrent = true;
                score += 1;
                scoreLabel.textContent = `Score: ${score}`;
                btn.classList.remove("btn-outline-dark");
                btn.classList.add("btn-success");
                feedbackBox.textContent = "Congratulations that is correct!";
                feedbackBox.className = "alert alert-success mt-4";
                nextBtn.textContent = currentIndex === QUIZ_DATA.length - 1 ? "Finish Quiz" : "Next Question";
                nextBtn.classList.remove("d-none");
            } else {
                btn.style.transform = "translate(0px, 0px)";
                showWrongFeedback(option.popup);
            }
        });

        optionsBox.appendChild(btn);
    });
}

prevBtn.addEventListener("click", () => {
    if (currentIndex === 0 || currentIndex >= QUIZ_DATA.length) return;

    currentIndex -= 1;
    score -= 1;
    if (answeredCurrent) score -= 1;
    scoreLabel.textContent = `Score: ${score}`;
    renderQuestion();
});

nextBtn.addEventListener("click", () => {
    currentIndex += 1;
    if (currentIndex < QUIZ_DATA.length) {
        renderQuestion();
    } else {
        qCounter.textContent = "Quiz Completed";
        qPrompt.textContent = `Merry Christmas! You finished with a score of ${score}/${QUIZ_DATA.length}.`;
        optionsBox.textContent = "";
        feedbackBox.className = "alert d-none mt-4";
        prevBtn.classList.add("d-none");
        nextBtn.classList.add("d-none");
        resetBtn.classList.remove("d-none");
    }
});

resetBtn.addEventListener("click", () => {
    currentIndex = 0;
    score = 0;
    answeredCurrent = false;
    scoreLabel.textContent = `Score: ${score}`;
    renderQuestion();
});

renderQuestion();
