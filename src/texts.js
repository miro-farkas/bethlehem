// Every narration line. The key is also the audio file name:
//   assets/audio/voice/<key>.mp3
// If the recording exists it is played, otherwise the device's Slovak
// text-to-speech voice reads the text. See docs/nahravky.md.
export const LINES = {
  ui_vitaj: 'Ahoj! Poď si vypočuť príbeh o tom, ako sa narodil Ježiško.',

  story_01_a: 'Mária a Jozef sa vybrali na dlhú cestu do Betlehema.',
  story_01_b: 'Mária sedela na oslíkovi. Čoskoro sa mal narodiť malý Ježiško.',

  story_02_a: 'V Betleheme bolo veľa ľudí. Nikde nebolo voľné miesto.',
  story_02_b: 'Nemám miesto. Ale môžete prespať v maštali.',

  story_03_a: 'V maštali bolo teplo. Bol tam oslík a volček.',
  story_03_b: 'V tú noc sa narodil malý Ježiško.',
  story_03_c: 'Mária ho zavinula a uložila do jasličiek na mäkké seno.',

  story_04_a: 'V noci pastieri strážili na poli svoje ovečky.',
  story_04_b: 'Zrazu sa nebo rozžiarilo a prišiel anjel.',
  story_04_c: 'Nebojte sa! Narodil sa Ježiško. Nájdete ho v jasličkách.',
  story_04_d: 'Pastieri sa veľmi potešili a ponáhľali sa do Betlehema.',

  story_05_a: 'Ďaleko na východe uvideli traja králi na nebi novú jasnú hviezdu.',
  story_05_b: 'Vydali sa za ňou na ťavách. Hviezda im ukazovala cestu.',

  story_06_a: 'Hviezda zastala nad maštaľou. Všetci prišli k jasličkám.',
  story_06_b: 'Králi sa Ježiškovi poklonili a dali mu vzácne dary.',
  story_06_c: 'Pastieri mu priniesli malého baránka.',
  story_06_d: 'Veselé Vianoce!',

  ui_preskumaj: 'Teraz sa môžeš dotknúť každej postavičky v betleheme.',

  explore_jezisko: 'Toto je malý Ježiško. Na Vianoce oslavujeme jeho narodeniny.',
  explore_maria: 'Toto je Mária, Ježiškova mamička. Stará sa o neho s láskou.',
  explore_jozef: 'Toto je Jozef. Bol tesár a chráni Máriu aj Ježiška.',
  explore_anjel: 'Toto je anjel. Priniesol pastierom radostnú správu.',
  explore_hviezda: 'Toto je betlehemská hviezda. Ukázala kráľom cestu k Ježiškovi.',
  explore_pastieri: 'Toto sú pastieri. Ako prví prišli pozdraviť Ježiška.',
  explore_melichar: 'Toto je kráľ Melichar. Priniesol Ježiškovi zlato.',
  explore_gaspar: 'Toto je kráľ Gašpar. Priniesol kadidlo, ktoré krásne vonia.',
  explore_baltazar: 'Toto je kráľ Baltazár. Priniesol myrhu, vzácny voňavý olej.',
  explore_tava: 'Toto je ťava. Doniesla kráľov z ďalekej krajiny.',
  explore_oslik: 'Toto je oslík. Niesol Máriu celú cestu do Betlehema.',
  explore_volcek: 'Toto je volček. Svojím dychom zohrieval malého Ježiška.',
  explore_ovecka: 'Toto je ovečka. Prišla s pastiermi až k jasličkám.',
  explore_betlehem: 'Toto je mestečko Betlehem. Tu sa narodil Ježiško.',
};

// Optional short sound clips (children imitating animals). No TTS fallback.
export const SOUNDS = ['zvuk_ovecka', 'zvuk_oslik', 'zvuk_volcek', 'piesen_ticha_noc'];

export const TITLE = 'Betlehem';
