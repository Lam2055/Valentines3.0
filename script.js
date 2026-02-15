const categories = [
    {
        name: "Timeline",
        questions: [
            { q: "Our first date location?", a: "Carrabbas", v: 200 },
            { q: "What did we do on our second date?", a: "Movies", v: 400 },
            { q: "Who said 'I love you' first?", a: "You", v: 600 },
            { q: "Where did we meet first?", a: "Anthony's", v: 800 },
            { q: "The exact place where we had our first kiss?", a: "Fire Place", v: 1000 }
        ]
    },
    {
        name: "Foodie Lore",
        questions: [
            { q: "My go-to snack?", a: "Peanuts", v: 200 },
            { q: "The meal you cook that I like the most?", a: "Chili", v: 400 },
            { q: "What did we eat on our first Valentine's?", a: "Pasta", v: 600 },
            { q: "My favorite late-night snack?", a: "You", v: 800 },
            { q: "The restaurant where we got the best food ever?", a: "Kalamata", v: 1000 }
        ]
    },
    {
        name: "Adventures",
        questions: [
            { q: "First place we visited together?", a: "Work", v: 200 },
            { q: "What animal did you love?", a: "Horse", v: 400 },
            { q: "The song we played at the fireplace?", a: "Wicked Games", v: 600 },
            { q: "Which trip had the best hotel room?", a: "London", v: 800 },
            { q: "The dream destination to see the sunset?", a: "Assateague", v: 1000 }
        ]
    },
    {
        name: "Small Things",
        questions: [
            { q: "The full name you gave me?", a: "Mars Potato Jones", v: 200 },
            { q: "The name I call Max?", a: "Tax man", v: 400 },
            { q: "My favorite movie of all time?", a: "Sinners", v: 600 },
            { q: "What did I say when I saw Peyton for the first time?", a: "That's a big dog", v: 800 },
            { q: "If I could have any superpower, what would I pick?", a: "Teleportation", v: 1000 }
        ]
    },
    {
        name: "The Vault",
        questions: [
            { q: "My secret nickname for you?", a: "Patches", v: 200 },
            { q: "What was I wearing the very first time you saw me?", a: "Yellow sweater and black pants", v: 400 },
            { q: "The place we got the most drunk?", a: "Fagers", v: 600 },
            { q: "What is the one thing I do that always makes you laugh?", a: "Anything", v: 800 },
            { q: "The moment I knew you were 'The One'?", a: "When I cried in your arms", v: 1000 }
        ]
    }
];

const finalJ = {
    category: "OUR FUTURE",
    question: "The specific city we will be visiting for our big anniversary trip in 5 years?",
    answer: "Tokyo"
};

const sarcasms = ["Wrong. Couch tonight?", "Ouch. Do you even know me?", "Incorrect. Even the dog knew that.", "Wow. It's like you weren't even there."];
const compliments = ["You're a genius! ❤️", "Flawless victory! 🌹", "Master of Memories! 🥰"];

let score = 0, answered = 0, activeQ = null, activeCell = null, currentWager = 0, finalWager = 0;
const totalQ = 25;
const categoryTracking = [0, 0, 0, 0, 0];
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function init() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const board = document.getElementById('jeopardy-board');
    
    // Pick Daily Double
    const ddRow = Math.floor(Math.random() * 2) + 3; // Rows 4 or 5
    const ddCol = Math.floor(Math.random() * 5);
    
    categories.forEach((c, idx) => {
        const h = document.createElement('div'); h.className='category-title'; h.id = `cat-header-${idx}`; h.innerText=c.name; board.appendChild(h);
    });

    for(let i=0; i<5; i++){
        categories.forEach((c, catIdx) => {
            const q = c.questions[i];
            const div = document.createElement('div');
            div.className = 'cell'; div.innerText = `$${q.v}`; 
            div.setAttribute('data-cat', catIdx);
            if(i === ddRow && catIdx === ddCol) div.setAttribute('data-dd', 'true');

            div.onclick = () => {
                activeQ = q; activeCell = div;
                if(div.getAttribute('data-dd') === 'true') {
                    document.getElementById('daily-double-sound').play();
                    const max = Math.max(score, 1000);
                    const w = prompt(`💖 DAILY DOUBLE! 💖\nWager up to $${max}:`, q.v);
                    currentWager = parseInt(w) || q.v;
                    if(currentWager > max) currentWager = max;
                } else {
                    currentWager = q.v;
                }
                showQuestion();
            };
            board.appendChild(div);
        });
    }
}

