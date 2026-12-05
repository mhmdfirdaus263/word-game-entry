// dictionary.js — Letterstorm's own word bank, letter values and letter bag.
// The bank is a hand-picked list of common English words (3 to 8 letters),
// stored as plain text lines and turned into a Set for fast lookup while
// playing. No network, no library: the whole dictionary ships in this file.

const WORD_BANK = `
the and for are but not you all any can had her was one our out day get has him his how man new now old see two way who boy did its let put say she too use
cat dog sun run fun big red bed ten top box fox egg ice age air arm art ash ask ate bag ban bar bat bay bee beg bet bid bin bit bow bud bug bun bus buy
cab cap car cow cry cub cup cut dab dam den dew die dig dim dip doc dot dry dub due dug ear eat eel ego elf elk elm end era eve eye fan far fat fed fee
few fig fin fir fit fix flu fly fog fox fry fur gag gal gap gas gem gig gin got gum gun gut guy gym ham hat hay hen hey hid hip hit hog hop hot hub hue
hug hum hut ill ink inn jam jar jaw jet job jog joy jug jut keg ken key kid kin kit lab lad lag lap law lay leg let lid lie lip lit log lot low mad map
mar mat may men met mix mob mom mop mot mud mug nap net nil nod nor nut oak oar oat odd off oil old one opt orb ore our out owl own pad pal pam pan par
pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod poi pop pot pow pro pry pub pud pug pun pup put rag ram ran rap rat raw ray red ref rem
rib rid rig rim rip rob rod roe rot row rub rue rug rum run rut rye sac sad sag sal sap sat saw say sea see set sew sex shy sic sig sin sip sir sis sit
six ski sky sly sob sod sol son sop sot sow soy spa spy sty sub sue sum sun sup tab tad tag tam tan tap tar tat tax tea ten the thy tic tie til tin tip
tit toe tog ton too top tor tot tow toy try tub tug tun two use van vat vet via vie vow war was wax way web wed wet who why wig win wit wok won yak yam
yap yaw yea yep yes yet yew yin yip you zip zoo
able acid aged aide airy akin alarm album alert algae alien align alike alive alley allow alloy ally also alter area arena argue arise arm army around art
ash tray asia ask asleep asset atlas atom aunt auto autumn avail avert avoid awake award aware awful axis baby back badge bag bake bald ball band bank bar
bare bark barn base bash basic basin basis basket bath bat battle bay beach bead beam bean bear beat beauty become bed bee beef beer beg begin behave
behind bell below belt bench bend benefit berry beside best bet better beyond bid big bike bill bind bird birth bit bite black blade blame blank blast
blaze bleed blend bless blind block blood blow blue board boat body boil bold bolt bomb bond bone book boost boot border born borrow boss both bother
bottle bottom bounce bound bowl box brain branch brand brave bread break breath breeze brick bride brief bright bring broad broke brook broom brother
brown brush bubble bucket budget build bulk bull bunch burden burn burst bury bus bush busy butter button buy buyer cable cage cake call calm came camp
canal cancel candy cane cap cape car card care cargo carry cart case cash cast cat catch cattle cause cave cease cell cent center chain chair chalk
chance change chaos chapter charge charm chart chase cheap check cheese chef chest chicken chief child chill chip choice choose chop church circle cite
city civil claim class clean clear clerk click client cliff climb clinic clock close cloth cloud club clue coach coast coat code coffee coil coin cold
collect color column comb come comedy comfort comic command comment common company compare compete complete cook cool cope copy core corn corner cost
cotton couch could count county couple course court cover crack craft crash crazy cream create credit creek crew crime crop cross crowd crown crude
cruel crush cry culture cup cure curl current curve custom cut cute cycle dad daily dairy daisy damage dance danger dare dark data date dawn day dead
deal dean dear death debate debt decade decide deck declare deep deer defeat defect defend define degree delay deliver demand demo dense dental deny
depart depend deposit depth derby describe desert design desk detail detect develop device devil diagram dial diamond diary dice die diet differ dig
digital dim dine dinner direct dirt dirty disco discover discuss disease dish disk display distance ditch dive divide doctor dog doll domain donate
done door dose dot double doubt dough down dozen draft drag drain drama draw dream dress drift drill drink drive drop drown drum dry duck dude due
dull dust duty dwarf dwell each eager ear early earn earth ease east easy eat echo edge edit editor educate effort egg eight either elbow elder elect
element elephant else email emerge emit empire empty enable end enemy energy engine english enhance enjoy enough ensure enter entire entry equal equip
error escape essay estate estimate ethics even event every exact exam example exceed excel except exchange excite excuse exercise exhibit exist exit
expand expect expense expert explain export expose express extend extra eye face fact factor fail fair faith fall false fame family famous fan fancy
far farm fast fat fate father fault favor fear feast feather feature fed fee feel fellow fence fever few field fierce fifth fight figure file fill
film final finance find fine finger finish fire firm first fiscal fish fit fitness fix flag flame flash flat flavor flee fleet flesh flex flight
float flock flood floor flour flow fluent fluid fly focus fog foil fold folk follow food fool foot for force foreign forest forget fork form formal
former forth fortune forum forward found frame free freeze fresh friend frog from front frost fruit fuel full fun function fund funeral funny fur
furniture further future gain gala game gap garage garden gas gate gather gay gear gem gender gene general genius genre gentle giant gift girl give
glad glance glass glide global glory glove glow goal goat god gold golf good govern grab grace grade grain grand grant grape graph grasp grass grave
gray great green greet grid grief grill grim grin grip grit grocery ground group grow growth guard guess guest guide guilt guitar gun guy habit hair
half hall hand handle hang happen happy harbor hard harm harvest hat hate have hawk hazard he head heal health hear heart heat heavy heel height held
hell hello helmet help hen herb here hero hers hidden high hike hill hint hip hire his history hit hockey hold hole holiday holy home honest honey
honor hook hope horn horse host hotel hour house hover how huge human humor hunt hurry hurt husband hut ice icon idea ideal identify idle ignore ill
image imagine impact import impose improve inch income indeed index indoor industry infant infect inform initial injury inner input insect inside
inspire install instant instead insult intact intake intend intense interact interest internal into invent invest invite involve iron island issue
item itself jacket jail jam jar jazz jeans jet jewel job join joint joke journal journey joy judge juice jump jungle junior jury just keen keep key
kick kid kill kind king kiss kit kitchen knee knife knock know lab label labor lack ladder lady lake lamb lamp land lane language lap large laser
last late laugh launch laundry law lawn lawsuit layer lazy lead leader leaf league lean learn leather leave lecture left leg legal legend leisure
lemon lend length lens less lesson let level liberty library license lid life lift light like likely limb limit line link lion lip liquid list
listen little live load loan local locate lock log logic lonely long look loose lose loss lot loud lounge love low lower luck luggage lunch lung
luxury machine mad magic mail main major make male mall manage manner many map march margin marine mark market marriage mask mass master match mate
material math matter may mayor meal mean measure meat media medical medium meet member memory mental mention menu mercy mere merge merit mess metal
meter method middle might mild mile milk mill mind mine minor mint minus mirror miss mist mix mode model modern modest modify mom moment money monitor
month mood moon moral more morning most mother motion motor mount mouse mouth move movie much multiple murder muscle music must mutual myself nail
name narrow nation native nature near neat neck need negative neglect neither nerve nest net network neutral never new next nice night nine no noble
noise none noon nor normal north nose note nothing notice notion novel now nuclear number nurse nut oak object oblige observe obtain obvious occasion
occur ocean odd off offer officer often oil old olympic on once one onion online only onto open opera opinion opponent oppose option or orange orbit
order organ origin other ought our out outcome outer outlet outline output outside oven over overall owe own owner pace pack package page pain paint
pair palace pale panel panic pant paper parade parent park part partner party pass past pat patch path patient patrol pattern pause pave pay peace
peak peanut pear pen penalty pencil people pepper per perfect perform perhaps period permanent permit person pet phase phone photo phrase piano pick
picture pie piece pig pile pilot pin pink pint pipe pitch place plain plan plane planet plant plastic plate play player please pleasure plenty plot
plus pocket poem poet point poke polar police policy polish polite poll pond pool poor pop popular port pose position positive possess possible post
pot potato potential pound pour powder power practical praise pray precise predict prefer prepare present president press pressure pretend pretty
prevent price pride priest prime prince print prior prison private prize probably problem proceed process produce product profession professor profile
profit program progress project promise prompt proof proper property propose prospect protect proud prove provide public pudding pull pulse pump
punish pupil purchase pure purple purpose pursue push put puzzle qualify quality quarter queen question quick quiet quit quite quote race radio rail
rain raise rally ram ranch random range rank rapid rare rate rather ratio raw reach react read ready real realm rear reason rebel recall receive
recent recipe record recover red reduce refer reflect reform refuse regard region register regret regular reject relate relax release relevant relief
rely remain remark remember remind remote remove rent repair repeat replace reply report represent republic request require rescue research reserve
reset resemble resident resist resolve resort resource respect respond rest restaurant restore result resume retail retain retire return reveal revenue
review reward rice rich rid ride rifle right rigid ring riot rise risk rival river road roar roast robe robot rock rocket role roll romantic roof
rookie room root rope rose rough round route row royal rub rude rug rule run rural rush rust sacred sad safe sail saint salad salary sale salt same
sample sanction sand satisfy sauce save say scale scan scare scene scheme school science scope score scratch screen script sea search season seat
second secret section secure see seed seek seem segment seize select self sell send senior sense sentence separate sequence series serious serve
session set settle seven several severe sew sex shade shadow shake shall shame shape share sharp she sheep sheet shelf shell shift shine ship shirt
shock shoe shoot shop shore short shot should shoulder shout show shower shut shy sick side sigh sight sign signal silence silk silly silver similar
simple since sing single sink sir sister sit site situation six size ski skill skin skirt sky slave sleep slice slide slight slim slip slope slow
small smart smell smile smoke smooth snake snap snow so soap soccer social sock soda soft soil solar soldier solid solution solve some son song soon
sophisticated sorry sort soul sound soup source south space spare speak special species specific speech speed spell spend sphere spin spirit split
spoke sponsor spoon sport spot spread spring square squeeze stability stable staff stage stain stair stake stand star stare start state station
status stay steady steak steal steel steep steer stem step stick still stir stock stomach stone stop store storm story stove straight strain strange
strategy stream street strength stress stretch strict strike string strip stroke strong structure struggle student studio study stuff stupid style
subject submit substance success such sudden suffer sugar suggest suit summer sun super supply support suppose supreme sure surface surgery surprise
surround survey survive suspect sustain swap swear sweat sweep sweet swim swing switch symbol symptom system table tackle tail take tale talent talk
tall tank tap tape target task taste tax tea teach team tear technical teen telephone telescope tell temper temple temporary ten tend tennis tension
tent term terrible territory terror test text than thank that the their theme then theory therapy there these they thick thief thin thing think third
thorough those though thought thousand threat three throat through throw thumb thus ticket tide tie tight tile till timber time tin tiny tip tire
tired title to tobacco today toe together toilet token told tomato tomorrow ton tone tongue tonight too tool tooth top topic toss total touch tough
tour toward towel tower town toy trace track trade tradition traffic trail train transfer transform transit translate transmit transport travel tray
treat treaty tree trend trial tribe trick trigger trim trip troop trouble truck true truly trunk trust truth try tube tune tunnel turkey turn tv
twelve twenty twice twin two type typical ugly ultimate unable uncertain uncle under undergo uniform union unique unit united universe unknown unless
unlike unlikely until unusual up upon upper upset urban urge us use used useful user usual vacation valley valuable value van various vary vast
vegetable vehicle venture venue verb verdict version very vessel veteran via victim victory video view village violate violence violent virtually
virus visible vision visit visual vital voice volume volunteer vote voter vs vulnerable wage wait wake walk wall wander want war warm warn wash waste
watch water wave way we weak wealth weapon wear weather web wedding week weigh weird welcome welfare well west wet whale what wheat wheel when where
which while whip whisper white who whole whom whose why wide wife wild will win wind window wine wing winner winter wipe wire wisdom wise wish with
withdraw within without witness wolf woman wonder wood wooden word work worker world worried worry worse worship worth would wound wrap wrist write
wrong yard yeah year yell yellow yes yesterday yet yield you young your youth zone zoo
`;

export const WORD_SET = new Set(
  WORD_BANK.split(/\s+/).filter((w) => w.length >= 3),
);

// Scrabble-flavoured tile values, tuned so long rare-letter words pay off.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

// Weighted letter bag: common letters fall often, rare ones are jackpots.
export const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDD' +
  'GGGBBCCMMPPFFHHVVWWYYKJXQZ';

export function isWord(word) {
  return WORD_SET.has(word.toLowerCase());
}

// Words in the bank that start with `prefix` — used to nudge falling letters
// toward ones the player can actually use to finish a word.
export function wordsWithPrefix(prefix) {
  const p = prefix.toLowerCase();
  if (p.length === 0) return [];
  const found = [];
  for (const w of WORD_SET) {
    if (w.length > p.length && w.startsWith(p)) found.push(w);
  }
  return found;
}
