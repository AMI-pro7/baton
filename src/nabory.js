// Подборки по теме: фильтры на странице «Поиск» и отдельные страницы /games/cars/, /games/sport/ и другие.
const l = (s) => s.split(' ');
export const SETS = {
  cars: l('parkovka polosa svetofor avtobus skoraya pozhar evakuator perekrestok obgon katok garazh probka gruzovik traktor moyka zapravka musor most pereezd strelka metro mototryuk kran ekskavator pogruzchik dostavka dvorniki gololed asteroidy drift vagony vagonetka paravoz parom bukser vertolet posadka raketa sputnik fonarshik'),
  sport: l('penalti chekanka kolco bouling billiard tennis ping vratar kerling drotiki strely estafeta baryery akrobaty batut nyryalka lyzhi serf skeyt sumo grusha skakalka hula frisbi tarelki skala pryzhok kanat snezhki bumerang'),
  calm: l('dyshi maslo pylesos sotri mozaika pary poliv pesok svetlyaki sozvezdie zaley chay kofe gorshok morozhenoe rybalka kapli uzel cepochka poryadok povorot pchelka rucheyok gazon utyata zatmenie sortirovka otlichie kolby nitka ten'),
};
// слово в адресе → фильтр
export const WHERE = { cars: 'cars', sport: 'sport', puzzles: 'think', reaction: 'tap', calm: 'calm' };
