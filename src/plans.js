/* Reading plans. Each track is a run of books ("GEN-DEU", or "PSA,PRO") spread evenly
   over the days; the year plan reads two tracks side by side. Supporter plans come with
   the supporter plan and the church licence. src/make-packs.mjs prints a journal of each
   free plan. */
const PLANS = {
  year: { art: 'sierra', name: 'The whole Bible in a year', d: 'About three chapters a day, reading Old and New Testaments side by side.', tracks: ['GEN-MAL', 'MAT-REV'], days: 365 },
  nt90: { art: 'transfig', name: 'New Testament in 90 days', d: 'Three chapters a day, from Matthew to Revelation.', tracks: ['MAT-REV'], days: 90 },
  gospels: { art: 'magi', name: 'The Gospels in 30 days', d: 'The life of Jesus, three chapters a day.', tracks: ['MAT-JHN'], days: 30 },
  wisdom: { art: 'philosopher', name: 'Psalms and Proverbs in 60 days', d: 'Three chapters a day of prayer and wisdom.', tracks: ['PSA,PRO'], days: 60 },
  acts: { art: 'pentecost', name: 'Acts in 14 days', d: 'Two chapters a day, from Pentecost to Paul in Rome.', tracks: ['ACT'], days: 14, supporter: true },
  paul: { art: 'damascus', name: 'Paul\'s letters in 30 days', d: 'Romans to Philemon, about three chapters a day.', tracks: ['ROM-PHM'], days: 30, supporter: true },
  torah: { art: 'moses', name: 'The books of Moses in 60 days', d: 'Genesis to Deuteronomy, about three chapters a day.', tracks: ['GEN-DEU'], days: 60, supporter: true },
  prophets: { art: 'belshazzar', name: 'The Prophets in 120 days', d: 'Isaiah to Malachi, about two chapters a day.', tracks: ['ISA-MAL'], days: 120, supporter: true },
};
