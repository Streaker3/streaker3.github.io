/* Wer bekommt was? Nur hier ändern.
 * Persönliche Links:  https://streaker3.github.io/#kiki   und   …/#fernando  (die Startseite leitet hierher weiter)
 * Ohne #… stehen beide Geschenke auf …/geschenk/.
 * zweites: Adresse eines zweiten Geschenks (Knopf „Open second present“ nach dem Auspacken), sonst weglassen
 * spiel: "kuhhandel" oder "wizard"  ·  animation: "riss" | "seide" | "kristall" | "bluete" */
export const PERSONEN = {
  kiki: { name: "Kiki", gruss: "Merry Christmas, Kiki!", spiel: "wizard", animation: "bluete" },
  fernando: { name: "Fernando", gruss: "Merry Christmas, Fernando!", spiel: "kuhhandel", animation: "seide", zweites: "../padel/" },
};
export const SPIELE = {
  kuhhandel: { titel: "Kuhhandel", link: "https://streaker3.github.io/kuhhandel/?start=en", satz: "Haggle, bluff and collect cows", karten: ["k_hahn", "k_schwein", "k_kuh", "k_pferd", "k_katze"] },
  wizard: { titel: "Wizard", link: "https://streaker3.github.io/wizard/?start=en", satz: "Predict exactly how many tricks you’ll win", karten: ["w_1", "w_2", "w_0", "w_3", "w_4"] },
};
export const ANIMATIONEN = ["riss", "seide", "kristall", "bluete"];
