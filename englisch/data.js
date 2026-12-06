/* Sternenenglisch – Inhalte (alle Texte selbst geschrieben, Unit-2-Niveau „In the spotlight") */
window.DATA = (function () {

/* ---------- Adjektiv → Adverb ---------- */
// r: Regeltyp  ly | ily | fully | irr
const ADV = [
  ['slow','slowly','ly','langsam'],['quick','quickly','ly','schnell'],['quiet','quietly','ly','leise'],
  ['loud','loudly','ly','laut'],['calm','calmly','ly','ruhig'],['nervous','nervously','ly','nervös'],
  ['clear','clearly','ly','deutlich'],['great','greatly','ly','großartig, sehr'],['excited','excitedly','ly','aufgeregt'],
  ['sad','sadly','ly','traurig'],['bad','badly','ly','schlecht'],['polite','politely','ly','höflich'],
  ['nice','nicely','ly','nett, schön'],['perfect','perfectly','ly','perfekt'],['brave','bravely','ly','mutig'],
  ['proud','proudly','ly','stolz'],['sudden','suddenly','ly','plötzlich'],['safe','safely','ly','sicher'],
  ['angry','angrily','ily','wütend'],['happy','happily','ily','glücklich, fröhlich'],['easy','easily','ily','leicht'],
  ['cheeky','cheekily','ily','frech'],['hungry','hungrily','ily','hungrig'],['noisy','noisily','ily','laut, lärmend'],
  ['lazy','lazily','ily','faul'],['lucky','luckily','ily','glücklich (Glück haben)'],
  ['careful','carefully','fully','vorsichtig, sorgfältig'],['beautiful','beautifully','fully','schön'],
  ['wonderful','wonderfully','fully','wunderbar'],['helpful','helpfully','fully','hilfsbereit'],
  ['good','well','irr','gut'],['fast','fast','irr','schnell'],['hard','hard','irr','hart, fleißig']
];

/* ---------- Adjektiv oder Adverb? ---------- */
// s: Satz mit ___ , w: [Adjektiv, Adverb], a: richtige Lösung (0 = Adjektiv, 1 = Adverb), d: kurze Begründung
const AOA = [
  ['Mia reads the poem ___ .',['clear','clearly'],1,'Wie liest Mia? → clearly'],
  ['Our teacher always speaks ___ .',['clear','clearly'],1,'Wie spricht sie? → clearly'],
  ['The answer is ___ .',['clear','clearly'],0,'Nach „is" beschreibt das Wort die Sache (the answer).'],
  ['The test was ___ .',['easy','easily'],0,'Nach „was" beschreibt das Wort die Sache (the test).'],
  ['That was an ___ question.',['easy','easily'],0,'Das Wort beschreibt die Frage (question).'],
  ['Ben can do the trick ___ .',['easy','easily'],1,'Wie macht Ben den Trick? → easily'],
  ['Our cat found the way home ___ .',['easy','easily'],1,'Wie findet die Katze den Weg? → easily'],
  ['The children are ___ today.',['happy','happily'],0,'Nach „are" beschreibt das Wort die Kinder.'],
  ['The dog wags its tail ___ .',['happy','happily'],1,'Wie wedelt der Hund? → happily'],
  ['Lena smiled ___ at the audience.',['happy','happily'],1,'Wie lächelte Lena? → happily'],
  ['Grandma is a ___ woman.',['happy','happily'],0,'Das Wort beschreibt die Frau (woman).'],
  ['She is a ___ singer.',['good','well'],0,'Das Wort beschreibt die Sängerin (singer).'],
  ['She sings very ___ .',['good','well'],1,'Wie singt sie? → well (nicht „goodly")'],
  ['Leo is a ___ actor.',['good','well'],0,'Das Wort beschreibt den Schauspieler (actor).'],
  ['Leo plays his part ___ .',['good','well'],1,'Wie spielt Leo seine Rolle? → well'],
  ['Our team played ___ yesterday.',['good','well'],1,'Wie spielte das Team? → well'],
  ['This is a really ___ film.',['good','well'],0,'Das Wort beschreibt den Film (film).'],
  ['Please speak ___ . The baby is asleep.',['quiet','quietly'],1,'Wie sollst du sprechen? → quietly'],
  ['The library is a ___ place.',['quiet','quietly'],0,'Das Wort beschreibt den Ort (place).'],
  ['The band played very ___ .',['loud','loudly'],1,'Wie spielte die Band? → loudly'],
  ['The music is too ___ .',['loud','loudly'],0,'Nach „is" beschreibt das Wort die Musik.'],
  ['Sam walked ___ onto the stage.',['nervous','nervously'],1,'Wie ging Sam? → nervously'],
  ['Before the show Sam was very ___ .',['nervous','nervously'],0,'Nach „was" beschreibt das Wort Sam.'],
  ['Carry the glasses ___ !',['careful','carefully'],1,'Wie sollst du tragen? → carefully'],
  ['Be ___ with the hot pot!',['careful','carefully'],0,'Nach „be" beschreibt das Wort dich.'],
  ['The old man walks ___ .',['slow','slowly'],1,'Wie geht der Mann? → slowly'],
  ['A snail is a very ___ animal.',['slow','slowly'],0,'Das Wort beschreibt das Tier (animal).'],
  ['Ella\'s dress is ___ .',['beautiful','beautifully'],0,'Nach „is" beschreibt das Wort das Kleid.'],
  ['Ella dances ___ .',['beautiful','beautifully'],1,'Wie tanzt Ella? → beautifully'],
  ['Dad shouted ___ at the dog.',['angry','angrily'],1,'Wie rief Papa? → angrily'],
  ['Mum was ___ because I was late.',['angry','angrily'],0,'Nach „was" beschreibt das Wort Mama.'],
  ['The boy grinned ___ at his sister.',['cheeky','cheekily'],1,'Wie grinste er? → cheekily'],
  ['Max is a ___ boy. He always makes jokes.',['cheeky','cheekily'],0,'Das Wort beschreibt den Jungen (boy).'],
  ['The kids waited ___ for the concert.',['excited','excitedly'],1,'Wie warteten die Kinder? → excitedly'],
  ['The kids were ___ about the concert.',['excited','excitedly'],0,'Nach „were" beschreibt das Wort die Kinder.'],
  ['Kate answered the question ___ .',['calm','calmly'],1,'Wie antwortete Kate? → calmly'],
  ['The sea is ___ today.',['calm','calmly'],0,'Nach „is" beschreibt das Wort das Meer.'],
  ['Tim runs very ___ .',['fast','fastly'],0,'„fast" bleibt als Adverb fast. „fastly" gibt es nicht!','irr'],
  ['Our class worked ___ for the play.',['hard','hardly'],0,'„hard" bleibt als Adverb hard.','irr'],
  ['Jack ate his pizza ___ .',['hungry','hungrily'],1,'Wie aß Jack? → hungrily'],
  ['The actors bowed ___ at the end.',['proud','proudly'],1,'Wie verbeugten sie sich? → proudly'],
  ['It was a ___ night.',['wonderful','wonderfully'],0,'Das Wort beschreibt die Nacht (night).']
];
// Wörter, die auf -ly enden, aber keine Adverbien sind
const NOT_ADV = ['family','July','Italy','friendly','lovely','silly','ugly','jelly','fly','reply','belly'];
const IS_ADV = ['slowly','happily','easily','carefully','quietly','loudly','clearly','nervously','angrily','beautifully','calmly','cheekily','excitedly','well'];

/* ---------- Häufigkeitsadverbien ---------- */
const FREQ = [['always',7,'immer'],['usually',6,'meistens, normalerweise'],['often',4,'oft'],['sometimes',2,'manchmal']];
// [Grundform, 3. Person, Emoji, Deutsch]
const ACT = [
  ['stream films','streams films','📲','Filme streamen'],
  ['chat with friends','chats with friends','💬','mit Freunden chatten'],
  ['watch films','watches films','📺','Filme schauen'],
  ['listen to music','listens to music','🎧','Musik hören'],
  ['listen to the radio','listens to the radio','📻','Radio hören'],
  ['go to the cinema','goes to the cinema','🎬','ins Kino gehen'],
  ['go to the theatre','goes to the theatre','🎭','ins Theater gehen'],
  ['meet friends','meets friends','👫','Freunde treffen']
];
const SUBJ3 = ['Katie','Tom','My brother','My sister','Grandpa','She','He','Our teacher'];
const SUBJ = ['I','We','They','You','My parents','Tom and Katie'];
const TIMES = ['after school','at the weekend','in the evening','on Saturdays','on Sundays',''];

/* ---------- Steigerung ---------- */
// [Grundform, Komparativ, Superlativ (ohne the), Regel, Deutsch]
// Regel: er | e (nur r/st) | dbl (Verdopplung) | y | more | irr
const COMP = [
  ['cool','cooler','coolest','er','cool'],['calm','calmer','calmest','er','ruhig'],['hard','harder','hardest','er','schwer, hart'],
  ['young','younger','youngest','er','jung'],['small','smaller','smallest','er','klein'],['old','older','oldest','er','alt'],
  ['tall','taller','tallest','er','groß (Person)'],['long','longer','longest','er','lang'],['fast','faster','fastest','er','schnell'],
  ['cheap','cheaper','cheapest','er','billig'],['cold','colder','coldest','er','kalt'],['warm','warmer','warmest','er','warm'],
  ['clean','cleaner','cleanest','er','sauber'],['loud','louder','loudest','er','laut'],['short','shorter','shortest','er','kurz'],['slow','slower','slowest','er','langsam'],
  ['nice','nicer','nicest','e','schön, nett'],['cute','cuter','cutest','e','süß'],['large','larger','largest','e','groß'],
  ['hot','hotter','hottest','dbl','heiß'],['big','bigger','biggest','dbl','groß'],['sad','sadder','saddest','dbl','traurig'],['wet','wetter','wettest','dbl','nass'],
  ['funny','funnier','funniest','y','lustig'],['dirty','dirtier','dirtiest','y','schmutzig'],['happy','happier','happiest','y','glücklich'],
  ['easy','easier','easiest','y','leicht'],['heavy','heavier','heaviest','y','schwer (Gewicht)'],['pretty','prettier','prettiest','y','hübsch'],
  ['crazy','crazier','craziest','y','verrückt'],['lazy','lazier','laziest','y','faul'],['sunny','sunnier','sunniest','y','sonnig'],
  ['tidy','tidier','tidiest','y','ordentlich'],['noisy','noisier','noisiest','y','laut'],['cheeky','cheekier','cheekiest','y','frech'],
  ['expensive','more expensive','most expensive','more','teuer'],['beautiful','more beautiful','most beautiful','more','schön'],
  ['comfortable','more comfortable','most comfortable','more','bequem'],['interesting','more interesting','most interesting','more','interessant'],
  ['exciting','more exciting','most exciting','more','spannend'],['famous','more famous','most famous','more','berühmt'],
  ['dangerous','more dangerous','most dangerous','more','gefährlich'],['popular','more popular','most popular','more','beliebt'],
  ['difficult','more difficult','most difficult','more','schwierig'],['nervous','more nervous','most nervous','more','nervös'],
  ['careful','more careful','most careful','more','vorsichtig'],['boring','more boring','most boring','more','langweilig'],
  ['colourful','more colourful','most colourful','more','bunt'],
  ['good','better','best','irr','gut'],['bad','worse','worst','irr','schlecht']
];
// Vergleichs-Kontexte: Personen, Tiere, Länder, Preise …  v: Zahlenwert, hi: Adjektiv für großen Wert, lo: für kleinen Wert
const CTX = [
  {name:'age',hi:'old',lo:'young',unit:v=>v+' years old',items:[['Tom','👦',11],['Lisa','👧',12],['Grandpa','👴',70],['Baby Sam','👶',1],['Mum','👩',38]]},
  {name:'size',hi:'big',lo:'small',unit:null,items:[['A mouse','🐭',1],['A cat','🐱',2],['A dog','🐕',3],['A horse','🐴',5],['An elephant','🐘',8]]},
  {name:'temp',hi:'hot',lo:'cold',unit:v=>v+' °C',items:[['Spain','🇪🇸',30],['England','🇬🇧',18],['Iceland','🇮🇸',10],['Egypt','🇪🇬',38],['Germany','🇩🇪',22]]},
  {name:'price',hi:'expensive',lo:'cheap',unit:v=>'£'+v,items:[['Chocolate','🍫',3],['Sugar','🧂',1],['Pizza','🍕',8],['Tea','🍵',2],['A cinema ticket','🎟️',9]]},
  {name:'speed',hi:'fast',lo:'slow',unit:v=>v+' km/h',items:[['A snail','🐌',1],['A horse','🐎',60],['A bike','🚲',20],['A car','🚗',100],['A plane','✈️',800]]}
];
// Bildvergleich: Dinge mit Eigenschaften
const PICS = [
  {thing:'hats',items:[['top hat','🎩',{price:25,comf:1}],['cap','🧢',{price:8,comf:3}],['sun hat','👒',{price:15,comf:2}]]},
  {thing:'jumpers',items:[['green jumper','JUMPER:#2e8b57',{price:30,comf:3}],['red jumper','JUMPER:#c9372f',{price:18,comf:1}],['blue jumper','JUMPER:#2a63c9',{price:22,comf:2}]]},
  {thing:'chairs',items:[['brown chair','CHAIR:#8b5a2b',{price:40,comf:2}],['white chair','CHAIR:#d9d3c4',{price:90,comf:3}],['black chair','CHAIR:#333333',{price:25,comf:1}]]},
  {thing:'scarves',items:[['red scarf','SCARF:#c9372f',{price:12,len:150}],['green scarf','SCARF:#2e8b57',{price:9,len:90}],['blue scarf','SCARF:#2a63c9',{price:16,len:200}]]},
  {thing:'tea',items:[['green tea','🍵',{temp:80,price:3}],['black tea','☕',{temp:60,price:2}],['mint tea','🫖',{temp:90,price:4}]]}
];
const PROP = {price:['expensive','cheap','£'],comf:['comfortable',null,'★'],len:['long','short','cm'],temp:['hot','cold','°C']};

/* ---------- Wortschatz ---------- */
// [englisch, deutsch, Emoji (oder ''), Feld, Beispielsatz mit ___]
const VOC = [
  ['show','die Show, die Sendung','🎪','media','Our school puts on a ___ every winter.'],
  ['online','online','🌐','media','I buy the tickets ___ .'],
  ['stream','streamen','📲','media','We often ___ films at the weekend.'],
  ['sound','der Ton, das Geräusch','🔊','media','The ___ at the concert was great.'],
  ['chatted','chattete, hat gechattet','💬','media','Yesterday I ___ with my friends for an hour.'],
  ['screen','der Bildschirm','🖥️','media','Don\'t sit too close to the ___ .'],
  ['singer','der Sänger, die Sängerin','🎤','media','The ___ has got a beautiful voice.'],
  ['concert','das Konzert','🎶','media','We went to a ___ in the park.'],
  ['band','die Band','🎸','media','My brother plays the guitar in a ___ .'],
  ['blog','der Blog','📝','media','Jess writes a ___ about music.'],
  ['tickets','die Eintrittskarten, Tickets','🎟️','media','We bought two ___ for the show.'],
  ['play','das Theaterstück','📜','theatre','Our class is going to put on a ___ .'],
  ['scene','die Szene','🎬','theatre','In the first ___ Leo is at school.'],
  ['narrator','der Erzähler, die Erzählerin','🗣️','theatre','The ___ tells the audience what is happening.'],
  ['actor','der Schauspieler','🎭','theatre','The ___ was very nervous before the show.'],
  ['theatre','das Theater','🏛️','theatre','The ___ was full on Friday night.'],
  ['presentation','die Präsentation, das Referat','📊','theatre','Tomorrow I have to give a ___ about my hobby.'],
  ['nervous','nervös','😰','theatre','I am always ___ before a test.'],
  ['costume','das Kostüm','🦸','theatre','Her pirate ___ is red and black.'],
  ['part','die Rolle','📃','theatre','Leo has got the longest ___ in the play.'],
  ['fire','das Feuer','🔥','theatre','Don\'t play with ___ !'],
  ['leaflet','der Flyer, das Faltblatt','📄','theatre','We put a ___ about the show in every letterbox.'],
  ['dream','der Traum','💭','theatre','My ___ is to be a famous actor.'],
  ['glass','das Glas','🥛','daily','Can I have a ___ of milk, please?'],
  ['plate','der Teller','🍽️','daily','Put the cake on a ___ .'],
  ['pot','der Topf','🍲','daily','Dad cooks soup in a big ___ .'],
  ['kitchen','die Küche','🍳','daily','We eat breakfast in the ___ .'],
  ['waiter','der Kellner','🤵','daily','The ___ brought us two cups of tea.'],
  ['bus stop','die Bushaltestelle','🚏','daily','I wait for the bus at the ___ .'],
  ['pounds','Pfund (Geld)','💷','daily','The ticket costs five ___ .'],
  ['stops','hält (an)','🛑','daily','The number 12 bus ___ in front of our school.'],
  ['past','nach (bei Uhrzeiten)','🕒','daily','It\'s ten ___ three.'],
  ['enough','genug','✅','daily','Have we got ___ money for the tickets?'],
  ['maybe','vielleicht','🤷','daily','___ we can go to the cinema tomorrow.'],
  ['mouth','der Mund','👄','body','Open your ___ and say „Aaah".'],
  ['nose','die Nase','👃','body','I can\'t breathe through my ___ . I\'ve got a cold.'],
  ['eye','das Auge','👁️','body','Close one ___ and look through the hole.'],
  ['head','der Kopf','🤕','body','Put your hat on your ___ .'],
  ['stomach','der Bauch, der Magen','🤢','body','I ate too much. My ___ hurts.'],
  ['breathe','atmen','🌬️','body','When you are nervous, ___ slowly.'],
  ['mistake','der Fehler','❌','body','Everybody makes a ___ sometimes.'],
  ['direct','Regie führen','📣','body','Ms Clark is going to ___ the play.']
];
const FIELDS = {media:'Medien & Freizeit',theatre:'Theater & Spiel',daily:'Alltag',body:'Körper & Gefühle'};
// Rechtschreib-Schwerpunkt: [Wort, Deutsch, Tipp]
const SPELL = [
  ['beautiful','schön','b-e-a-u: „beau" wie im Französischen'],
  ['comfortable','bequem','com-fort-able: drei Teile'],
  ['nervously','nervös (Adverb)','nervous + ly'],
  ['carefully','vorsichtig (Adverb)','careful + ly → zwei l'],
  ['expensive','teuer','ex-pen-sive: mit s, nicht mit c'],
  ['theatre','das Theater','britisch: -re am Ende'],
  ['costume','das Kostüm','mit c am Anfang'],
  ['presentation','die Präsentation','mit s und -tion'],
  ['stomach','der Bauch, der Magen','ch spricht man wie k'],
  ['breathe','atmen','breath + e'],
  ['actor','der Schauspieler','-or am Ende'],
  ['enough','genug','-ough spricht man wie „af"'],
  ['kitchen','die Küche','t vor ch'],
  ['excited','aufgeregt','x und c'],
  ['cheeky','frech','zwei e, dann k'],
  ['happily','fröhlich (Adverb)','happy: y → i + ly'],
  ['easily','leicht (Adverb)','easy: y → i + ly'],
  ['funnier','lustiger','funny: y → i + er'],
  ['dirtier','schmutziger','dirty: y → i + er'],
  ['quietly','leise (Adverb)','quiet + ly'],
  ['clearly','deutlich (Adverb)','clear + ly'],
  ['narrator','der Erzähler','zwei r in der Mitte'],
  ['tickets','die Eintrittskarten','ck in der Mitte'],
  ['mistake','der Fehler','mis + take']
];

/* ---------- Hören: Diktat-Sätze ---------- */
const DICT = [
  'The actor was very nervous.','She sings beautifully.','My brother often streams films.',
  'This chair is more comfortable.','Please carry the plates carefully.','That was the best concert ever.',
  'Katie usually chats with her friends.','The narrator speaks loudly and clearly.','My costume is funnier than yours.',
  'We sometimes go to the theatre.','Breathe slowly and stay calm.','The tickets are more expensive this year.',
  'He answered the question easily.','The kitchen is dirtier than the bathroom.','Everybody makes mistakes.',
  'The bus stops in front of the theatre.','Is this the most beautiful scene?','The band played happily.'
];

/* ---------- Hören: kurze Texte mit wahr/falsch ---------- */
const TF = [
  {title:'Ben\'s week',sp:0,text:['Hi, I\'m Ben.','I usually listen to the radio in the morning.','I sometimes watch films with my dad at the weekend.','And I always chat with my friends after school.'],
   st:[['Ben usually listens to the radio in the morning.',true],['Ben always watches films with his dad.',false],['Ben chats with his friends after school.',true]]},
  {title:'The school play',sp:1,text:['My sister Anna is in the school play.','She is the narrator.','She speaks loudly and clearly.','Her costume is red and gold.','The play is on Friday at six o\'clock.'],
   st:[['Anna is the narrator.',true],['Anna speaks quietly.',false],['The play is on Saturday.',false]]},
  {title:'At the café',sp:0,text:['Yesterday we went to a café.','My mum had a cup of tea. It cost two pounds.','My brother had a big piece of chocolate cake.','It was more expensive than the tea.','It cost three pounds fifty.'],
   st:[['The tea cost two pounds.',true],['The cake was cheaper than the tea.',false],['The cake cost three pounds fifty.',true]]},
  {title:'Tom\'s presentation',sp:1,text:['Tom was very nervous before his presentation.','His hands were cold and his stomach hurt.','His teacher said: Breathe slowly.','Then Tom spoke calmly.','It was his best presentation.'],
   st:[['Tom was nervous.',true],['The teacher said: Speak quickly.',false],['The presentation went badly.',false]]},
  {title:'Our kitchen',sp:0,text:['Our kitchen is small, but it is the warmest room in the house.','Dad cooks soup in a big pot.','I put the plates and the glasses on the table.','My little brother always helps happily.'],
   st:[['The kitchen is the coldest room in the house.',false],['Dad cooks soup in a big pot.',true],['The little brother helps happily.',true]]},
  {title:'The concert',sp:1,text:['Last night I went to a concert with my cousin.','The band was great, but the sound was very loud.','The singer wore a crazy hat.','The tickets cost twelve pounds each.'],
   st:[['The sound was very quiet.',false],['The singer wore a crazy hat.',true],['One ticket cost twelve pounds.',true]]}
];

/* ---------- Hörspiele (3 Szenen, 2 Sprecher) ---------- */
// sp 0 / 1 = zwei Sprecher mit unterschiedlicher Stimme
const RADIO = [
  {id:'dog',title:'Where is Biscuit?',wrongTitles:['A day at the beach','Sam\'s new bike'],names:['Lily','Sam'],
   scenes:[
    {pic:'🏠',place:'at home',lines:[[1,'Lily, have you seen Biscuit? His bowl is still full.'],[0,'No, I haven\'t. Is he in the garden?'],[1,'No, he isn\'t. And the garden gate is open!'],[0,'Oh no! He always runs to the park when the gate is open.'],[1,'Let\'s go there quickly. I\'ll take his lead.']]},
    {pic:'🌳',place:'in the park',lines:[[0,'Biscuit! Biscuit! Where are you?'],[1,'Look, there\'s a man with a dog over there. Is that Biscuit?'],[0,'No. That dog is bigger than Biscuit. And it\'s black. Biscuit is brown.'],[1,'Let\'s ask at the café. Maybe someone has seen him.']]},
    {pic:'☕',place:'at the café',lines:[[1,'Look at this note on the door. Found: small brown dog. Please ask in the kitchen.'],[0,'That\'s Biscuit! He loves kitchens. He\'s the hungriest dog in London.'],[1,'There he is! He\'s eating a sausage.'],[0,'Biscuit, you cheeky dog! Come here!'],[1,'Let\'s go home. And this time we close the gate carefully.']]}],
   extra:['🏫','🚌','🏖️'],
   qs:[['What is open?',['the garden gate','the kitchen door','the window']],
       ['What colour is Biscuit?',['brown','black','white']],
       ['Where do they find Biscuit?',['in the café kitchen','in the park','at the bus stop']],
       ['What is Biscuit eating?',['a sausage','a piece of cake','a sandwich']],
       ['Why isn\'t Biscuit the dog in the park?',['The dog in the park is bigger and black.','The dog in the park is smaller.','The dog in the park is asleep.']]],
   tf:[['The dog in the park is bigger than Biscuit.',true],['Biscuit is black.',false],['Lily and Sam take the bus to the park.',false],['There is a note on the café door.',true]]},
  {id:'costume',title:'Two pirates and one costume',wrongTitles:['The lost dog','A trip to London'],names:['Mia','Ella'],
   scenes:[
    {pic:'🛏️',place:'in Mia\'s room',lines:[[0,'Ella, where is my pirate costume? I need it for the school play tonight.'],[1,'Your costume? I\'m wearing it. It\'s for Emma\'s party.'],[0,'What? That\'s my costume! I\'m the captain in the play.'],[1,'But you never wear it. And it looks better on me.'],[0,'That\'s not true! Give it back, please.']]},
    {pic:'🍳',place:'in the kitchen',lines:[[1,'Mum says we have to talk calmly.'],[0,'OK. I need the costume at six o\'clock. When is the party?'],[1,'The party starts at three and ends at five.'],[0,'So you can wear it to the party. But please be careful. Don\'t eat cake in it!'],[1,'I promise. I\'ll be the most careful pirate in the world.']]},
    {pic:'🎭',place:'at the theatre',lines:[[0,'Ella, you\'re here! And you\'ve got my costume!'],[1,'Yes, and it\'s clean. No cake on it, I promise.'],[0,'Thank you! Now I\'m not so nervous any more.'],[1,'Good luck, captain! Speak loudly and clearly.'],[0,'I will. Sit in the first row, OK?']]}],
   extra:['🌳','🚏','🏊'],
   qs:[['What costume is it?',['a pirate costume','a princess costume','a cat costume']],
       ['When does the party end?',['at five o\'clock','at six o\'clock','at three o\'clock']],
       ['Why does Mia need the costume?',['for the school play','for a party','for a film']],
       ['What mustn\'t Ella do in the costume?',['eat cake','sing','dance']],
       ['Where does Mia want Ella to sit?',['in the first row','in the last row','next to Mum']]],
   tf:[['Ella wears the costume to Emma\'s party.',true],['Mia needs the costume at three o\'clock.',false],['Mia is the captain in the play.',true],['The costume is dirty at the end.',false]]},
  {id:'bus',title:'Just in time for the concert',wrongTitles:['A day at school','The broken screen'],names:['Zoe','Noah'],
   scenes:[
    {pic:'🚏',place:'at the bus stop',lines:[[0,'The number 12 bus is late again. The concert starts at half past seven.'],[1,'Look, there\'s a message on the screen.'],[0,'What does it say?'],[1,'Bus 12 does not stop here tonight. Please walk to the next stop at the station.'],[0,'Oh no! How far is it?'],[1,'Only five minutes. Let\'s walk quickly.']]},
    {pic:'🚉',place:'at the station',lines:[[0,'Here\'s the bus. Have we got enough money for the tickets?'],[1,'A ticket costs two pounds fifty. I\'ve got five pounds.'],[0,'Great, that\'s enough for both of us. I\'ll buy the drinks at the concert.'],[1,'OK. Look, the bus is fuller than usual. Everybody is going to the concert!']]},
    {pic:'🎸',place:'at the concert',lines:[[0,'We\'re just in time! The band is coming on stage.'],[1,'The singer is wearing a crazy hat.'],[0,'This is the best concert of the year!'],[1,'Yes, the sound is great. But it\'s very loud.'],[0,'Here, have some water. It cost one pound twenty.']]}],
   extra:['🏫','🍳','🌳'],
   qs:[['Where is the message?',['on the screen at the bus stop','on a leaflet','on a ticket']],
       ['How much is one bus ticket?',['£2.50','£5.00','£1.20']],
       ['When does the concert start?',['at half past seven','at seven o\'clock','at half past six']],
       ['What is the singer wearing?',['a crazy hat','a pirate costume','big sunglasses']],
       ['How much was the water?',['£1.20','£2.20','£1.50']]],
   tf:[['Bus 12 stops at their bus stop tonight.',false],['Noah has got five pounds.',true],['The concert is very quiet.',false],['Zoe buys the drinks.',true]]}
];

/* ---------- Lesen: Theaterstück ---------- */
const PLAY = {
  title:'The King of the Snowy Mountains',
  roles:['Narrator','Leo','Amira','Ms Clark'],
  scenes:[
   {title:'Scene 1 – In the classroom',pic:'🏫',lines:[
    ['Narrator','It is Monday morning. The class is in the classroom. Ms Clark has got a list in her hand.'],
    ['Ms Clark','Our class is going to put on a play for the winter show. Leo, you can be the king.'],
    ['Leo','Me? The king? But the king has got the longest part in the play!'],
    ['Amira','You can do it, Leo. You read really well.'],
    ['Leo','Reading is easy. But speaking in front of a hundred people is much harder.']]},
   {title:'Scene 2 – In Leo\'s kitchen',pic:'🍳',lines:[
    ['Narrator','It is Thursday evening. Leo and Amira are in Leo\'s kitchen. Leo is practising his part, and Amira is helping him.'],
    ['Leo','„I am the king of … of …" Oh no! I always forget this line!'],
    ['Amira','Don\'t worry. Breathe slowly. Look at me, not at the paper.'],
    ['Leo','„I am the king of the snowy mountains!"'],
    ['Amira','Perfect! You said it loudly and clearly.'],
    ['Leo','But what if I make a mistake on Friday?'],
    ['Amira','Then you just go on. Nobody will notice.']]},
   {title:'Scene 3 – On the stage',pic:'🎭',lines:[
    ['Narrator','It is Friday night. The theatre is full. Leo is wearing a gold costume and a crown.'],
    ['Leo','(quietly) My mouth is dry, and my stomach feels funny.'],
    ['Amira','(whispers) Breathe, Leo. You are the best king in the world.'],
    ['Narrator','Leo walks onto the stage. He takes a deep breath.'],
    ['Leo','„I am the king of the snowy mountains!"'],
    ['Narrator','The audience claps loudly. Leo smiles happily.']]}],
  extraPics:['🚌','🌳','🏊'],
  wrong:[ // Satz mit falschem Wort, falsches Wort, richtige Lösung, Ablenker
    ['Ms Clark has got a book in her hand.','book','list',['ticket','pot']],
    ['Leo is going to be the narrator in the play.','narrator','king',['singer','waiter']],
    ['Leo thinks speaking in front of people is easier than reading.','easier','harder',['funnier','cheaper']],
    ['Leo practises his part in the garden.','garden','kitchen',['theatre','classroom']],
    ['Amira says: Breathe quickly.','quickly','slowly',['loudly','angrily']],
    ['Leo is wearing a blue costume.','blue','gold',['red','pirate']],
    ['The audience claps quietly.','quietly','loudly',['sadly','slowly']],
    ['Leo practises on Monday evening.','Monday','Thursday',['Friday','Sunday']]],
  qs:[['When does Leo practise with Amira?',['on Thursday evening','on Monday morning','on Friday night']],
      ['Why is Leo nervous about his part?',['It is the longest part in the play.','He hasn\'t got a costume.','He can\'t read well.']],
      ['What does Amira tell Leo to do?',['Look at her, not at the paper.','Read the paper again.','Speak more quietly.']],
      ['How does Leo feel before he speaks on stage?',['His mouth is dry.','He is hungry.','He is very tired.']],
      ['What happens at the end?',['The audience claps loudly.','Leo forgets his line.','Amira plays the king.']],
      ['How many people are going to watch the play?',['about a hundred','about ten','about a thousand']]],
  next:{who:['Leo','Amira','Ms Clark','Leo\'s mum','The audience'],
        what:['hugs Amira happily.','wants to be in the next play too.','says: „You were the best king!"','eats a big piece of cake.','claps again loudly.','goes home proudly.'],
        model:'Leo hugs Amira happily. Ms Clark says: „You were the best king!" Leo wants to be in the next play too.'}
};

/* ---------- Lesen: Alltagstexte ---------- */
// Lücken: {i} → Lösung in gaps[i]
const TEXTS = [
  {id:'blog',title:'What a great night!',kind:'Blog',pic:'🎸',
   text:'Last Saturday I went to my first real concert with my cousin Sophie. The band was called „The Snowflakes". We waited {0} in front of the theatre for an hour. When the band came on stage, everybody screamed {1}. The singer had a {2} voice, and she sang {3}, too. After two hours I was tired, but I danced {4} until the end. The tickets were expensive – thirty pounds each! – but it was {5} night of my life. Sophie says the next concert will be even {6}.',
   gaps:['excitedly','loudly','beautiful','beautifully','happily','the best','better'],
   box:['excitedly','excited','loudly','loud','beautiful','beautifully','happily','happy','the best','best','better','good'],
   qs:[['Who did Jess go to the concert with?',['her cousin Sophie','her mum','her friend Sam']],
       ['How long did they wait in front of the theatre?',['for an hour','for ten minutes','for two hours']],
       ['How much was one ticket?',['thirty pounds','thirteen pounds','three pounds']],
       ['How did Jess feel after two hours?',['tired','angry','hungry']]],
   tf:[['Jess went to the concert on Saturday.',true],['The tickets were cheap.',false],['Jess danced until the end.',true]]},
  {id:'trip',title:'A weekend in Brighton',kind:'Bericht',pic:'🏖️',
   text:'Last weekend my family went to Brighton. We went by train because it is {0} than the car. On Saturday it was sunny and {1} than in London. My little brother ran {2} along the beach. Then we went to a café. I had a hot chocolate. It was {3} hot chocolate in the world! In the afternoon we walked {4} along the pier. Dad bought me a scarf. It was {5} than the scarf in our shop at home. On Sunday it rained, so we visited the aquarium. {6} fish there was longer than my dad! In the evening we went home tired but happy.',
   gaps:['faster','warmer','happily','the best','slowly','cheaper','The biggest'],
   box:['faster','fastest','warmer','more warm','happily','happy','the best','best','slowly','slow','cheaper','more cheap','The biggest','The bigest'],
   qs:[['How did the family travel to Brighton?',['by train','by car','by bus']],
       ['What did Dad buy?',['a scarf','a hat','a jumper']],
       ['What did they do on Sunday?',['They visited the aquarium.','They went to the beach.','They went to the cinema.']],
       ['What was longer than Dad?',['the biggest fish','the scarf','the pier']]],
   tf:[['It rained on Saturday.',false],['The scarf was cheaper than at home.',true],['The family went home on Sunday evening.',true]]},
  {id:'leaflet',title:'Winter Show at Park Street School',kind:'Flyer',pic:'📄',
   text:'Come to our {0} winter show! Watch our play „The King of the Snowy Mountains" and listen to our school band. The band plays {1} – but don\'t worry, it\'s not too loud. When: Friday at 6 pm. Where: the school hall. Tickets: adults £4, children £2. Drinks and cakes: 50p each. Our cakes are {2} than the cakes in the shop – and much {3}! All the money goes to the animal shelter. Please come {4} – there are only a hundred seats!',
   gaps:['great','happily','cheaper','nicer','early'],
   box:['great','greatly','happily','happy','cheaper','cheapest','nicer','more nice','early','earlyly'],
   qs:[['How much is a ticket for a child?',['£2','£4','50p']],
       ['What can you buy for 50p?',['a drink or a piece of cake','a ticket','a costume']],
       ['Where does the money go?',['to the animal shelter','to the band','to the teachers']],
       ['Why should you come early?',['There are only a hundred seats.','The show starts at 5 pm.','The cakes are free.']]],
   tf:[['The show is on Friday.',true],['A ticket for an adult costs £2.',false],['The show is in the school hall.',true]]}
];

/* ---------- Mediation (Deutsch → Englisch) ---------- */
const MED = [
  {id:'kostuem',title:'Welches Kostüm?',to:'deinem Cousin Jack aus London',
   de:'Deine Freundin Lena geht am Samstag auf eine Kostümparty. Sie weiß nicht, ob sie als Hexe oder als Katze gehen soll. Das Hexenkostüm ist schöner. Das Katzenkostüm ist bequemer. Lena möchte wissen, was Jack denkt.',
   parts:[['Wer braucht Hilfe?',['My friend Lena needs your help.','My friend Lena helps you.','My cousin needs a costume.']],
          ['Was ist das Problem?',['She doesn\'t know which costume to wear to a party.','She has lost her costume.','She doesn\'t like parties.']],
          ['Was ist noch wichtig?',['The witch costume is more beautiful, but the cat costume is more comfortable.','The witch costume is beautifuller, but the cat costume is comfortabler.','The cat costume is the most expensive costume.']],
          ['Was möchte sie?',['She wants to know what you think.','She wants to buy a new costume.','She wants to go to London.']]],
   model:'Hi Jack, my friend Lena needs your help. She is going to a costume party on Saturday, and she doesn\'t know which costume to wear. The witch costume is more beautiful, but the cat costume is more comfortable. She wants to know what you think. Which costume is better?'},
  {id:'referat',title:'Tipps gegen Lampenfieber',to:'der Austauschschülerin Kate aus Manchester',
   de:'Dein Freund Paul hält morgen eine Präsentation über seinen Lieblingsfilm. Er ist sehr nervös. Sein Bauch tut weh und er vergisst immer den Anfang. Paul möchte von Kate ein paar Tipps.',
   parts:[['Wer braucht Hilfe?',['My friend Paul needs some tips.','My friend Paul gives tips.','Paul is my teacher.']],
          ['Was ist das Problem?',['He has got a presentation tomorrow and he is very nervous.','He has got a presentation tomorrow and he is very happy.','He hasn\'t got a favourite film.']],
          ['Was ist noch wichtig?',['His stomach hurts and he always forgets the beginning.','His head hurts and he always forgets his tickets.','His stomach hurts because he eats too much.']],
          ['Was möchte er?',['He wants some tips from you.','He wants to watch a film with you.','He wants you to give the presentation.']]],
   model:'Hi Kate, my friend Paul needs some tips. He has got a presentation about his favourite film tomorrow, and he is very nervous. His stomach hurts and he always forgets the beginning. He wants some tips from you. What can he do?'},
  {id:'hund',title:'Der Hund ist weg',to:'eurem englischen Nachbarn Mr Smith',
   de:'Deine kleine Schwester Mia hat ihren Hund Bobby im Park verloren. Bobby ist klein und braun. Er ist sehr frech und rennt gern weg. Mia möchte, dass Mr Smith beim Suchen hilft.',
   parts:[['Wer braucht Hilfe?',['My little sister Mia needs your help.','My little sister Mia can help you.','Mr Smith needs a dog.']],
          ['Was ist das Problem?',['She has lost her dog Bobby in the park.','She has found a dog in the park.','Her dog is in the kitchen.']],
          ['Was ist noch wichtig?',['He is small and brown, and he is very cheeky.','He is big and black, and he is very quiet.','He is smaller than a mouse.']],
          ['Was möchte sie?',['She wants you to help her look for him.','She wants a new dog.','She wants to go to the cinema.']]],
   model:'Excuse me, Mr Smith. My little sister Mia needs your help. She has lost her dog Bobby in the park. He is small and brown, and he is very cheeky. He often runs away. She wants you to help her look for him. Can you help us, please?'},
  {id:'bus',title:'Mit dem Bus zum Theater',to:'der Busfahrerin in London',
   de:'Ihr seid in London. Deine Mutter möchte mit dir ins Theater. Sie weiß nicht, ob der Bus Nummer 24 am Theater hält. Sie möchte auch wissen, wie viel ein Ticket kostet. Du fragst die Busfahrerin.',
   parts:[['Wer braucht Hilfe?',['Excuse me, my mum and I need some help.','Excuse me, my mum is a bus driver.','Hello, I want to drive the bus.']],
          ['Was ist die erste Frage?',['Does this bus stop at the theatre?','Does the theatre stop at this bus?','Is this bus a theatre?']],
          ['Was ist die zweite Frage?',['How much is a ticket?','How many tickets are there?','How much is the theatre?']],
          ['Was möchtet ihr?',['We want to go to the theatre.','We want to go to the cinema.','We want to buy a bus.']]],
   model:'Excuse me, my mum and I need some help. We want to go to the theatre. Does this bus stop at the theatre? And how much is a ticket, please? Thank you!'}
];
const MED_CHECK = ['Ich habe gesagt, <b>wer</b> Hilfe braucht.','Ich habe das <b>Problem</b> erklärt.','Ich habe gesagt, was die Person <b>möchte</b>.','Ich habe nicht Wort für Wort übersetzt, sondern das Wichtige gesagt.'];

/* ---------- Schreiben ---------- */
const WRITE = [
  {id:'film',title:'Write about your favourite film or series.',de:'Schreib über deinen Lieblingsfilm oder deine Lieblingsserie.',
   chunks:['My favourite film is','My favourite series is','It is about','The best character is','because','It is funnier than','It is the most exciting film I know.','I usually watch it with','I sometimes stream it at the weekend.','The actors play their parts really well.','I like it because the music is great.'],
   model:'My favourite film is „Paddington". It is about a cheeky bear from Peru. The best character is Paddington because he is very polite. It is funnier than most films. I usually watch it with my brother. The actors play their parts really well.'},
  {id:'tips',title:'Write three tips for a nervous actor.',de:'Schreib drei Tipps für einen nervösen Schauspieler.',
   chunks:['Tip 1:','Tip 2:','Tip 3:','Breathe slowly.','Speak loudly and clearly.','Practise your part carefully.','Look at the audience.','Don\'t worry about mistakes.','Always drink a glass of water before the show.','It is easier when a friend helps you.'],
   model:'Tip 1: Practise your part carefully at home. Tip 2: Breathe slowly before you go on stage. Tip 3: Speak loudly and clearly. And don\'t worry about mistakes – everybody makes them!'},
  {id:'next',title:'What happens next? (The King of the Snowy Mountains)',de:'Wie geht das Theaterstück weiter? Schreib das Ende.',
   chunks:['After the show,','Leo','Amira','Ms Clark','smiles happily.','says: „You were the best king!"','is very proud.','Next year Leo wants to','be in the next play.','It was the best night of his life.'],
   model:'After the show, Ms Clark says: „You were the best king!" Leo smiles happily. He is not nervous any more. Next year Leo wants to be in the next play too. It was the best night of his life.'},
  {id:'night',title:'Write about a great night (a concert, a show or a party).',de:'Schreib über einen tollen Abend (Konzert, Aufführung oder Party).',
   chunks:['Last Saturday I went to','It was the best','The music was','The singer sang','We danced happily.','The tickets were more expensive than','I was very excited.','I often go to concerts with'],
   model:'Last Saturday I went to a concert with my mum. The singer sang beautifully. We danced happily. The tickets were more expensive than cinema tickets, but it was the best night of the year!'}
];
const WRITE_CHECK = ['Ich habe mindestens <b>3 Sätze</b> geschrieben.','Steigerung richtig? (<b>-er/more</b> + than)','Adverb auf <b>-ly</b>, wenn ich sage, <b>wie</b> etwas passiert?','<b>the</b> vor dem Superlativ? (the best, the most …)','Häufigkeitsadverb <b>vor</b> dem Verb? (I often watch …)'];

return {ADV,AOA,NOT_ADV,IS_ADV,FREQ,ACT,SUBJ3,SUBJ,TIMES,COMP,CTX,PICS,PROP,VOC,FIELDS,SPELL,DICT,TF,RADIO,PLAY,TEXTS,MED,MED_CHECK,WRITE,WRITE_CHECK};
})();
