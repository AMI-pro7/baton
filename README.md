# Батон / Baton

Больше двухсот маленьких игр в одной ленте. Они играют сами: коснись, и дальше ты. Надоела игра, смахни вверх. У каждой есть уровни, вызов другу, лайки и рекорд. Ленту можно [скачать в телефон](https://playbaton.app/offline/) и играть в самолёте без связи.

More than two hundred tiny games in one feed. They play themselves: tap, and it's you. Bored? Swipe up. Every game has levels, a challenge link, likes and a best score. You can [save the feed](https://playbaton.app/en/offline/) and play on a plane with no signal.

**[Играть](https://playbaton.app/)** · **[Play](https://playbaton.app/en/)** · [все игры / all games](https://playbaton.app/games/)

[![Baton](https://playbaton.app/share-en.jpg)](https://playbaton.app/en/)

## Сделай свою игру / Make your own game

1. Открой [мастерскую](https://playbaton.app/make/), опиши идею и скопируй задание для любого ИИ. Или напиши код сам: хватит тридцати строк.
2. Вставь код. Робот сам научится играть в твою игру и покажет, где ошибка, если она есть.
3. Отправь ссылку другу или заявку в общую ленту.

Open the [workshop](https://playbaton.app/en/make/), describe an idea, let any AI write the code or write thirty lines yourself. A robot learns to play your game on the spot. Then send a link to a friend or an entry to the feed.

```js
game({
  name: { ru: 'Точка', en: 'Dot' },
  how: { ru: 'Тапай в круге', en: 'Tap inside the ring' },
  ink: ['#fff3d6', '#ff5a1f', '#1f6fe0', '#17171c'],
  start(s) { s.x = 0; s.v = 1; },
  step(s, hand) {
    s.x += s.v; if (s.x > 100) s.dead = true;
    if (hand.tap) { if (Math.abs(s.x - 50) < 9) { s.score++; s.x = 0; s.v += 0.08; fx('coin', 50, 90, s.score); } else s.dead = true; }
  },
  draw(s, p) { p.edge = 0.8; p.ring(50, 90, 11, 2, 'b'); p.baton(s.x, 90, 1, 0); },
});
```

[Правила для игр](https://playbaton.app/rules/): можно почти всё, отказ всегда с причиной. [Rules for games](https://playbaton.app/en/rules/): almost everything goes, and a no always comes with a reason.

Чужой код выполняется в закрытой рамке без сети и без доступа к странице. Автор остаётся автором: его имя стоит в ленте, а игру он может попросить убрать в любой день.

Other people's code runs in a sealed frame with no network and no access to the page. Authors keep their rights: the name is shown in the feed, and a game is taken down on request any day.
