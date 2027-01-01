// Как играть: по два коротких куска на игру. Видны на странице игры и в самом файле страницы, для поиска.
// Сверено с правилами в games/ и igry/: меняешь очки в игре — поправь и здесь.
export const PRO = {
  freeze: {
    ru: ['Ты ведёшь людей мимо спящего великана. Держишь палец — все идут, отпустил — замерли. Великан считает до трёх и открывает глаза: заметит любого, кто ещё шевелится.', 'Хвост останавливается чуть позже тебя, поэтому с длинной цепочкой замирай раньше. Каждый, кто дошёл до ворот, приносит очко. Замер перед самым взглядом — ещё одно. Иногда великан зевает и засыпает снова.'],
    en: ['You lead people past a sleeping giant. Hold and everybody walks, let go and everybody freezes. The giant counts to three and opens his eyes, and he spots anyone who still moves.', 'The tail stops a little later than you do, so with a long line freeze earlier. Everyone who reaches the gate brings a point, and freezing right before he looks brings one more. Sometimes the giant yawns and falls asleep again.'] },
  giant: {
    ru: ['Великан идёт за твоей лампой по игрушечному городу. Он ставит то левую, то правую ногу, а наступать можно только в просвет между домами.', 'Веди лампу так, чтобы в просвет попала нога, а не сам свет. Два шага подряд точно по середине дают лишнее очко, находка на дороге — ещё два. Улица сужается, шаги становятся чаще.'],
    en: ['A giant follows your lamp through a toy town. He steps with the left foot, then the right, and only the gaps between the houses are safe.', 'Place the lamp so that the foot lands in the gap, not the light itself. Two steps in a row right in the middle bring an extra point, a find on the road brings two. The street narrows and the steps come faster.'] },
  lights: {
    ru: ['Ты не водитель, ты светофор. Держишь палец — зелёный тем, кто едет вверх и вниз, отпустил — тем, кто едет поперёк.', 'Машины не ждут вечно: одна простояла слишком долго, и заход окончен. Столкновение тоже конец. Пропускай без остановки: за каждые три машины подряд дают лишнее очко, а за скорую — ещё два.'],
    en: ['You are not a driver, you are the traffic light. Hold for a green light up and down, let go for a green light across.', 'Cars will not wait forever: one that stands too long ends the run, and so does a crash. Let them pass without stopping: every third car in a row brings an extra point, an ambulance brings two.'] },
  knock: {
    ru: ['Подо льдом кто-то стучит. Сначала послушай, потом отстучи тот же ритм.', 'Ответил без единой ошибки — лёд становится прозрачнее, и к ударам добавляются два очка. Одна ошибка даёт трещину, вторая подряд заканчивает заход. Со звуком играть намного легче, но ритм видно и без него.'],
    en: ['Somebody is knocking under the ice. Listen first, then tap the same rhythm back.', 'A clean answer makes the ice clearer and adds two points to the knocks. One mistake cracks the ice, a second one in a row ends the run. It is much easier with sound, but the rhythm can be seen too.'] },
  swift: {
    ru: ['Держишь палец — трос цепляется за крюк впереди и несёт тебя по дуге. Отпустил — летишь дальше сам.', 'Отпускай, когда летишь вверх. Перескочил через крюк — очков больше, а за каждого пойманного на лету дают ещё два. Вниз падать нельзя, и стоять на месте тоже: снизу догоняют.'],
    en: ['Hold and the rope catches the next hook and swings you along an arc. Let go and you fly on by yourself.', 'Let go while you are moving up. Skip a hook for more points, and catch someone in the air for two more. Do not fall, and do not hang about: the danger rises from below.'] },
  orbit: {
    ru: ['Ты кружишь вокруг звезды. Коснулся — сорвался по прямой, и тебя ловит следующая звезда.', 'Направление решает миг касания: смотри, куда ты летишь, а не где ты сейчас. Перепрыгнул через звезду — очков вчетверо больше. Кружить долго нельзя, а дальше некоторые звёзды сами начинают двигаться.'],
    en: ['You circle a star. Tap and you leave in a straight line until the next star catches you.', 'The moment of the tap decides the direction: watch where you are heading, not where you are. Jumping over a star brings far more points. You cannot circle for long, and later some of the stars begin to move.'] },
  wave: {
    ru: ['Держишь — летишь вправо, отпустил — влево. Ущелье петляет, сужается, а посередине встают камни.', 'Короткие касания держат тебя почти прямо. Прошёл вплотную к стене или камню — получил очко за риск, подобрал огонёк — ещё три.'],
    en: ['Hold to fly right, let go to fly left. The canyon winds and narrows, and rocks stand in the middle.', 'Short taps keep you almost straight. Passing close to a wall or a rock brings a point for the risk, a light on the way brings three.'] },
  drift: {
    ru: ['Машина летит по дороге над облаками. Каждое касание поворачивает её в другую сторону, и она входит в поворот боком.', 'Касайся чуть раньше угла: машину ещё несёт по старому пути. Два ровных поворота подряд дают лишнее очко. Дорога постепенно сужается, а скорость растёт.'],
    en: ['The car flies along a road above the clouds. Every tap turns it the other way, and it slides through the bend.', 'Tap a little before the corner, because the car still carries on along the old path. Two neat bends in a row bring an extra point. The road narrows and the speed grows.'] },
  beat: {
    ru: ['Шар скачет по плиткам в такт, и каждая плитка звучит своей нотой. Веди пальцем, чтобы под шаром всегда что-то было.', 'Плитка с искрой даёт два лишних очка, а с третьего точного попадания подряд растёт и каждая нота. Дальше плитки становятся уже, темп быстрее, и некоторые начинают ездить.'],
    en: ['A ball hops over the tiles in time, and every tile plays its own note. Drag so that there is always something under the ball.', 'A tile with a spark brings two extra points, and from the third exact landing in a row every note is worth more. Later the tiles get narrower, the tempo faster, and some of them begin to slide.'] },
  tower: {
    ru: ['Этаж ездит над башней туда и обратно. Коснись — он ляжет, а всё, что свисает, отрежет.', 'Не торопись: этаж вернётся. Пять точных попаданий подряд делают башню снова шире. Промахнулся совсем — строить больше не на чем.'],
    en: ['A floor slides back and forth over the tower. Tap to drop it, and whatever hangs over the edge is cut off.', 'Do not rush: the floor comes back. Five exact drops in a row make the tower wider again. Miss it completely and there is nothing left to build on.'] },
  bakery: {
    ru: ['Роняй выпечку в корзину: две одинаковые слипаются в одну побольше, и так до самой большой.', 'Времени сколько угодно, думать можно долго. Крупное держи у стенки, а мелкое роняй рядом с таким же. Гора выше черты заканчивает заход.'],
    en: ['Drop buns into the basket: two equal ones merge into a bigger one, all the way up to the biggest.', 'There is no clock, so think as long as you like. Keep the big ones by the wall and drop the small ones next to their twins. A pile above the line ends the run.'] },
  grasshopper: {
    ru: ['Кузнечик бежит по кочкам сам. Коснись — он прыгнет, коснись в воздухе — прыгнет ещё раз.', 'Второй прыжок береги на случай, если первый вышел коротким. Над некоторыми кочками висит добыча: приземлись точно под ней и получишь два очка. Бег понемногу ускоряется.'],
    en: ['The grasshopper runs over the mounds by itself. Tap to jump, tap in the air to jump again.', 'Save the second jump for when the first one falls short. Some mounds have a treat above them: land right under it for two points. The run slowly gets faster.'] },
  pancake: {
    ru: ['Блин крутится в воздухе. Коснись, когда он падает и лежит ровно: сковорода подкинет его снова.', 'Совсем ровный блин даёт два очка, чуть наклонный — одно, а блин ребром заканчивает заход. Чем выше стопка, тем больше оборотов он делает.'],
    en: ['The pancake spins in the air. Tap when it is falling and lies flat, and the pan tosses it up again.', 'A flat pancake brings two points, a slightly tilted one brings one, and one on its edge ends the run. The higher the stack, the more turns it makes.'] },
  bridge: {
    ru: ['Держи палец — багет растёт. Отпусти — он ляжет мостом на соседнюю крышу.', 'Слишком короткий или слишком длинный багет не спасёт. Попал в середину крыши — прибавка растёт с каждым разом подряд. Долго стоять нельзя: крыша проседает.'],
    en: ['Hold and the baguette grows. Let go and it falls across to the next roof as a bridge.', 'Too short or too long will not save you. Hit the middle of the roof and the bonus grows every time in a row. Do not stand still for long: the roof sinks.'] },
  tray: {
    ru: ['Посуда падает сверху, а ты водишь поднос. Гора на нём качается и отстаёт от руки, так что веди плавно.', 'Поймал по центру — два очка. Восемь предметов уносят на кухню и дают ещё пять. Разбил хоть один — заход окончен.'],
    en: ['Dishes fall from above and you move the tray. The pile sways and lags behind your hand, so move smoothly.', 'A catch in the middle brings two points. Eight items are carried away to the kitchen for five more. Break just one and the run is over.'] },
  pipe: {
    ru: ['Вода поднимается по трубам. Тапай по кускам, поворачивай их и прокладывай ей дорогу наверх.', 'Дорога наверх есть всегда, остальное только путает. Готовь два-три куска заранее: вода не останавливается и со временем течёт быстрее.'],
    en: ['Water climbs the pipes. Tap the pieces to turn them and lay its way up.', 'There is always a way up, the rest is there to confuse you. Prepare two or three pieces ahead, because the water never stops and flows faster with time.'] },
  shift: {
    ru: ['Картинку разрезали и перепутали. Двигай ряды и столбцы, пока она не соберётся.', 'Ходов на уровне немного, поэтому сначала подумай. В заходе без конца вместо ходов время.'],
    en: ['The picture was cut up and mixed. Slide the rows and columns until it comes together.', 'A level gives only a few moves, so think first. In the endless run there is a clock instead of moves.'] },
  g1: {
    ru: ['Рыба выпрыгивает из воды по дуге, а кот сидит посередине. Коснись, когда она у самой лапы.', 'Поймал точно — два очка. Упустил рыбу или схватил сапог — заход окончен, так что сначала посмотри, что летит.'],
    en: ['Fish leap out of the water in an arc, and the cat sits in the middle. Tap when one is right at the paw.', 'An exact catch brings two points. Miss a fish or grab a boot and the run is over, so look at what is flying first.'] },
};
export const HOW = { ru: 'Как играть', en: 'How to play' }, MORE = { ru: 'Другие игры', en: 'Other games' };
