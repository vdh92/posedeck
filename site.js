// The deck at the top of the page: deals a random card with a random time. Nothing is saved or sent.
(() => {
  const es = document.documentElement.lang === 'es', base = es ? '../img/' : 'img/';
  const RELAXED = '#4a2fa8', PLAYFUL = '#a3186f', ADVENTUROUS = '#b3202f';
  // picture, color and card back, two sides, English, Spanish. Texts match the app's.
  const cards = [
    ['back_to_back', RELAXED, 0, ['Back to back', 'Sit back to back with your knees up. Sit tall and match your breathing.'], ['Espalda con espalda', 'Siéntense espalda con espalda, con las rodillas dobladas. Mantengan la espalda recta y respiren al mismo ritmo.']],
    ['side_stretch', RELAXED, 1, ['Side stretch', 'Stand side by side, an arm’s length apart. Join hands above and below, then lean your hips away from each other.'], ['Estiramiento lateral', 'De pie, lado a lado, a un brazo de distancia. Junten las manos arriba y abajo y alejen las caderas.']],
    ['childs_pose', RELAXED, 0, ['Child’s pose', 'Kneel facing each other, sit back on your heels and reach forward until your hands meet. Rest there.'], ['Postura del niño', 'Arrodíllense frente a frente, siéntense sobre los talones y estiren los brazos hasta tocarse las manos. Descansen ahí.']],
    ['warriors', PLAYFUL, 1, ['Twin warriors', 'Face away from each other with your back feet side by side. Bend the front knee and stretch both arms out.'], ['Guerreros gemelos', 'Miren en direcciones opuestas, con los pies de atrás juntos. Doblen la rodilla de adelante y estiren los dos brazos.']],
    ['double_tree', PLAYFUL, 1, ['Double tree', 'Stand side by side with your inner hands together overhead. Rest your outer foot on your calf or thigh, not on the knee.'], ['Árbol doble', 'De pie, lado a lado, junten arriba las manos de adentro. Apoyen el pie de afuera en la pantorrilla o el muslo, no en la rodilla.']],
    ['boat', PLAYFUL, 0, ['Partner boat', 'Sit facing each other and hold hands. Press your feet together and slowly lift your legs.'], ['Barco en pareja', 'Siéntense frente a frente y tómense de las manos. Junten las plantas de los pies y suban las piernas despacio.']],
    ['dancers', ADVENTUROUS, 1, ['Twin dancers', 'Stand facing each other, palms together. Hold one foot behind you and lift it slowly.'], ['Bailarines', 'De pie, frente a frente, junten las palmas. Tomen un pie por detrás y súbanlo despacio.']],
    ['plank', ADVENTUROUS, 0, ['High-five plank', 'Hold a plank facing each other. Lift one hand, clap palms, then change hands.'], ['Plancha con palmada', 'Hagan una plancha frente a frente. Levanten una mano, choquen las palmas y cambien de mano.']],
    ['own', RELAXED, 0, ['Slow dance', 'Not a yoga card: this one is homemade. In the app, you can add as many of your own as you like.'], ['Bailar lento', 'Esta no es de yoga: es una tarjeta propia. En la app pueden añadir todas las que quieran.']],
  ];
  const words = es ? { again: 'Nueva tarjeta', up: 'Se acabó el tiempo', swap: 'Cambien de lado', first: 'warriors' }
    : { again: 'New card', up: 'Time’s up', swap: 'Switch sides', first: 'warriors' };
  const $ = id => document.getElementById(id);
  const hero = $('hero'), deck = $('deck'), turn = $('turn'), front = $('front'), back = $('back'), drain = $('drain'), clock = $('clock'), name = $('name'), how = $('how'), again = $('again');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let left = [], last = null, timer = 0, sink = null, busy = false;

  const pick = () => {
    if (!left.length) left = cards.filter(c => c !== last);
    const card = left.splice(Math.floor(Math.random() * left.length), 1)[0];
    return last = card;
  };
  const wait = ms => new Promise(done => setTimeout(done, calm ? 0 : ms));

  async function deal() {
    if (busy) return;
    busy = true;
    clearInterval(timer);
    if (turn.classList.contains('up')) {
      turn.classList.remove('up');
      await wait(380);
    }
    const [picture, color, twoSides, en, sp] = pick(), text = es ? sp : en;
    front.src = base + picture + '.png';
    back.src = base + 'back' + [RELAXED, PLAYFUL, ADVENTUROUS].indexOf(color) + '.png';
    await front.decode().catch(() => {});
    hero.style.setProperty('--fill', color);
    hero.classList.add('playing');
    turn.classList.add('up');
    name.textContent = text[0];
    how.textContent = text[1];
    again.textContent = words.again;
    const seconds = 30 + 5 * Math.floor(Math.random() * 7), end = performance.now() + seconds * 1000;
    if (sink) sink.cancel();
    sink = drain.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: seconds * 1000, easing: calm ? `steps(${seconds})` : 'linear', fill: 'forwards' });
    const tick = () => {
      const rest = Math.max(0, Math.ceil((end - performance.now()) / 1000)), half = seconds / 2;
      const swapping = twoSides && rest <= half && rest > half - 4;
      clock.textContent = !rest ? words.up : swapping ? words.swap : `0:${String(rest).padStart(2, '0')}`;
      if (rest === 60) clock.textContent = '1:00';
      if (!rest) clearInterval(timer);
    };
    tick();
    timer = setInterval(tick, 200);
    busy = false;
  }
  deck.addEventListener('click', deal);
  again.addEventListener('click', deal);
  again.hidden = false;
})();
