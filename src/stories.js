/* Bible stories for children. Each is retold in simple words, links to the chapter to read
   together, and ends with a question to talk about and a four-question quiz in the same
   form as src/quiz.js: [question, [right answer, ...wrong answers], reference, check].
   `node src/check-quiz.mjs` confirms each check word is in the referenced BSB verses. */
const STORIES = [
  {
    id: 'creation', title: 'God makes the world', ref: 'GEN.1', art: 'eden',
    tell: [
      'In the beginning there was nothing at all, only God. Then God spoke, and light appeared. Day by day he made the sky and the sea, the dry land and the plants, the sun, the moon and the stars.',
      'He filled the water with fish and the sky with birds, and the land with every kind of animal. Last of all, God made people. He made them like himself, so they could know him and love him.',
      'God looked at everything he had made, and it was very good. Then he rested.',
    ],
    think: 'What is your favourite thing that God made? Say thank you to him for it.',
    verse: 'GEN.1.31',
    quiz: [
      ['What was the very first thing God made?', ['Light', 'Fish', 'Trees', 'People'], 'GEN.1.3', 'light'],
      ['Whom did God make in his own image?', ['Man and woman', 'The animals', 'The stars', 'The fish'], 'GEN.1.27', 'male and female'],
      ['What did God say about everything he had made?', ['It was very good', 'It was too small', 'It was not finished', 'It needed fixing'], 'GEN.1.31', 'very good'],
      ['On which day did God rest?', ['The seventh day', 'The first day', 'The third day', 'The tenth day'], 'GEN.2.2', 'seventh day'],
    ],
  },
  {
    id: 'noah', title: 'Noah and the great flood', ref: 'GEN.6', art: 'rainy',
    tell: [
      'The world had become full of people who did wrong things. But one man, Noah, loved God and listened to him.',
      'God told Noah to build a huge boat called an ark. Noah built it just as God said, and he took his family and two of every kind of animal inside. Then the rain came, for forty days and forty nights, and water covered the land.',
      'God kept everyone in the ark safe. When the water went down, a dove came back with an olive leaf. God put a rainbow in the clouds, as a promise that he would never flood the whole earth again.',
    ],
    think: 'Noah obeyed God even when it was hard. What is one way you can obey God this week?',
    verse: 'GEN.9.13',
    quiz: [
      ['What did God tell Noah to build?', ['An ark', 'A tower', 'A house', 'A wall'], 'GEN.6.14', 'ark'],
      ['How many of every kind of animal went into the ark?', ['Two', 'Ten', 'One', 'A hundred'], 'GEN.6.19', 'two of every'],
      ['What did the dove bring back to Noah?', ['An olive leaf', 'A fish', 'A flower', 'A stone'], 'GEN.8.11', 'olive leaf'],
      ['What sign did God put in the clouds?', ['A rainbow', 'A star', 'A cross', 'A crown'], 'GEN.9.13', 'rainbow'],
    ],
  },
  {
    id: 'abraham', title: 'Abraham counts the stars', ref: 'GEN.15', art: 'starry',
    tell: [
      'Abraham (who was first called Abram) and his wife Sarah were very old, and they had no children. But God made Abraham a promise.',
      'One night God took Abraham outside and said, “Look up at the sky and count the stars, if you can. That is how many people will come from your family.” Abraham believed God.',
      'Years later, when Abraham was a hundred years old, Sarah had a baby boy. They called him Isaac, and they laughed with joy. God always keeps his promises.',
    ],
    think: 'God kept his promise to Abraham, even though it took a long time. Is there something you are waiting for?',
    verse: 'GEN.15.6',
    quiz: [
      ['What did God tell Abraham to count?', ['The stars', 'The sheep', 'The trees', 'The camels'], 'GEN.15.5', 'count the stars'],
      ['What was the name of Abraham\'s wife?', ['Sarah', 'Ruth', 'Mary', 'Esther'], 'GEN.21.1', 'Sarah'],
      ['What did Abraham and Sarah call their son?', ['Isaac', 'Joseph', 'David', 'Samuel'], 'GEN.21.3', 'Isaac'],
      ['How old was Abraham when baby Isaac was born?', ['A hundred', 'Twenty', 'Forty', 'Seventy'], 'GEN.21.5', 'a hundred years old'],
    ],
  },
  {
    id: 'joseph', title: 'Joseph forgives his brothers', ref: 'GEN.37', art: 'sierra',
    tell: [
      'Jacob had twelve sons, and he loved Joseph the most. He gave Joseph a beautiful robe. Joseph\'s brothers were jealous, so they sold him to traders, who took him far away to Egypt.',
      'Joseph had many hard years in Egypt, but God was with him. God helped Joseph explain the king\'s dreams, and the king, called Pharaoh, put Joseph in charge of the whole land.',
      'When a famine came, Joseph\'s brothers travelled to Egypt to buy food. Joseph could have been angry with them. Instead he forgave them and cared for his whole family. He told them, “You meant to harm me, but God meant it for good.”',
    ],
    think: 'Joseph forgave his brothers. Is there someone you need to forgive?',
    verse: 'GEN.50.20',
    quiz: [
      ['What special present did Jacob give Joseph?', ['A robe', 'A sword', 'A horse', 'A ring'], 'GEN.37.3', 'robe'],
      ['What did Joseph\'s jealous brothers do to him?', ['Sold him to traders', 'Made him their king', 'Gave him a farm', 'Sent him to school'], 'GEN.37.28', 'sold him'],
      ['What did Pharaoh put Joseph in charge of?', ['All the land of Egypt', 'One small farm', 'The king\'s horses', 'A ship'], 'GEN.41.41', 'all the land of egypt'],
      ['What did Joseph say God meant his hard times for?', ['For good', 'For nothing', 'To punish him', 'To make him rich'], 'GEN.50.20', 'for good'],
    ],
  },
  {
    id: 'red-sea', title: 'Crossing the Red Sea', ref: 'EXO.14', art: 'moses',
    tell: [
      'God\'s people, the Israelites, had been slaves in Egypt for a long time. God chose Moses to lead them out to freedom.',
      'But Pharaoh changed his mind and chased after them with his army. The people were trapped between the soldiers and the sea, and they were very afraid.',
      'Moses said, “Do not be afraid. The Lord will fight for you.” He stretched out his hand over the sea, and God pushed the water back with a strong wind. The people walked right through on dry ground, and God brought them safely to the other side.',
    ],
    think: 'God made a way when there seemed to be no way. When do you feel afraid? You can ask God to help you.',
    verse: 'EXO.14.14',
    quiz: [
      ['Who chased the Israelites with his army?', ['Pharaoh', 'Goliath', 'Herod', 'Darius'], 'EXO.14.8', 'Pharaoh'],
      ['What did Moses stretch out over the sea?', ['His hand', 'A net', 'A flag', 'A rope'], 'EXO.14.21', 'stretched out his hand'],
      ['How did the people cross the sea?', ['On dry ground', 'In boats', 'By swimming', 'On a bridge'], 'EXO.14.22', 'dry ground'],
      ['Moses said the Lord would do what for them?', ['Fight for them', 'Build them a city', 'Make them rich', 'Give them a king'], 'EXO.14.14', 'fight for you'],
    ],
  },
  {
    id: 'david', title: 'David and the giant', ref: '1SA.17', art: 'jerusalem',
    tell: [
      'An enemy army had a giant soldier named Goliath. Every day he shouted at God\'s people, and every soldier was too scared to fight him.',
      'David was only a young shepherd boy, but he trusted God. He said, “God kept me safe from lions and bears when I looked after my sheep. He will keep me safe now.”',
      'David picked five smooth stones from a stream and took his sling. He told Goliath, “The battle is the Lord\'s.” With one stone, David knocked the giant down. Everyone saw that God is stronger than anyone.',
    ],
    think: 'David was small, but God is big. What feels like a giant in your life?',
    verse: '1SA.17.47',
    quiz: [
      ['What was the name of the giant?', ['Goliath', 'Pharaoh', 'Samson', 'Saul'], '1SA.17.4', 'Goliath'],
      ['What animals did David look after?', ['Sheep', 'Camels', 'Horses', 'Goats'], '1SA.17.34', 'sheep'],
      ['What did David take from the stream?', ['Five smooth stones', 'A long spear', 'A fishing net', 'A gold cup'], '1SA.17.40', 'five smooth stones'],
      ['David said the battle belongs to whom?', ['The Lord', 'The king', 'The giant', 'The soldiers'], '1SA.17.47', 'the battle is the lord\'s'],
    ],
  },
  {
    id: 'daniel', title: 'Daniel in the lions\' den', ref: 'DAN.6', art: 'belshazzar',
    tell: [
      'Daniel loved God and prayed to him every day. Some men who were jealous of Daniel tricked King Darius into making a new law: for thirty days, nobody could pray to anyone except the king.',
      'Daniel kept on praying to God, three times a day, just as he always had. So the men had him thrown into a den full of hungry lions.',
      'The king could not sleep all night. In the morning he ran to the den, and Daniel called out, “My God sent his angel and shut the lions\' mouths!” Daniel was not hurt at all, because he trusted in God.',
    ],
    think: 'Daniel kept praying even when it was hard. When could you talk to God each day?',
    verse: 'DAN.6.22',
    quiz: [
      ['Which king signed the new law?', ['Darius', 'Pharaoh', 'David', 'Herod'], 'DAN.6.9', 'Darius'],
      ['How many times a day did Daniel pray?', ['Three', 'One', 'Seven', 'Ten'], 'DAN.6.10', 'three times a day'],
      ['Where was Daniel thrown?', ['Into the lions\' den', 'Into the sea', 'Into a fire', 'Into a well'], 'DAN.6.16', 'den of lions'],
      ['Whom did God send to shut the lions\' mouths?', ['His angel', 'A shepherd', 'The king', 'A soldier'], 'DAN.6.22', 'his angel'],
    ],
  },
  {
    id: 'jonah', title: 'Jonah and the big fish', ref: 'JON.1', art: 'jonah',
    tell: [
      'God asked Jonah to go to the city of Nineveh and tell the people to stop doing wrong. But Jonah did not want to go, so he got on a ship going the other way.',
      'A huge storm came, and the sailors threw Jonah into the sea. God sent a great fish to swallow him. Jonah was inside the fish for three days and three nights, and there he prayed to God.',
      'The fish spat Jonah out on dry land. This time Jonah went to Nineveh. The people believed God and turned away from the wrong things they were doing, and God forgave them.',
    ],
    think: 'God gave Jonah a second chance, and the people of Nineveh too. How does it feel to be forgiven?',
    verse: 'JON.2.2',
    quiz: [
      ['Which city did God send Jonah to?', ['Nineveh', 'Bethlehem', 'Rome', 'Egypt'], 'JON.1.2', 'Nineveh'],
      ['What swallowed Jonah?', ['A great fish', 'A lion', 'A bear', 'A whale shark'], 'JON.1.17', 'great fish'],
      ['How long was Jonah inside the fish?', ['Three days and three nights', 'One hour', 'Forty days', 'A whole year'], 'JON.1.17', 'three days'],
      ['What did the people of Nineveh do?', ['They believed God', 'They laughed at Jonah', 'They ran away', 'They built a wall'], 'JON.3.5', 'believed god'],
    ],
  },
  {
    id: 'jesus-born', title: 'Jesus is born', ref: 'LUK.2', art: 'magi',
    tell: [
      'Mary and Joseph travelled to the town of Bethlehem. The town was so full that there was no room for them in the guest room.',
      'That night Mary\'s baby was born. She wrapped him in cloths and laid him in a manger, where the animals ate their food. His name was Jesus, God\'s own Son.',
      'Out in the fields, shepherds were watching their sheep. Suddenly an angel appeared and said, “I bring you good news of great joy! A Saviour has been born for you.” The shepherds hurried to find baby Jesus, and they praised God for all they had seen.',
    ],
    think: 'The angel said Jesus is good news for everyone. Who could you tell about Jesus?',
    verse: 'LUK.2.11',
    quiz: [
      ['Which town was baby Jesus born in?', ['Bethlehem', 'Nazareth', 'Jerusalem', 'Rome'], 'LUK.2.4', 'Bethlehem'],
      ['What was the name of Jesus\' mother?', ['Mary', 'Sarah', 'Ruth', 'Martha'], 'LUK.2.5', 'Mary'],
      ['Where did Mary lay baby Jesus?', ['In a manger', 'In a palace', 'In a boat', 'In a tent'], 'LUK.2.7', 'manger'],
      ['Who heard the good news from an angel that night?', ['Shepherds', 'Fishermen', 'Soldiers', 'Kings'], 'LUK.2.8', 'shepherds'],
    ],
  },
  {
    id: 'storm', title: 'Jesus calms the storm', ref: 'MRK.4', art: 'storm',
    tell: [
      'One evening Jesus and his friends got into a boat to cross the lake. Jesus was tired, so he lay down at the back of the boat and fell asleep on a cushion.',
      'A terrible storm blew up. The waves crashed into the boat, and it began to fill with water. His friends woke him up and cried, “Teacher, don\'t you care that we are going to drown?”',
      'Jesus stood up and said to the wind and the waves, “Silence! Be still!” At once the wind stopped and the lake was perfectly calm. His friends were amazed and asked, “Who is this? Even the wind and the sea obey him!”',
    ],
    think: 'Jesus was with his friends in the storm. What can you remember when you feel scared?',
    verse: 'MRK.4.39',
    quiz: [
      ['What was Jesus doing when the storm began?', ['Sleeping on a cushion', 'Fishing', 'Eating dinner', 'Swimming'], 'MRK.4.38', 'cushion'],
      ['What did Jesus say to the wind and the waves?', ['Silence! Be still!', 'Go away!', 'Hurry up!', 'Help us!'], 'MRK.4.39', 'be still'],
      ['What happened to the lake after Jesus spoke?', ['It was perfectly calm', 'It froze over', 'It dried up', 'It got bigger'], 'MRK.4.39', 'perfectly calm'],
      ['What did Jesus\' friends say obeys him?', ['The wind and the sea', 'The fish', 'The soldiers', 'The birds'], 'MRK.4.41', 'obey'],
    ],
  },
  {
    id: 'loaves', title: 'Five loaves and two fish', ref: 'JHN.6', art: 'sermon',
    tell: [
      'A huge crowd followed Jesus up a hillside to hear him teach. It was getting late, and everyone was hungry, but there was nowhere to buy food for so many people.',
      'A boy in the crowd had five small loaves of bread and two little fish. He gave them to Jesus. Jesus thanked God for the food and began to share it out.',
      'Everyone ate as much as they wanted, about five thousand men, as well as women and children. Afterwards the disciples collected the leftovers, and they filled twelve baskets.',
    ],
    think: 'The boy gave Jesus what he had, and Jesus did something amazing with it. What could you share?',
    verse: 'JHN.6.11',
    quiz: [
      ['Who gave his lunch to Jesus?', ['A boy', 'A king', 'A soldier', 'A teacher'], 'JHN.6.9', 'boy'],
      ['How many loaves of bread did he have?', ['Five', 'Two', 'Twelve', 'One'], 'JHN.6.9', 'five barley loaves'],
      ['How many fish did he have?', ['Two small fish', 'Five big fish', 'Ten fish', 'No fish'], 'JHN.6.9', 'two small fish'],
      ['How many baskets of leftovers were there?', ['Twelve', 'Two', 'Seven', 'Forty'], 'JHN.6.13', 'twelve baskets'],
    ],
  },
  {
    id: 'lost-sheep', title: 'The lost sheep', ref: 'LUK.15', art: 'prodigal',
    tell: [
      'Jesus told a story about a shepherd who had a hundred sheep. One day he counted them and found that one was missing.',
      'The shepherd left the others and went looking for the lost sheep until he found it. Then he joyfully put it on his shoulders and carried it home. He called his friends and said, “Celebrate with me! I have found my lost sheep!”',
      'Jesus said that God is like that shepherd. There is great joy in heaven when one lost person comes back to God.',
    ],
    think: 'God never stops caring about you, even when you feel far away. How does that make you feel?',
    verse: 'LUK.15.7',
    quiz: [
      ['How many sheep did the shepherd have?', ['A hundred', 'Ten', 'Twelve', 'A thousand'], 'LUK.15.4', 'hundred sheep'],
      ['How many sheep were lost?', ['One', 'Two', 'Ten', 'All of them'], 'LUK.15.4', 'loses one'],
      ['How did the shepherd carry the sheep home?', ['On his shoulders', 'In a cart', 'In a basket', 'On a donkey'], 'LUK.15.5', 'shoulders'],
      ['Heaven is full of joy when a sinner does what?', ['Repents', 'Runs away', 'Gets rich', 'Falls asleep'], 'LUK.15.7', 'repents'],
    ],
  },
  {
    id: 'zacchaeus', title: 'Zacchaeus climbs a tree', ref: 'LUK.19', art: 'morning',
    tell: [
      'Zacchaeus was a tax collector in the town of Jericho. He was rich, but he had cheated people, and nobody liked him.',
      'When Jesus came to town, Zacchaeus wanted to see him. But he was too short to see over the crowd, so he ran ahead and climbed up a sycamore-fig tree.',
      'Jesus stopped under the tree and said, “Zacchaeus, hurry and come down. Today I must stay at your house.” Zacchaeus was so happy that he changed his ways. He gave half of what he owned to the poor and paid back everyone he had cheated.',
    ],
    think: 'Jesus chose to spend time with someone nobody liked. Who could you be kind to?',
    verse: 'LUK.19.10',
    quiz: [
      ['What was Zacchaeus\' job?', ['Tax collector', 'Fisherman', 'Shepherd', 'Carpenter'], 'LUK.19.2', 'tax collector'],
      ['Why couldn\'t Zacchaeus see Jesus?', ['He was small', 'It was dark', 'He was asleep', 'He was far away'], 'LUK.19.3', 'small in stature'],
      ['What did Zacchaeus climb?', ['A sycamore-fig tree', 'A mountain', 'A wall', 'A ladder'], 'LUK.19.4', 'sycamore'],
      ['How much of what he owned did Zacchaeus give to the poor?', ['Half', 'None', 'All of it', 'One coin'], 'LUK.19.8', 'half'],
    ],
  },
  {
    id: 'easter', title: 'Jesus is alive!', ref: 'LUK.24', art: 'emmaus',
    tell: [
      'Jesus died on a cross, and his friends laid his body in a tomb cut into the rock. They were very sad.',
      'Early on Sunday morning, some women went to the tomb. They found that the big stone had been rolled away, and Jesus\' body was not there. Two angels in shining clothes said, “Why do you look for the living among the dead? He is not here; he has risen!”',
      'The women ran to tell the disciples, and Peter ran to the tomb to see for himself. Later Jesus came and met his friends, and they knew it was true: Jesus is alive!',
    ],
    think: 'Jesus is alive today. What would you like to say to him?',
    verse: 'LUK.24.6',
    quiz: [
      ['What had happened to the stone at the tomb?', ['It was rolled away', 'It was painted', 'It was bigger', 'Nothing'], 'LUK.24.2', 'stone rolled away'],
      ['Who told the women that Jesus had risen?', ['Two angels', 'A soldier', 'A gardener', 'The king'], 'LUK.24.4', 'two men'],
      ['What did the angels say?', ['He is not here; he has risen!', 'He has gone home', 'He is asleep', 'Come back tomorrow'], 'LUK.24.6', 'he has risen'],
      ['Which disciple ran to the tomb?', ['Peter', 'Judas', 'Thomas', 'Matthew'], 'LUK.24.12', 'Peter'],
    ],
  },
];
