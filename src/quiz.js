/* Quizzes. Each question is [question, [right answer, ...wrong answers], reference, check].
   `check` is a word or phrase from the referenced BSB verses, so `node src/check-quiz.mjs`
   can confirm the answer is really there. Advanced and Scholar questions are the paid
   Quiz Pass; they live in functions/_lib/quiz-premium.mjs and are never sent to the page
   without a valid key. The supporter topics' questions are in functions/_lib/supporter.mjs. */
const QUIZ_LEVELS = [
  { id: 'beginner', name: 'Beginner', line: 'The best-known stories and verses.' },
  { id: 'growing', name: 'Growing', line: 'For regular readers.' },
  { id: 'advanced', name: 'Advanced', line: 'Names, places and details.', pass: true },
  { id: 'scholar', name: 'Scholar', line: 'For those who know the Bible well.', pass: true },
];
const QUIZ_TOPICS = [
  { id: 'beginnings', name: 'Creation and the patriarchs', line: 'Genesis, from Adam to Joseph.', art: 'adam' },
  { id: 'exodus', name: 'Moses and the Exodus', line: 'Egypt, the wilderness and the promised land.', art: 'moses' },
  { id: 'kings', name: 'Judges and kings', line: 'From Gideon and Ruth to David and Solomon.', art: 'jerusalem' },
  { id: 'prophets', name: 'Prophets and exile', line: 'Isaiah, Daniel, Jonah, Esther and the return.', art: 'belshazzar' },
  { id: 'poetry', name: 'Psalms and wisdom', line: 'Psalms, Proverbs, Job and Ecclesiastes.', art: 'morning' },
  { id: 'jesus', name: 'The life of Jesus', line: 'His birth, miracles, death and resurrection.', art: 'storm' },
  { id: 'teaching', name: 'Teachings and parables', line: 'The Sermon on the Mount and the stories Jesus told.', art: 'sower' },
  { id: 'church', name: 'Acts and the letters', line: 'Pentecost, Paul and the early church.', art: 'pentecost' },
];
// new packs for the supporter plan and church licence, at every level
const SUPPORTER_TOPICS = [
  { id: 'women', name: 'Women of the Bible', line: 'From Eve and Sarah to Mary, Lydia and Priscilla.', art: 'magdalen' },
  { id: 'said', name: 'Who said it?', line: 'Famous words, and the people who spoke them.', art: 'thomas' },
];
const QUIZ = {
  beginnings: {
    beginner: [
      ['What did God create on the first day?', ['Light', 'The sun and moon', 'The animals', 'Man and woman'], 'GEN.1.3-5', 'light'],
      ['Who was the first man?', ['Adam', 'Noah', 'Abraham', 'Seth'], 'GEN.2.20', 'adam'],
      ['Which son of Adam killed his brother?', ['Cain', 'Abel', 'Seth', 'Enoch'], 'GEN.4.8', 'cain'],
      ['What sign did God set in the clouds after the flood?', ['A rainbow', 'A dove', 'A star', 'A pillar of fire'], 'GEN.9.13', 'rainbow'],
      ['How many sons did Jacob have?', ['Twelve', 'Seven', 'Ten', 'Three'], 'GEN.35.22', 'twelve'],
      ['What did Jacob make for Joseph that stirred up his brothers\' jealousy?', ['A special robe', 'A gold ring', 'A silver cup', 'A sword'], 'GEN.37.3-4', 'robe'],
    ],
    growing: [
      ['Whom did God tell to offer his son on a mountain in Moriah?', ['Abraham', 'Isaac', 'Jacob', 'Noah'], 'GEN.22.2', 'moriah'],
      ['What did Esau sell to Jacob for a meal of stew?', ['His birthright', 'His blessing', 'His flocks', 'His land'], 'GEN.25.33', 'birthright'],
      ['What new name did God give Abram\'s wife, Sarai?', ['Sarah', 'Rebekah', 'Rachel', 'Leah'], 'GEN.17.15', 'sarah'],
      ['Where did Jacob dream of a stairway reaching to heaven?', ['Bethel', 'Hebron', 'Ur', 'Egypt'], 'GEN.28.12-19', 'bethel'],
      ['What new name did God give Jacob after he wrestled through the night?', ['Israel', 'Abraham', 'Judah', 'Edom'], 'GEN.32.28', 'israel'],
      ['Lot\'s wife looked back as fire rained down on which city?', ['Sodom', 'Babel', 'Nineveh', 'Jericho'], 'GEN.19.24-26', 'sodom'],
    ],
  },
  exodus: {
    beginner: [
      ['Where did Moses\' mother hide him as a baby?', ['In a basket among the reeds', 'In a cave', 'In a well', 'In the temple'], 'EXO.2.3', 'basket'],
      ['How did God first speak to Moses in the wilderness?', ['From a burning bush', 'In a dream', 'Through a prophet', 'From a cloud'], 'EXO.3.2-4', 'bush'],
      ['Which sea did God part for Israel?', ['The Red Sea', 'The Dead Sea', 'The Sea of Galilee', 'The Great Sea'], 'EXO.15.4', 'red sea'],
      ['What did Israel call the bread God sent from heaven?', ['Manna', 'Matzah', 'Showbread', 'Barley loaves'], 'EXO.16.31', 'manna'],
      ['On which mountain did God give Moses the Ten Commandments?', ['Mount Sinai', 'Mount Zion', 'Mount Carmel', 'Mount Ararat'], 'EXO.19.20', 'sinai'],
      ['Which brother did God send to speak for Moses?', ['Aaron', 'Joshua', 'Caleb', 'Jethro'], 'EXO.4.14', 'aaron'],
    ],
    growing: [
      ['What did the people make while Moses was on the mountain?', ['A golden calf', 'A bronze snake', 'A tower', 'A chariot'], 'EXO.32.4', 'calf'],
      ['At the first Passover, what did Israel put on their doorframes?', ['The blood of a lamb', 'Olive oil', 'Ashes', 'Water'], 'EXO.12.7', 'blood'],
      ['Who led Israel into the promised land after Moses died?', ['Joshua', 'Aaron', 'Caleb', 'Gideon'], 'JOS.1.1-2', 'joshua'],
      ['Which city\'s walls fell after Israel marched around it?', ['Jericho', 'Ai', 'Hebron', 'Jerusalem'], 'JOS.6.1-5', 'jericho'],
      ['How long did Israel wander in the wilderness?', ['Forty years', 'Seven years', 'Twelve years', 'Seventy years'], 'NUM.14.33', 'forty'],
      ['What does the first of the Ten Commandments say?', ['You shall have no other gods before Me', 'Honor your father and mother', 'You shall not murder', 'Remember the Sabbath day'], 'EXO.20.3', 'other gods'],
    ],
  },
  kings: {
    beginner: [
      ['Who defeated the giant Goliath?', ['David', 'Saul', 'Samson', 'Jonathan'], '1SA.17.50', 'david'],
      ['What did Samson tell Delilah was the secret of his strength?', ['His hair had never been cut', 'A magic sword', 'His armor', 'A ring from his father'], 'JDG.16.17', 'never been cut'],
      ['Who was the first king of Israel?', ['Saul', 'David', 'Solomon', 'Samuel'], '1SA.11.15', 'saul'],
      ['Which king was famous for his great wisdom?', ['Solomon', 'Saul', 'Ahab', 'Hezekiah'], '1KI.4.29-30', 'solomon'],
      ['Who told Naomi, "Where you go, I will go"?', ['Ruth', 'Orpah', 'Esther', 'Hannah'], 'RUT.1.16', 'ruth'],
      ['Which king built the first temple in Jerusalem?', ['Solomon', 'David', 'Saul', 'Josiah'], '1KI.6.1', 'solomon'],
    ],
    growing: [
      ['Which boy heard God calling him in the night?', ['Samuel', 'David', 'Josiah', 'Joash'], '1SA.3.10', 'samuel'],
      ['Which son of Saul was David\'s closest friend?', ['Jonathan', 'Absalom', 'Joab', 'Abner'], '1SA.18.1', 'jonathan'],
      ['Which prophet called down fire from heaven on Mount Carmel?', ['Elijah', 'Elisha', 'Samuel', 'Nathan'], '1KI.18.36-38', 'elijah'],
      ['How was Elijah taken up to heaven?', ['In a whirlwind', 'On a cloud', 'By an angel', 'In his sleep'], '2KI.2.11', 'whirlwind'],
      ['Which judge asked God for a sign with a wool fleece?', ['Gideon', 'Samson', 'Jephthah', 'Ehud'], 'JDG.6.37', 'fleece'],
      ['Which prophetess judged Israel under a palm tree?', ['Deborah', 'Jael', 'Miriam', 'Huldah'], 'JDG.4.4-5', 'deborah'],
    ],
  },
  prophets: {
    beginner: [
      ['Who was swallowed by a great fish?', ['Jonah', 'Daniel', 'Elijah', 'Peter'], 'JON.1.17', 'jonah'],
      ['Who was thrown into a den of lions?', ['Daniel', 'Jeremiah', 'Ezekiel', 'Joseph'], 'DAN.6.16', 'daniel'],
      ['Which city did God send Jonah to warn?', ['Nineveh', 'Babylon', 'Jerusalem', 'Tarshish'], 'JON.1.2', 'nineveh'],
      ['Which queen saved her people from Haman\'s plot?', ['Esther', 'Ruth', 'Vashti', 'Deborah'], 'EST.7.3-6', 'esther'],
      ['Who were thrown into the fiery furnace?', ['Shadrach, Meshach and Abednego', 'Peter, James and John', 'Shem, Ham and Japheth', 'Moses, Aaron and Hur'], 'DAN.3.20', 'abednego'],
      ['Which prophet wrote, "For unto us a child is born"?', ['Isaiah', 'Jeremiah', 'Amos', 'Malachi'], 'ISA.9.6', 'child'],
    ],
    growing: [
      ['Which king of Babylon saw a hand writing on the wall?', ['Belshazzar', 'Nebuchadnezzar', 'Cyrus', 'Darius'], 'DAN.5.1-5', 'belshazzar'],
      ['Which prophet was lowered into a muddy cistern?', ['Jeremiah', 'Isaiah', 'Ezekiel', 'Habakkuk'], 'JER.38.6', 'jeremiah'],
      ['Which prophet saw a valley of dry bones come to life?', ['Ezekiel', 'Daniel', 'Joel', 'Zechariah'], 'EZK.37.1-4', 'bones'],
      ['Which Persian king let the Jews go home to rebuild the temple?', ['Cyrus', 'Darius', 'Xerxes', 'Nebuchadnezzar'], 'EZR.1.1-3', 'cyrus'],
      ['What did Nehemiah lead the people to rebuild?', ['The wall of Jerusalem', 'Solomon\'s palace', 'The tower of Babel', 'The city of Jericho'], 'NEH.2.17', 'wall'],
      ['Which prophet married an unfaithful wife as a picture of God\'s love?', ['Hosea', 'Amos', 'Micah', 'Joel'], 'HOS.1.2', 'hosea'],
    ],
  },
  poetry: {
    beginner: [
      ['Finish Psalm 23:1: "The LORD is my…"', ['Shepherd', 'King', 'Rock', 'Light'], 'PSA.23.1', 'shepherd'],
      ['Which man lost everything but would not blame God?', ['Job', 'Jonah', 'Joseph', 'Jeremiah'], 'JOB.1.22', 'job'],
      ['"Your word is a lamp to my feet and a ___ to my path."', ['Light', 'Guide', 'Map', 'Road'], 'PSA.119.105', 'light'],
      ['According to Proverbs, what is the beginning of knowledge?', ['The fear of the LORD', 'Wealth', 'Old age', 'Many books'], 'PRO.1.7', 'fear'],
      ['"Trust in the LORD with all your heart, and lean not on your own…"', ['Understanding', 'Strength', 'Friends', 'Plans'], 'PRO.3.5', 'understanding'],
      ['Which book says, "To everything there is a season"?', ['Ecclesiastes', 'Proverbs', 'Psalms', 'Job'], 'ECC.3.1', 'season'],
    ],
    growing: [
      ['Finish Psalm 46:10: "Be still, and know that I am…"', ['God', 'here', 'near', 'King'], 'PSA.46.10', 'know that i am god'],
      ['According to Proverbs, what does a gentle answer turn away?', ['Wrath', 'Friends', 'Enemies', 'Sorrow'], 'PRO.15.1', 'wrath'],
      ['In Psalm 1, the blessed man is like a tree planted by what?', ['Streams of water', 'A great rock', 'The temple', 'A city wall'], 'PSA.1.3', 'streams'],
      ['In which land did Job live?', ['Uz', 'Ur', 'Moab', 'Edom'], 'JOB.1.1', 'uz'],
      ['Which psalm begins, "The heavens declare the glory of God"?', ['Psalm 19', 'Psalm 1', 'Psalm 23', 'Psalm 100'], 'PSA.19.1', 'heavens'],
      ['Which creature does Proverbs tell the lazy person to learn from?', ['The ant', 'The eagle', 'The lion', 'The bee'], 'PRO.6.6', 'ant'],
    ],
  },
  jesus: {
    beginner: [
      ['In which town was Jesus born?', ['Bethlehem', 'Nazareth', 'Jerusalem', 'Capernaum'], 'MAT.2.1', 'bethlehem'],
      ['Who baptized Jesus?', ['John the Baptist', 'Peter', 'Andrew', 'Elijah'], 'MAT.3.13', 'john'],
      ['What was Jesus\' first sign in John\'s Gospel?', ['Turning water into wine', 'Healing a blind man', 'Feeding five thousand', 'Walking on water'], 'JHN.2.9-11', 'wine'],
      ['How many apostles did Jesus appoint?', ['Twelve', 'Seven', 'Seventy', 'Three'], 'MRK.3.14', 'twelve'],
      ['Which disciple denied Jesus three times?', ['Peter', 'Judas', 'Thomas', 'John'], 'LUK.22.61', 'peter'],
      ['On which day did Jesus rise from the dead?', ['The third day', 'The seventh day', 'The fortieth day', 'The same day'], 'LUK.24.7', 'third'],
    ],
    growing: [
      ['Who agreed to betray Jesus for thirty pieces of silver?', ['Judas Iscariot', 'Peter', 'Thomas', 'Barabbas'], 'MAT.26.14-15', 'judas'],
      ['Which Roman governor handed Jesus over to be crucified?', ['Pontius Pilate', 'Herod', 'Caesar Augustus', 'Felix'], 'MAT.27.2', 'pilate'],
      ['Which disciple would not believe until he saw Jesus\' wounds?', ['Thomas', 'Philip', 'Andrew', 'Nathanael'], 'JHN.20.27', 'thomas'],
      ['Who climbed a tree to see Jesus pass by?', ['Zacchaeus', 'Nicodemus', 'Bartimaeus', 'Lazarus'], 'LUK.19.2-4', 'zacchaeus'],
      ['Whom did Jesus raise after four days in the tomb?', ['Lazarus', 'Jairus', 'Stephen', 'Simon'], 'JHN.11.39-44', 'lazarus'],
      ['Where did Jesus pray on the night of his arrest?', ['Gethsemane', 'Golgotha', 'Bethany', 'Emmaus'], 'MAT.26.36', 'gethsemane'],
    ],
  },
  teaching: {
    beginner: [
      ['In Jesus\' parable, who stopped to help the beaten man?', ['A Samaritan', 'A priest', 'A Levite', 'A soldier'], 'LUK.10.33', 'samaritan'],
      ['What did the prodigal son\'s father do when he saw him coming home?', ['Ran to him and embraced him', 'Sent him away', 'Made him a servant', 'Waited for an apology'], 'LUK.15.20', 'ran'],
      ['In the Lord\'s Prayer, what do we ask God to give us today?', ['Our daily bread', 'Great riches', 'A long life', 'A new home'], 'MAT.6.11', 'bread'],
      ['What did Jesus call the greatest commandment?', ['Love the Lord your God with all your heart', 'Keep the Sabbath holy', 'Do not steal', 'Give to the poor'], 'MAT.22.37-38', 'heart'],
      ['"I am the way and the truth and the…"', ['Life', 'Light', 'Door', 'Vine'], 'JHN.14.6', 'life'],
      ['Where did the wise man build his house?', ['On the rock', 'On the sand', 'By a river', 'On a hill'], 'MAT.7.24', 'rock'],
    ],
    growing: [
      ['"Blessed are the meek, for they will inherit the…"', ['Earth', 'Kingdom', 'Heavens', 'Riches'], 'MAT.5.5', 'earth'],
      ['Jesus compared the kingdom of heaven to which small seed?', ['A mustard seed', 'A grain of wheat', 'A fig seed', 'A barley seed'], 'MAT.13.31', 'mustard'],
      ['How many times did Jesus tell Peter to forgive?', ['Seventy-seven times', 'Seven times', 'Three times', 'Once'], 'MAT.18.22', 'seventy-seven'],
      ['"You are the salt of the earth… You are the ___ of the world."', ['Light', 'Hope', 'Bread', 'Voice'], 'MAT.5.14', 'light'],
      ['In the parable of the sower, what happened to the seed on the path?', ['Birds ate it', 'It grew a hundredfold', 'Thorns choked it', 'It withered in the sun'], 'MAT.13.4', 'birds'],
      ['What did Jesus say to do for those who persecute you?', ['Pray for them', 'Avoid them', 'Repay them', 'Report them'], 'MAT.5.44', 'pray'],
    ],
  },
  church: {
    beginner: [
      ['What filled the disciples on the day of Pentecost?', ['The Holy Spirit', 'A great fear', 'An angel', 'A bright cloud'], 'ACT.2.4', 'holy spirit'],
      ['On the road to which city did Saul meet Jesus?', ['Damascus', 'Emmaus', 'Jericho', 'Rome'], 'ACT.9.3', 'damascus'],
      ['By what other name is Saul known?', ['Paul', 'Peter', 'Silas', 'Barnabas'], 'ACT.13.9', 'paul'],
      ['Faith, hope and love remain. Which is the greatest?', ['Love', 'Faith', 'Hope', 'They are equal'], '1CO.13.13', 'love'],
      ['Which of these is part of the fruit of the Spirit?', ['Joy', 'Wealth', 'Power', 'Fame'], 'GAL.5.22', 'joy'],
      ['"I can do all things through ___ who gives me strength."', ['Christ', 'prayer', 'faith', 'friends'], 'PHP.4.13', 'christ'],
    ],
    growing: [
      ['Who was stoned to death while praying for his killers?', ['Stephen', 'James', 'Peter', 'Philip'], 'ACT.7.59-60', 'stephen'],
      ['Who was set apart with Saul for the first missionary journey?', ['Barnabas', 'Timothy', 'Luke', 'Titus'], 'ACT.13.2', 'barnabas'],
      ['Whose sight did God restore through Ananias?', ['Saul', 'Elymas', 'Simon', 'Cornelius'], 'ACT.9.17-18', 'saul'],
      ['What happened while Paul and Silas sang hymns in prison at midnight?', ['An earthquake opened the doors', 'An angel woke them', 'The guards fell asleep', 'A fire broke out'], 'ACT.16.25-26', 'earthquake'],
      ['"For all have sinned and fall short of the glory of…"', ['God', 'heaven', 'the law', 'Israel'], 'ROM.3.23', 'god'],
      ['Which Roman centurion sent for Peter and received the Holy Spirit?', ['Cornelius', 'Julius', 'Claudius Lysias', 'Felix'], 'ACT.10.1', 'cornelius'],
    ],
  },
};
