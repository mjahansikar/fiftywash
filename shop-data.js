/* ---------- The shop owner's page: change these lines, nothing else ---------- */
/* Where the scan codes lead. IMPORTANT: put your own web address here before you print a single code.
   A printed code can never be changed, so it must be an address you will keep. */
const SITE="https://mjahansikar.github.io/fiftywash/";

/* The page a voice code opens. Finished voices are kept in the voices folder and listed in voices/list.json. */
const VOICE_PAGE="https://mjahansikar.github.io/fiftywash/v.html";

/* Your own prints. Put a picture in the prints folder and it appears in the shop by itself (see prints/README.md).
   price: used when the file name has no price. samples: true also shows the 12 sample prints; false shows only yours. */
const PRINTS={repo:"mjahansikar/fiftywash",price:65,samples:true};

/* This week's limited shirt. "sold" is the real number sold so far. When "ends" passes or all are sold, buying stops by itself. */
const DROP={total:50,sold:0,ends:"2026-12-30T21:00:00+04:00"};

/* Order progress: 0 received, 1 printing, 2 on the way, 3 delivered. Example: "FW-7K2M9Q":2 */
const TRACK={};

/* Reviews from real buyers only. Example: {name:"Sana, Sharjah",stars:5,text:"...",shirt:"Mango season, M"} */
const REVIEWS=[];

/* Group prices: from this many shirts, this % off (sample figures) */
const GROUP_OFF=[[5,10],[10,15]];

/* AI drawing on this website, for testing only. true: drawings come free from Pollinations, with no key.
   You can paste your own Claude API key on the page for cleaner drawings; it stays in that one browser, never in these files.
   Set to false before real customers come. */
const AI_TEST=true, AI_MODEL="claude-sonnet-5-6";
