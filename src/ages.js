/* Age groups. A reader chooses theirs when they make an account (older accounts work it out
   from a date of birth); a guest picks one on the welcome screen. The whole Bible is open to everyone; what changes is what the app puts
   forward: the topics on Today, the topics a child can open, the children's stories, and
   larger reading for older readers. */
const AGES = {
  child: { name: 'Child', range: 'Under 13', art: 'eden', line: 'Bible stories, easy quizzes and topics for growing up.' },
  teen: { name: 'Teen', range: '13 to 17', art: 'wanderer', line: 'Faith, friends, doubts and the pressures of growing up.' },
  adult: { name: 'Adult', range: '18 to 59', art: 'sierra', line: 'The full study Bible, every topic and every quiz.' },
  aged: { name: 'Older reader', range: '60 and over', art: 'morning', line: 'Larger, clearer reading, and comfort for later life.' },
};
// 18 years, in days, the same number as firestore.rules
const ADULT_DAYS = 6575;
const daysSince = d => Math.floor((Date.now() - new Date(d)) / 864e5);
function groupOf(birth) {
  const years = (Date.now() - new Date(birth)) / 31557600000;
  return years < 13 ? 'child' : daysSince(birth) < ADULT_DAYS ? 'teen' : years < 60 ? 'adult' : 'aged';
}
const isMinor = birth => daysSince(birth) < ADULT_DAYS;
const minorGroup = g => g === 'child' || g === 'teen';

// topics about adult life, and the two written for adults' struggles, are not offered to children
const ADULT_TOPICS = new Set(['overcoming-lust', 'addiction', 'marriage', 'singleness', 'love-relationships', 'parenting',
  'money', 'work', 'leadership', 'rest', 'fasting', 'spiritual-warfare']);
const TODAY_PICKS = {
  child: ['closer-to-jesus', 'prayer', 'friendship', 'fear', 'honesty', 'anger', 'gratitude', 'courage'],
  teen: ['who-is-jesus', 'friendship', 'temptation', 'envy', 'anxiety', 'doubt', 'purpose', 'honouring-parents'],
  adult: ['overcoming-lust', 'closer-to-god', 'better-faith', 'closer-to-jesus', 'ways-of-jesus', 'anxiety', 'forgiveness', 'prayer'],
  aged: ['grief', 'illness', 'eternity', 'gratitude', 'loneliness', 'perseverance', 'prayer', 'resurrection'],
};
// what older readers start with; they can still change it in Themes and reading
const AGED_READING = { size: 1.25, lh: 1.85 };
const topicFor = (g, group) => group !== 'child' || !ADULT_TOPICS.has(g.id);