function showQuestion() {
    document.getElementById('question-text').innerText = activeQ.q;
    document.getElementById('value-tag').innerText = `STAKES: $${currentWager}`;
    document.getElementById('modal').classList.remove('hidden');
    document.getElementById('answer-input').value = "";
    document.getElementById('feedback').innerText = "";
    document.getElementById('answer-input').focus();
}

document.getElementById('submit-btn').onclick = () => {
    const user = document.getElementById('answer-input').value.toLowerCase().replace(/[^a-z0-9]/g, '');
    const real = activeQ.a.toLowerCase().replace(/[^a-z0-9]/g, '');

    if(user === real) {
        score += currentWager; answered++;
        const cIdx = parseInt(activeCell.getAttribute('data-cat'));
        categoryTracking[cIdx]++;
        document.getElementById('success-sound').play();
        activeCell.classList.add('used');
        document.getElementById('modal').classList.add('hidden');
        if(currentWager >= 1000) explodeHearts();
        if(categoryTracking[cIdx] === 5) {
            document.getElementById('clear-fanfare').play();
            const header = document.getElementById(`cat-header-${cIdx}`);
            header.innerText = "💖 CLEARED"; header.style.color = "var(--gold)";
        }
    } else {
        score -= currentWager;
        document.getElementById('wrong-sound').play();
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 500);
        document.getElementById('feedback').innerText = sarcasms[Math.floor(Math.random()*sarcasms.length)];
    }
    document.getElementById('score').innerText = score;
    if(answered === totalQ) startFinalJeopardy();
};

function startFinalJeopardy() {
    setTimeout(() => {
        document.getElementById('final-jeopardy-screen').classList.remove('hidden');
        document.getElementById('current-total').innerText = score;
        document.getElementById('final-jeopardy-music').play();
    }, 1500);
}

document.getElementById('lock-wager-btn').onclick = () => {
    finalWager = parseInt(document.getElementById('final-wager-input').value) || 0;
    if(finalWager > score || finalWager < 0) { alert("Invalid wager!"); return; }
    document.getElementById('wager-area').classList.add('hidden');
    document.getElementById('final-question-area').classList.remove('hidden');
    document.getElementById('final-question-text').innerText = finalJ.question;
};

document.getElementById('final-submit-btn').onclick = () => {
    const ans = document.getElementById('final-answer-input').value.toLowerCase().replace(/[^a-z0-9]/g, '');
    const real = finalJ.answer.toLowerCase().replace(/[^a-z0-9]/g, '');
    ans === real ? score += finalWager : score -= finalWager;
    document.getElementById('final-jeopardy-screen').classList.add('hidden');
    document.getElementById('win-screen').classList.remove('hidden');
    document.getElementById('final-score').innerText = `$${score}`;
    explodeHearts();
};

document.getElementById('steal-btn').onclick = () => {
    activeCell.classList.add('used'); answered++;
    categoryTracking[parseInt(activeCell.getAttribute('data-cat'))]++;
    document.getElementById('modal').classList.add('hidden');
};

document.getElementById('close-btn').onclick = () => document.getElementById('modal').classList.add('hidden');
function explodeHearts() { for(let i=0; i<50; i++) particles.push({ x: window.innerWidth/2, y: window.innerHeight/2, vx: (Math.random()-0.5)*20, vy: (Math.random()-0.5)*20, size: Math.random()*25+10 }); }
function animate() { ctx.clearRect(0,0,canvas.width, canvas.height); particles.forEach((p, i) => { p.x += p.vx; p.y += p.vy; p.vy += 0.2; ctx.font = `${p.size}px Arial`; ctx.fillText('❤️', p.x, p.y); if(p.y > canvas.height) particles.splice(i,1); }); requestAnimationFrame(animate); }
init(); animate();