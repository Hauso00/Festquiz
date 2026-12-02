const EXAMPLE_QUIZ = {
  id: 'eksempel',
  title: 'Eksempelquiz: Musikk og verden',
  questions: [
    { id: 'q1', type: 'mc', text: 'Hvem synger «Rolling in the Deep»?', image: null, audio: null, audioStart: 0, timeLimit: 20,
      options: ['Adele', 'Amy Winehouse', 'Duffy', 'Florence Welch'], correct: 0 },
    { id: 'q2', type: 'order', text: 'Sett låtene i rekkefølge etter når de kom ut (eldst først)', image: null, audio: null, audioStart: 0, timeLimit: 40,
      items: ['Hey Jude – The Beatles', 'Bohemian Rhapsody – Queen', 'Billie Jean – Michael Jackson', 'Smells Like Teen Spirit – Nirvana'] },
    { id: 'q3', type: 'year', text: 'Hvilket år ble «Take On Me» med a-ha en hit verden over?', image: null, audio: null, audioStart: 0, timeLimit: 25,
      answer: 1985, min: 1960, max: 2020, tolerance: 10 },
    { id: 'q4', type: 'map', text: 'Hvor arrangeres Roskilde Festival? Plasser nålen på kartet!', image: null, audio: null, audioStart: 0, timeLimit: 30,
      lat: 55.6176, lng: 12.0789, label: 'Roskilde, Danmark', radiusKm: 800 },
  ],
};
