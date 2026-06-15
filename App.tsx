import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle, 
  XCircle, 
  Volume2, 
  VolumeX, 
  HelpCircle, 
  RotateCcw, 
  Eye, 
  EyeOff, 
  BookOpen, 
  Sparkles,
  Search,
  Check,
  ChevronRight,
  Award,
  BookMarked
} from 'lucide-react';

// Clue definition interface
interface Clue {
  number: number;
  infinitive: string;
  pronoun: string;
  translation: string;
  answer: string;
  direction: 'across' | 'down';
  gridX: number; // 0-based column start
  gridY: number; // 0-based row start
  explanation: string;
  conjugations: {
    yo: string;
    tú: string;
    él: string;
    nosotros: string;
    vosotros: string;
    ellos: string;
  };
  tags: ('regular' | 'irregular' | 'stem-change')[];
}

const pronounArmenian: Record<string, string> = {
  'yo': 'yo (ես)',
  'tú': 'tú (դու)',
  'él': 'él (նա, արական)',
  'ella': 'ella (նա, իգական)',
  'ud.': 'Ud. (Դուք)',
  'nosotros': 'nosotros (մենք)',
  'vosotros': 'vosotros (դուք)',
  'ellos': 'ellos (նրանք, արական)',
  'ellas': 'ellas (նրանք, իգական)',
  'uds.': 'Uds. (Դուք, հոգնակի)',
};

const CLUES_DATA: Clue[] = [
  {
    number: 1,
    infinitive: "Tener",
    pronoun: "tú",
    translation: "ունենալ",
    answer: "tienes",
    direction: "down",
    gridX: 10,
    gridY: 0,
    tags: ["irregular", "stem-change"],
    explanation: "**Tener** (ունենալ) բայի խոնարհումը *tú* (դու) դերանվան համար: Երկրորդ դեմք եզակի թվով արմատական **e -> ie** փոփոխություն է տեղի ունենում (դիֆթոնգացում): Բայն ունի նաև II խոնարհման սովորական վերջավորություն *-er*-ի համար՝ **-es**:",
    conjugations: { yo: "tengo", tú: "tienes", él: "tiene", nosotros: "tenemos", vosotros: "tenéis", ellos: "tienen" }
  },
  {
    number: 2,
    infinitive: "Pagar",
    pronoun: "ellas",
    translation: "վճարել",
    answer: "pagan",
    direction: "across",
    gridX: 2,
    gridY: 1,
    tags: ["regular"],
    explanation: "**Pagar** (վճարել) բայի խոնարհումը *ellas* (նրանք, իգական սեռ) դերանվան համար: Սա I խոնարհման կանոնավոր բայ է *-ar*-ով: Երրորդ դեմք հոգնակի թվով ավելանում է սովորական **-an** վերջավորությունը:",
    conjugations: { yo: "pago", tú: "pagas", él: "paga", nosotros: "pagamos", vosotros: "pagáis", ellos: "pagan" }
  },
  {
    number: 3,
    infinitive: "Llegar",
    pronoun: "tú",
    translation: "ժամանել",
    answer: "llegas",
    direction: "across",
    gridX: 10,
    gridY: 3,
    tags: ["regular"],
    explanation: "**Llegar** (ժամանել) բայի խոնարհումը *tú* (դու) դերանվան համար: Սա I խոնարհման կանոնավոր բայ է *-ar*-ով: Երկրորդ դեմք եզակի թվով ավելանում է սովորական **-as** վերջավորությունը:",
    conjugations: { yo: "llego", tú: "llegas", él: "llega", nosotros: "llegamos", vosotros: "llegáis", ellos: "llegan" }
  },
  {
    number: 4,
    infinitive: "Llamar",
    pronoun: "nosotros",
    translation: "անվանել, կանչել",
    answer: "llamamos",
    direction: "down",
    gridX: 11,
    gridY: 3,
    tags: ["regular"],
    explanation: "**Llamar** (կանչել, անվանել) բայի խոնարհումը *nosotros* (մենք) դերանվան համար: I խոնարհման կանոնավոր բայ է *-ar*-ով: Առաջին դեմք հոգնակի թվով ավելանում է սովորական **-amos** վերջավորությունը:",
    conjugations: { yo: "llamo", tú: "llamas", él: "llama", nosotros: "llamamos", vosotros: "llamáis", ellos: "llaman" }
  },
  {
    number: 5,
    infinitive: "Contar",
    pronoun: "ellos",
    translation: "հաշվել, պատմել",
    answer: "cuentan",
    direction: "down",
    gridX: 3,
    gridY: 4,
    tags: ["stem-change"],
    explanation: "**Contar** (հաշվել / պատմել) բայի խոնարհումը *ellos* (նրանք) դերանվան համար: Շեշտված վանկում տեղի է ունենում արմատական **o -> ue** փոփոխություն: Երրորդ դեմք հոգնակի թվի վերջավորությունն է՝ **-an**:",
    conjugations: { yo: "cuento", tú: "cuentas", él: "cuenta", nosotros: "contamos", vosotros: "contáis", ellos: "cuentan" }
  },
  {
    number: 6,
    infinitive: "Traer",
    pronoun: "ellos",
    translation: "բերել",
    answer: "traen",
    direction: "across",
    gridX: 5,
    gridY: 5,
    tags: ["irregular"],
    explanation: "**Traer** (բերել) բայի խոնարհումը *ellos* (նրանք) դերանվան համար: Այս բայը անկանոն է միայն առաջին դեմք եզակի թվով (*yo traigo*): Երրորդ դեմք հոգնակի թվով խոնարհվում է կանոնավոր՝ **tra-** + II խոնարհման **-en** վերջավորություն:",
    conjugations: { yo: "traigo", tú: "traes", él: "trae", nosotros: "traemos", vosotros: "traéis", ellos: "traen" }
  },
  {
    number: 7,
    infinitive: "Leer",
    pronoun: "Ud.",
    translation: "կարդալ",
    answer: "lee",
    direction: "across",
    gridX: 2,
    gridY: 6,
    tags: ["regular"],
    explanation: "**Leer** (կարդալ) բայի խոնարհումը *Usted* (Դուք) հարգալից դերանվան համար: II խոնարհման *-er* բայերի երրորդ դեմք եզակի թվի վերջավորությունն է՝ **-e**: Ստացվում է կրկնակի 'e'՝ **lee**:",
    conjugations: { yo: "leo", tú: "lees", él: "lee", nosotros: "leemos", vosotros: "leéis", ellos: "leen" }
  },
  {
    number: 8,
    infinitive: "Tener",
    pronoun: "ellas",
    translation: "ունենալ",
    answer: "tienen",
    direction: "down",
    gridX: 15,
    gridY: 6,
    tags: ["irregular", "stem-change"],
    explanation: "**Tener** (ունենալ) բայի խոնարհումը *ellas* (նրանք, իգական սեռ) դերանվան համար: Տեղի է ունենում արմատական **e -> ie** փոփоխություն: Երրորդ դեմք հոգնակի թվի վերջավորությունն է՝ **-en**:",
    conjugations: { yo: "tengo", tú: "tienes", él: "tiene", nosotros: "tenemos", vosotros: "tenéis", ellos: "tienen" }
  },
  {
    number: 9,
    infinitive: "Empezar",
    pronoun: "él",
    translation: "սկսել",
    answer: "empieza",
    direction: "across",
    gridX: 12,
    gridY: 7,
    tags: ["stem-change"],
    explanation: "**Empezar** (սկսել) բայի խոնարհումը *él* (նա, արական սեռ) դերանվան համար: Արմատական **e -> ie** փոփոխություն է տեղի ունենում շեշտի տակ: I խոնարհման երրորդ դեմք եզակի թվի վերջավորությունն է՝ **-a**:",
    conjugations: { yo: "empiezo", tú: "empiezas", él: "empieza", nosotros: "empezamos", vosotros: "empezáis", ellos: "empiezan" }
  },
  {
    number: 10,
    infinitive: "Conocer",
    pronoun: "vosotros",
    translation: "ճանաչել",
    answer: "conocéis",
    direction: "down",
    gridX: 8,
    gridY: 9,
    tags: ["irregular"],
    explanation: "**Conocer** (ճանաչել) բայի խոնարհումը *vosotros* (դուք, հոգնակի) դերանվան համար: Այն անկանոն է միայն առաջին դեմքով (*yo conozco*): *vosotros*-ի համար խոնարհվում է կանոնավոր II խոնարհման կանոններով, վերջավորությունը՝ **-éis**:",
    conjugations: { yo: "conozco", tú: "conoces", él: "conoce", nosotros: "conocemos", vosotros: "conocéis", ellos: "conocen" }
  },
  {
    number: 11,
    infinitive: "Coger",
    pronoun: "Uds.",
    translation: "վերցնել, բռնել",
    answer: "cogen",
    direction: "down",
    gridX: 16,
    gridY: 10,
    tags: ["regular"],
    explanation: "**Coger** (վերցնել, բռնել) բայի խոնարհումը *Ustedes* (Դուք, հոգնակի) հարգալից դերանվան համար: Սա II խոնարհման կանոնավոր բայ է, որտեղ *g -> j* հնչյունական փոփոխությունը կատարվում է միայն առաջին դեմքում (*yo cojo*)՝ արտասանությունը պահպանելու համար: Uds.-ի համար վերջավորությունը սովորական է՝ **-en**:",
    conjugations: { yo: "cojo", tú: "coges", él: "coge", nosotros: "cogemos", vosotros: "cogéis", ellos: "cogen" }
  },
  {
    number: 12,
    infinitive: "Entender",
    pronoun: "vosotros",
    translation: "հասկանալ",
    answer: "entendéis",
    direction: "across",
    gridX: 4,
    gridY: 11,
    tags: ["stem-change"],
    explanation: "**Entender** (հասկանալ) բայի խոնարհումը *vosotros* (դուք, հոգնակի) դերանվան համար: Արմատական **e -> ie** փոփոխությունը չի վերաբերում միայն *nosotros* և *vosotros* դեմքերին: Այս դեպքում բայը խոնարհվում է կանոնավոր, վերջավորությունը՝ **-éis**:",
    conjugations: { yo: "entiendo", tú: "entiendes", él: "entiende", nosotros: "entendemos", vosotros: "entendéis", ellos: "entienden" }
  },
  {
    number: 13,
    infinitive: "Ser",
    pronoun: "nosotros",
    translation: "լինել (որպիսություն)",
    answer: "somos",
    direction: "across",
    gridX: 14,
    gridY: 11,
    tags: ["irregular"],
    explanation: "**Ser** (լինել) բայի խոնարհումը *nosotros* (մենք) դերանվան համար: **Ser**-ը ամբողջովին անկանոն բայ է իսպաներենում: Այս դեմքն ունի հատուկ ձև՝ **somos**:",
    conjugations: { yo: "soy", tú: "eres", él: "es", nosotros: "somos", vosotros: "sois", ellos: "son" }
  },
  {
    number: 14,
    infinitive: "Traducir",
    pronoun: "nosotros",
    translation: "թարգմանել",
    answer: "traducimos",
    direction: "across",
    gridX: 3,
    gridY: 13,
    tags: ["irregular"],
    explanation: "**Traducir** (թարգմանել) բայի խոնարհումը *nosotros* (մենք) դերանվան համար: *-ucir*-ով ավարտվող բայերը *-zc-* ավելացնում են միայն առաջին դեմքում (*yo traduzco*): Առաջին դեմք հոգնակի թվով խոնարհվում է կանոնավոր III խոնարհման *-ir* կանոններով, վերջավորությունը՝ **-imos**:",
    conjugations: { yo: "traduzco", tú: "traduces", él: "traduce", nosotros: "traducimos", vosotros: "traducís", ellos: "traducen" }
  },
  {
    number: 15,
    infinitive: "Vivir",
    pronoun: "Uds.",
    translation: "ապրել",
    answer: "viven",
    direction: "across",
    gridX: 13,
    gridY: 14,
    tags: ["regular"],
    explanation: "**Vivir** (ապրել) բայի խոնարհումը *Ustedes* (Դուք) դերանվան համար: Սա III խոնարհման կանոնավոր բայ է *-ir*-ով: Երրորդ դեմք հոգնակի թվի վերջավորությունն է՝ **-en**:",
    conjugations: { yo: "vivo", tú: "vives", él: "vive", nosotros: "vivimos", vosotros: "vivís", ellos: "viven" }
  },
  {
    number: 16,
    infinitive: "Ir",
    pronoun: "vosotros",
    translation: "գնալ",
    answer: "vais",
    direction: "down",
    gridX: 15,
    gridY: 14,
    tags: ["irregular"],
    explanation: "**Ir** (գնալ) բայի խոնարհումը *vosotros* (դուք) դերանվան համար: Բայն ամբողջովին անկանոն է ներկա ժամանակում: Ձևն է՝ **vais**:",
    conjugations: { yo: "voy", tú: "vas", él: "va", nosotros: "vamos", vosotros: "vais", ellos: "van" }
  },
  {
    number: 17,
    infinitive: "Pensar",
    pronoun: "yo",
    translation: "մտածել",
    answer: "pienso",
    direction: "down",
    gridX: 3,
    gridY: 16,
    tags: ["stem-change"],
    explanation: "**Pensar** (մտածել) բայի խոնարհումը *yo* (ես) դերանվան համար: I խոնարհման շեղվող բայ է, որտեղ շեշտի տակ կատարվում է **e -> ie** փոփոխություն: Առաջին դեմքի վերջավորությունն է՝ **-o**:",
    conjugations: { yo: "pienso", tú: "piensas", él: "piensa", nosotros: "pensamos", vosotros: "pensáis", ellos: "piensan" }
  },
  {
    number: 18,
    infinitive: "Venir",
    pronoun: "tú",
    translation: "գալ",
    answer: "vienes",
    direction: "across",
    gridX: 2,
    gridY: 17,
    tags: ["irregular", "stem-change"],
    explanation: "**Venir** (գալ) բայի խոնարհումը *tú* (դու) դերանվան համար: Սա շեղվող և անկանոն բայ է III խոնարհման, ունի **e -> ie** փոփոխություն շեշտի տակ բոլոր դեմքերում: *tú*-ի վերջավորությունն է՝ **-es**:",
    conjugations: { yo: "vengo", tú: "vienes", él: "viene", nosotros: "venimos", vosotros: "venís", ellos: "vienen" }
  },
  {
    number: 19,
    infinitive: "Hacer",
    pronoun: "ellos",
    translation: "անել",
    answer: "hacen",
    direction: "down",
    gridX: 17,
    gridY: 17,
    tags: ["irregular"],
    explanation: "**Hacer** (անել) բայի խոնարհումը *ellos* (նրանք) դերանվան համար: Անկանոն է միայն առաջին դեմքում (*yo hago*), իսկ մնացած բոլոր դեմքերում խոնարհվում է կանոնավոր II խոնարհմամբ, վերջավորությունը՝ **-en**:",
    conjugations: { yo: "hago", tú: "haces", él: "hace", nosotros: "hacemos", vosotros: "hacéis", ellos: "hacen" }
  },
  {
    number: 20,
    infinitive: "Comer",
    pronoun: "él",
    translation: "ուտել",
    answer: "come",
    direction: "down",
    gridX: 13,
    gridY: 19,
    tags: ["regular"],
    explanation: "**Comer** (ուտել) բայի խոնարհումը *él* (նա) դերանվան համար: Սա II խոնարհման կանոնավոր բայ է *-er*-ով: Երրորդ դեմք եզակի թվի վերջավորությունն է՝ **-e**:",
    conjugations: { yo: "como", tú: "comes", él: "come", nosotros: "comemos", vosotros: "coméis", ellos: "comen" }
  },
  {
    number: 21,
    infinitive: "Decir",
    pronoun: "tú",
    translation: "ասել",
    answer: "dices",
    direction: "across",
    gridX: 14,
    gridY: 20,
    tags: ["irregular", "stem-change"],
    explanation: "**Decir** (ասել) բայի խոնարհումը *tú* (դու) դերանվան համար: Ներկա ժամանակում տեղի է ունենում արմատական **e -> i** փոփոխություն: III խոնարհման վերջավորությունն է՝ **-es**:",
    conjugations: { yo: "digo", tú: "dices", él: "dice", nosotros: "decimos", vosotros: "decís", ellos: "dicen" }
  },
  {
    number: 22,
    infinitive: "Sacar",
    pronoun: "tú",
    translation: "հանել, դուրս բերել",
    answer: "sacas",
    direction: "across",
    gridX: 2,
    gridY: 21,
    tags: ["regular"],
    explanation: "**Sacar** (հանել) բայի խոնարհումը *tú* (դու) դերանվան համար: I խոնարհման կանոնավոր բայ է *-ar*-ով: Երկրորդ դեմք եզակի թվով ավելանում է սովորական **-as** վերջավորությունը:",
    conjugations: { yo: "saco", tú: "sacas", él: "saca", nosotros: "sacamos", vosotros: "sacáis", ellos: "sacan" }
  },
  {
    number: 23,
    infinitive: "Estar",
    pronoun: "tú",
    translation: "լինել (գտնվել, ժամանակավոր վիճակ)",
    answer: "estás",
    direction: "down",
    gridX: 5,
    gridY: 22,
    tags: ["irregular"],
    explanation: "**Estar** (լինել, գտնվել) բայի խոնարհումը *tú* (դու) դերանվան համար: Այս բայը անկանոն է, գրվում է գրաֆիկական շեշտով՝ **estás**:",
    conjugations: { yo: "estoy", tú: "estás", él: "está", nosotros: "estamos", vosotros: "estáis", ellos: "están" }
  },
  {
    number: 24,
    infinitive: "Haber",
    pronoun: "él",
    translation: "ունենալ (օժանդակ բայ)",
    answer: "ha",
    direction: "down",
    gridX: 10,
    gridY: 22,
    tags: ["irregular"],
    explanation: "**Haber**-ը գլխավոր օժանդակ բայն է իսպաներենում՝ բարդ ժամանակաձևեր կազմելու համար: Երրորդ դեմք եզակի թվով ունի կրճատ ձև՝ **ha**:",
    conjugations: { yo: "he", tú: "has", él: "ha", nosotros: "hemos", vosotros: "habéis", ellos: "han" }
  },
  {
    number: 25,
    infinitive: "Ir",
    pronoun: "yo",
    translation: "գնալ",
    answer: "voy",
    direction: "across",
    gridX: 9,
    gridY: 24,
    tags: ["irregular"],
    explanation: "**Ir** (գնալ) բայի խոնարհումը *yo* (ես) դերանվան համար: Բայն ամբողջովին անկանոն է և ձևավորվում է 'vad-' արմատից: Ձևն է՝ **voy**:",
    conjugations: { yo: "voy", tú: "vas", él: "va", nosotros: "vamos", vosotros: "vais", ellos: "van" }
  },
  {
    number: 26,
    infinitive: "Dar",
    pronoun: "yo",
    translation: "տալ",
    answer: "doy",
    direction: "across",
    gridX: 6,
    gridY: 24,
    tags: ["irregular"],
    explanation: "**Dar** (տալ) բայի խոնարհումը *yo* (ես) դերանվան համար: Բայն անկանոն է միայն առաջին դեմքով, որն ավարտվում է **-oy**-ով: Ձևն է՝ **doy**:",
    conjugations: { yo: "doy", tú: "das", él: "da", nosotros: "damos", vosotros: "dais", ellos: "dan" }
  },
  {
    number: 27,
    infinitive: "Saber",
    pronoun: "Ud.",
    translation: "իմանալ",
    answer: "sabe",
    direction: "across",
    gridX: 7,
    gridY: 26,
    tags: ["irregular"],
    explanation: "**Saber** (իմանալ, կարողանալ) բայի խոնարհումը *Usted* (Դուք) դերանվան համար: Բայն անկանոն է միայն *yo*-ի դեպքում (*sé*), իսկ երրորդ դեմք եզակի թվով խոնարհվում է կանոնավոր՝ վերջավորությունը **-e**:",
    conjugations: { yo: "sé", tú: "sabes", él: "sabe", nosotros: "sabemos", vosotros: "sabéis", ellos: "saben" }
  }
];

// Helper to sanitize text for checking
const cleanWord = (w: string) => w.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function App() {
  // Application states
  const [clues, setClues] = useState<Clue[]>(CLUES_DATA);
  const [selectedClue, setSelectedClue] = useState<Clue | null>(CLUES_DATA[0]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [checkedClues, setCheckedClues] = useState<Record<number, { checked: boolean; isCorrect: boolean }>>({});
  const [spokenClues, setSpokenClues] = useState<Record<number, boolean>>({});
  const [showCheatMode, setShowCheatMode] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [selectedTagFilter, setSelectedTagFilter] = useState<'all' | 'regular' | 'irregular' | 'stem-change'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom states for interactive grid focus
  const [focusedCell, setFocusedCell] = useState<{ x: number; y: number } | null>(null);

  // References
  const tutorPanelRef = useRef<HTMLDivElement>(null);
  const gridInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Compute actual 2D Grid Cells Map
  // Grid size: rows = 28, cols = 20
  const GRID_ROWS = 28;
  const GRID_COLS = 20;

  // Track overlapping cell references to sync inputs
  const gridCellsMap: Record<string, { char: string; clueNums: number[]; cellIndexInWord: Record<number, number> }> = {};

  clues.forEach((c) => {
    const letters = c.answer.split('');
    letters.forEach((letter, idx) => {
      const rx = c.direction === 'across' ? c.gridX + idx : c.gridX;
      const ry = c.direction === 'across' ? c.gridY : c.gridY + idx;
      const key = `${ry}-${rx}`;
      
      if (!gridCellsMap[key]) {
        gridCellsMap[key] = {
          char: letter,
          clueNums: [],
          cellIndexInWord: {}
        };
      }
      gridCellsMap[key].clueNums.push(c.number);
      gridCellsMap[key].cellIndexInWord[c.number] = idx;
    });
  });

  // Calculate statistics
  const totalClues = clues.length;
  const correctCount = Object.values(checkedClues).filter((v) => (v as { checked: boolean; isCorrect: boolean }).isCorrect).length;
  const attemptedCount = Object.keys(userAnswers).filter(k => userAnswers[Number(k)].trim().length > 0).length;
  const percentageScore = totalClues > 0 ? Math.round((correctCount / totalClues) * 100) : 0;

  // Filter and search logic for clues index
  const filteredClues = clues.filter((c) => {
    // Tag filter matching
    if (selectedTagFilter !== 'all' && !c.tags.includes(selectedTagFilter)) {
      return false;
    }
    // Search query matching (Check infinitive, translation, pronoun, or answer)
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const inInf = c.infinitive.toLowerCase().includes(q);
      const inTrans = c.translation.toLowerCase().includes(q);
      const inPronoun = c.pronoun.toLowerCase().includes(q);
      const inAns = c.answer.toLowerCase().includes(q);
      return inInf || inTrans || inPronoun || inAns;
    }
    return true;
  });

  // Speak narration function
  const speakNarrative = (clueNumber: number, overrideText?: string) => {
    return;
  };

  // Trigger speech on initial clue selection or check
  useEffect(() => {
    if (selectedClue) {
      speakNarrative(selectedClue.number, `El verbo es ${selectedClue.infinitive}, para el pronombre ${selectedClue.pronoun}.`);
    }
  }, [selectedClue]);

  // Handle single cell input changes in the 2D grid
  const handleGridCellChange = (r: number, c: number, letterValue: string) => {
    const key = `${r}-${c}`;
    const cellData = gridCellsMap[key];
    if (!cellData) return;

    const letter = letterValue.slice(-1).toLowerCase();

    // Propagate changes to all associated word state
    const newUserAnswers = { ...userAnswers };
    cellData.clueNums.forEach((clueNum) => {
      const clue = clues.find(cl => cl.number === clueNum);
      if (!clue) return;

      const idx = cellData.cellIndexInWord[clueNum];
      const currentAnsArr = (userAnswers[clueNum] || '').padEnd(clue.answer.length, ' ').split('');
      currentAnsArr[idx] = letter ? letter : ' ';
      newUserAnswers[clueNum] = currentAnsArr.join('').trimEnd();
    });

    setUserAnswers(newUserAnswers);
  };

  // Check action for a specific clue
  const checkClueAnswer = (clueNumber: number) => {
    const clue = clues.find(c => c.number === clueNumber);
    if (!clue) return;

    const answer = userAnswers[clueNumber] || '';
    const isCorrect = cleanWord(answer) === cleanWord(clue.answer);

    const newChecked = {
      ...checkedClues,
      [clueNumber]: { checked: true, isCorrect }
    };
    setCheckedClues(newChecked);

    let feedbackText = '';
    if (isCorrect) {
      feedbackText = `¡Excelente! La respuesta ${clue.answer} es totalmente correcta.`;
    } else {
      feedbackText = `Incorrecto. Tu respuesta es ${answer || 'vaciada'}. La forma correcta para ${clue.pronoun} es ${clue.answer}.`;
    }
    speakNarrative(clueNumber, feedbackText);
  };

  // Check all answers across the puzzle
  const checkAllAnswers = () => {
    const newChecked = { ...checkedClues };
    let correctAdded = 0;

    clues.forEach((clue) => {
      const answer = userAnswers[clue.number] || '';
      const isCorrect = cleanWord(answer) === cleanWord(clue.answer);
      newChecked[clue.number] = { checked: true, isCorrect };
      if (isCorrect) {
        correctAdded++;
      }
    });

    setCheckedClues(newChecked);

    let feedback = '';
    if (correctAdded === totalClues) {
      feedback = "¡Perfecto! Has completado el crucigrama sin ningún error. ¡Buen trabajo!";
    } else {
      feedback = `Comprobación completada. Tienes ${correctAdded} de ${totalClues} respuestas correctas. ¡Sigue intentando!`;
    }
    
    if (window.speechSynthesis && speechEnabled) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(feedback);
      utterance.lang = 'es-ES';
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find(v => v.lang.startsWith('es') || v.lang.includes('ES'));
      if (esVoice) {
        utterance.voice = esVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  // Reset progress and starts fresh
  const resetGame = () => {
    setUserAnswers({});
    setCheckedClues({});
    setSpokenClues({});
    setFocusedCell(null);
    if (clues.length > 0) {
      setSelectedClue(clues[0]);
    }
    
    const feedback = "El juego ha sido reiniciado.";
    if (window.speechSynthesis && speechEnabled) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(feedback);
      utterance.lang = 'es-ES';
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find(v => v.lang.startsWith('es') || v.lang.includes('ES'));
      if (esVoice) {
        utterance.voice = esVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  // Cheat view code / auto-completes
  const autoFillAll = () => {
    const newAnswers: Record<number, string> = {};
    const newChecked: Record<number, { checked: boolean; isCorrect: boolean }> = {};
    
    clues.forEach((clue) => {
      newAnswers[clue.number] = clue.answer;
      newChecked[clue.number] = { checked: true, isCorrect: true };
    });

    setUserAnswers(newAnswers);
    setCheckedClues(newChecked);

    const feedback = "Todas las respuestas correctas han sido completadas.";
    if (window.speechSynthesis && speechEnabled) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(feedback);
      utterance.lang = 'es-ES';
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find(v => v.lang.startsWith('es') || v.lang.includes('ES'));
      if (esVoice) {
        utterance.voice = esVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  // Handle cell navigation and auto-advancing
  const handleCellKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    let nextRow = r;
    let nextCol = c;

    switch (e.key) {
      case 'ArrowUp':
        nextRow = Math.max(0, r - 1);
        break;
      case 'ArrowDown':
        nextRow = Math.min(GRID_ROWS - 1, r + 1);
        break;
      case 'ArrowLeft':
        nextCol = Math.max(0, c - 1);
        break;
      case 'ArrowRight':
        nextCol = Math.min(GRID_COLS - 1, c + 1);
        break;
      case 'Backspace':
        const currentKey = `${r}-${c}`;
        const currentInput = gridInputRefs.current[currentKey];
        if (currentInput && currentInput.value === '') {
          if (selectedClue) {
            if (selectedClue.direction === 'across') {
              nextCol = Math.max(0, c - 1);
            } else {
              nextRow = Math.max(0, r - 1);
            }
          }
        }
        break;
      default:
        if (e.key.length === 1 && /^[a-zA-ZñÑáéíóúüÁÉÍÓÚÜ]$/i.test(e.key)) {
          setTimeout(() => {
            if (selectedClue) {
              let fRow = r;
              let fCol = c;
              if (selectedClue.direction === 'across') {
                fCol = Math.min(GRID_COLS - 1, c + 1);
              } else {
                fRow = Math.min(GRID_ROWS - 1, r + 1);
              }
              const nextKey = `${fRow}-${fCol}`;
              if (gridCellsMap[nextKey]) {
                gridInputRefs.current[nextKey]?.focus();
              }
            }
          }, 10);
        }
        return;
    }

    const nextKey = `${nextRow}-${nextCol}`;
    if (gridCellsMap[nextKey]) {
      gridInputRefs.current[nextKey]?.focus();
      setFocusedCell({ x: nextCol, y: nextRow });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Top beautiful navigational banner */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm shrink-0 h-16 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-4 flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 flex items-center justify-center rounded-sm">
              <span className="text-white font-bold font-display text-lg">V</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase font-display text-slate-900">
                Verbo<span className="text-blue-600">Scan</span>
              </h1>
            </div>
          </div>

          {/* Quick Stats Panel */}
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Ավարտվածություն</div>
              <div className="text-sm font-bold text-slate-700">Լրացված՝ {attemptedCount} / {totalClues}</div>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Առաջընթաց</div>
                <div className="text-sm font-bold text-blue-600">{correctCount} / {totalClues} ({percentageScore}%)</div>
              </div>
              <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${percentageScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={autoFillAll}
              className="p-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-sm transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm"
              title="Լրացնել ճիշտ պատասխանները"
            >
              <Eye className="w-4 h-4 text-blue-600" />
              <span className="hidden md:inline">Լուծում</span>
            </button>

            <button
              onClick={resetGame}
              className="p-2.5 bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 rounded-sm transition-all shadow-sm"
              title="Մաքրել առաջընթացը"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={checkAllAnswers}
              className="px-4 h-9 bg-blue-600 hover:bg-blue-750 text-white font-bold rounded-sm text-xs transition-all shadow-md flex items-center gap-1.5 uppercase tracking-wider"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Ստուգել ամբողջը</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Hand Side: The Interactive Crossword Grid */}
        <section className="col-span-1 lg:col-span-7 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-sm p-6 flex flex-col justify-between h-full shadow-sm">
            
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-150">
              <div className="flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-blue-600" />
                <h2 className="text-sm font-display font-bold uppercase tracking-wider text-slate-850">Կրոսվորդի խաղադաշտ</h2>
              </div>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">Օգտագործեք սլաքները տեղաշարժվելու համար</span>
            </div>

            {/* Custom SVG Grid Layout Wrapper - responsive scale */}
            <div className="overflow-auto bg-slate-50 border border-slate-250 rounded-sm p-4 flex justify-center items-center shadow-inner">
              <div 
                className="grid gap-[2px] select-none p-1 bg-slate-350 rounded-sm min-w-[550px]"
                style={{ 
                  gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
                  gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` 
                }}
              >
                {Array.from({ length: GRID_ROWS }).map((_, r) => (
                  <div key={`row-${r}`} className="contents">
                    {Array.from({ length: GRID_COLS }).map((_, c) => {
                      const key = `${r}-${c}`;
                      const cellData = gridCellsMap[key];
                      
                      // Check if it should be an active square
                      if (!cellData) {
                        return (
                          <div 
                            key={`cell-${r}-${c}`} 
                            className="aspect-square bg-slate-800 rounded-sm" 
                          />
                        );
                      }

                      // Find out if this cell starts any clues
                      const startingClue = clues.find(cl => cl.gridX === c && cl.gridY === r);
                      const isSelected = selectedClue && cellData.clueNums.includes(selectedClue.number);

                      // Assemble letter inputted by user
                      let letter = '';
                      const mainClueNum = cellData.clueNums[0];
                      const mainClue = clues.find(cl => cl.number === mainClueNum);
                      if (mainClue) {
                        const wordAns = userAnswers[mainClueNum] || '';
                        const letterIdx = cellData.cellIndexInWord[mainClueNum];
                        if (wordAns[letterIdx]) {
                          letter = wordAns[letterIdx];
                        }
                      }

                      // Check correctness for this cell if verified
                      let isCorrectState = false;
                      let hasErrorState = false;
                      cellData.clueNums.forEach((n) => {
                        if (checkedClues[n]?.checked) {
                          if (checkedClues[n].isCorrect) {
                            isCorrectState = true;
                          } else {
                            hasErrorState = true;
                          }
                        }
                      });

                      return (
                        <div 
                          key={`cell-${r}-${c}`}
                          onClick={() => {
                            setFocusedCell({ x: c, y: r });
                            // Update active selected clue
                            const matchingClue = cellData.clueNums[0];
                            const cl = clues.find(item => item.number === matchingClue);
                            if (cl) setSelectedClue(cl);
                          }}
                          className={`aspect-square relative rounded-sm border transition-all cursor-text flex items-center justify-center ${
                            isCorrectState 
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold' 
                              : hasErrorState 
                              ? 'bg-rose-55 border-rose-400 text-rose-800 font-bold'
                              : isSelected
                              ? 'bg-blue-100 border-2 border-blue-600 text-blue-700 outline outline-2 outline-blue-600 z-10'
                              : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          {/* Superscript clue label */}
                          {startingClue && (
                            <span className="absolute top-0.5 left-0.5 text-[8px] font-bold text-slate-550 font-mono leading-none z-10">
                              {startingClue.number}
                            </span>
                          )}

                          {/* Editable standard input */}
                          <input
                            ref={el => { gridInputRefs.current[key] = el; }}
                            type="text"
                            maxLength={1}
                            value={letter.trim()}
                            onKeyDown={(e) => handleCellKeyDown(r, c, e)}
                            onChange={(e) => handleGridCellChange(r, c, e.target.value)}
                            onFocus={() => {
                              setFocusedCell({ x: c, y: r });
                              const item = clues.find(cl => cl.number === cellData.clueNums[0]);
                              if (item) setSelectedClue(item);
                            }}
                            className="w-full h-full text-center bg-transparent border-none outline-none font-bold uppercase font-sans text-sm md:text-base focus:ring-0 text-slate-800"
                            placeholder=" "
                          />
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Instruction Legend */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs font-sans">
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-sm border border-slate-200 shadow-sm">
                <div className="w-4 h-4 rounded-sm bg-blue-100 border-2 border-blue-600" />
                <span className="text-slate-650 font-semibold">Ակտիվ բառ</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-sm border border-slate-200 shadow-sm">
                <div className="w-4 h-4 rounded-sm bg-emerald-50 border border-emerald-400" />
                <span className="text-slate-655 font-semibold">Ճիշտ պատասխան</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-sm border border-slate-200 shadow-sm">
                <div className="w-4 h-4 rounded-sm bg-rose-50 border border-rose-400" />
                <span className="text-slate-650 font-semibold">Խոնարհման սխալ</span>
              </div>
            </div>

          </div>
        </section>

        {/* Right Hand Side: Interactive AI-Tutor & Clue Detail Panel */}
        <section className="col-span-1 lg:col-span-5 flex flex-col gap-6" ref={tutorPanelRef}>
          
          <AnimatePresence mode="wait">
            {selectedClue ? (
              <motion.div 
                key={selectedClue.number}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-white border border-slate-200 rounded-sm flex flex-col shadow-sm overflow-hidden"
              >
                
                {/* Clue Header area */}
                <div className="p-6 bg-slate-50 border-b border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                      Definición Seleccionada • {selectedClue.direction === 'across' ? 'Horizon. →' : 'Vertic. ↓'}
                    </span>
                    <span className="px-2 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-sm uppercase tracking-wider">
                      Pista #{selectedClue.number}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      {selectedClue.tags.map(t => (
                        <span key={t} className={`text-[9px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-sm ${
                          t === 'regular' 
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                            : t === 'irregular'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {t === 'regular' ? 'Կանոնավոր' : t === 'irregular' ? 'Անկանոն' : 'Շեղվող'}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-lg font-serif italic text-slate-800 leading-relaxed mt-2 p-3 bg-white rounded-sm border border-slate-100 shadow-inner">
                    "Tú ({selectedClue.infinitive.toLowerCase()}) ... de la biblioteca." — <span className="font-semibold text-slate-600 lowercase font-sans text-sm block sm:inline">{selectedClue.translation}</span>
                  </p>
                </div>

                {/* Sidebar main body */}
                <div className="p-6 space-y-6 flex flex-col flex-1">
                  
                  {/* Written Question Block (instead of voice-over/audio) */}
                  <div className="bg-blue-50 border border-blue-200 rounded-sm p-4 text-xs space-y-2.5 shadow-sm">
                    <div className="flex items-center gap-1.5 text-blue-700 font-bold uppercase tracking-wider text-[10px]">
                      <HelpCircle className="w-4 h-4 text-blue-500 font-bold" />
                      <span>Հարց • Pregunta</span>
                    </div>
                    <p className="font-semibold text-slate-800 leading-relaxed text-sm">
                      ¿Cómo se conjuga el verbo <strong className="text-blue-700 font-bold font-serif italic">"{selectedClue.infinitive}"</strong> para el pronombre <strong className="text-blue-700 font-bold">"{selectedClue.pronoun}"</strong>?
                    </p>
                    <p className="text-slate-600 italic text-xs leading-relaxed font-sans">
                      Ինչպե՞ս է խոնարհվում <strong className="text-slate-800 font-bold">«{selectedClue.infinitive}»</strong> ({selectedClue.translation}) բայը <strong className="text-slate-850 font-bold">«{pronounArmenian[selectedClue.pronoun.toLowerCase()] || selectedClue.pronoun}»</strong> դերանվան համար:
                    </p>
                  </div>
                  
                  {/* Answer section */}
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider block">Respuesta (Խոնարհում)</label>
                    <div className="relative">
                      {checkedClues[selectedClue.number] ? (
                        checkedClues[selectedClue.number].isCorrect ? (
                          <div className="relative">
                            <input 
                              type="text" 
                              value={(userAnswers[selectedClue.number] || '').toUpperCase()} 
                              className="w-full bg-emerald-50 border-2 border-emerald-500 rounded-sm p-4 text-2xl font-mono uppercase text-emerald-850 tracking-[0.2em] sm:tracking-[0.4em] shadow-inner font-bold" 
                              readOnly 
                            />
                            <div className="absolute -top-3 right-4 bg-emerald-500 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                              ¡Correcto!
                            </div>
                          </div>
                        ) : (
                          <div className="relative flex gap-2">
                            <div className="relative flex-1">
                              <input 
                                type="text"
                                value={(userAnswers[selectedClue.number] || '').toUpperCase()} 
                                onChange={(e) => {
                                  setUserAnswers({
                                    ...userAnswers,
                                    [selectedClue.number]: e.target.value.toLowerCase()
                                  });
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    checkClueAnswer(selectedClue.number);
                                  }
                                }}
                                className="w-full bg-rose-50 border-2 border-rose-400 rounded-sm p-4 text-2xl font-mono uppercase text-rose-850 tracking-[0.2em] sm:tracking-[0.4em] shadow-inner font-bold focus:outline-none" 
                              />
                              <div className="absolute -top-3 right-4 bg-rose-500 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                                Սխալ է
                              </div>
                            </div>
                            <button
                              onClick={() => checkClueAnswer(selectedClue.number)}
                              className="px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-sm uppercase text-xs tracking-wider border border-transparent shadow-sm flex items-center justify-center shrink-0"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                          </div>
                        )
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={userAnswers[selectedClue.number] || ''}
                            onChange={(e) => {
                              setUserAnswers({
                                ...userAnswers,
                                [selectedClue.number]: e.target.value.toLowerCase()
                              });
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                checkClueAnswer(selectedClue.number);
                              }
                            }}
                            placeholder="ԽՈՆԱՐՀՈՒՄ..."
                            className="w-full bg-white border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-sm p-4 text-2xl font-mono uppercase text-slate-800 tracking-[0.1em] sm:tracking-[0.2em] transition-all font-bold placeholder:text-slate-300"
                          />
                          <button
                            onClick={() => checkClueAnswer(selectedClue.number)}
                            className="px-5 bg-blue-600 hover:bg-blue-750 text-white font-semibold rounded-sm uppercase text-xs tracking-widest transition-all shadow-sm flex items-center justify-center shrink-0"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Show Hint if solutions enabled */}
                    {showCheatMode && (
                      <div className="flex items-center gap-2 text-xs text-blue-800 font-mono bg-blue-50 p-2.5 rounded-sm border border-blue-100">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        <span>Լուծում՝ <strong className="text-blue-900 uppercase tracking-widest font-bold">{selectedClue.answer}</strong></span>
                      </div>
                    )}
                  </div>

                  {/* Grammar Analysis & Conjugation tables block (ONLY shown after submit) */}
                  {checkedClues[selectedClue.number] ? (
                    <div className="space-y-6 pt-2 border-t border-slate-100">
                      {/* Grammar Analysis Block */}
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col">
                        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/50">
                          <div className="flex items-center gap-2">
                            <div className="w-1 h-4 bg-blue-600"></div>
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Análisis Gramatical</h3>
                          </div>
                        </div>

                        <p className="text-sm text-slate-600 leading-relaxed font-sans font-normal">
                          {selectedClue.explanation.split('**').map((part, i) => (
                            i % 2 === 1 ? <strong key={i} className="text-slate-900 font-bold">{part}</strong> : part
                          ))}
                        </p>
                      </div>

                      {/* Parámeto Presente Paradigm conjugation tables */}
                      <div className="border-t border-slate-100 pt-4">
                        <h4 className="text-[11px] font-bold uppercase text-slate-400 mb-3 tracking-widest">Ներկա ժամանակի խոնարհում (Presente)</h4>
                        <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                          
                          <div className={`p-2 rounded-sm border flex justify-between items-center ${selectedClue.pronoun === 'yo' ? 'bg-blue-100/50 border-blue-400 text-blue-900 font-bold shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'}`}>
                            <span className="font-mono text-slate-400">yo</span>
                            <span className="font-semibold uppercase tracking-wider">{selectedClue.conjugations.yo}</span>
                          </div>

                          <div className={`p-2 rounded-sm border flex justify-between items-center ${selectedClue.pronoun === 'nosotros' ? 'bg-blue-100/50 border-blue-400 text-blue-900 font-bold shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'}`}>
                            <span className="font-mono text-slate-400">nosotros</span>
                            <span className="font-semibold uppercase tracking-wider">{selectedClue.conjugations.nosotros}</span>
                          </div>

                          <div className={`p-2 rounded-sm border flex justify-between items-center ${selectedClue.pronoun === 'tú' ? 'bg-blue-100/50 border-blue-400 text-blue-900 font-bold shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'}`}>
                            <span className="font-mono text-slate-400">tú</span>
                            <span className="font-semibold uppercase tracking-wider">{selectedClue.conjugations.tú}</span>
                          </div>

                          <div className={`p-2 rounded-sm border flex justify-between items-center ${selectedClue.pronoun === 'vosotros' ? 'bg-blue-100/50 border-blue-400 text-blue-900 font-bold shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'}`}>
                            <span className="font-mono text-slate-400">vosotros</span>
                            <span className="font-semibold uppercase tracking-wider">{selectedClue.conjugations.vosotros}</span>
                          </div>

                          <div className={`p-2 rounded-sm border flex justify-between items-center ${['él', 'ella', 'Ud.'].includes(selectedClue.pronoun) ? 'bg-blue-100/50 border-blue-400 text-blue-900 font-bold shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'}`}>
                            <span className="font-mono text-slate-400">él/ella/Ud.</span>
                            <span className="font-semibold uppercase tracking-wider">{selectedClue.conjugations.él}</span>
                          </div>

                          <div className={`p-2 rounded-sm border flex justify-between items-center ${['ellos', 'ellas', 'Uds.'].includes(selectedClue.pronoun) ? 'bg-blue-100/50 border-blue-400 text-blue-900 font-bold shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-700 font-medium'}`}>
                            <span className="font-mono text-slate-400">ellos/ellas/Uds.</span>
                            <span className="font-semibold uppercase tracking-wider">{selectedClue.conjugations.ellos}</span>
                          </div>

                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-50 border border-dashed border-slate-200 rounded-sm p-6 text-center text-slate-450 text-xs">
                      <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <span>Գրեք և ստուգեք պատասխանը՝ քերականական բացատրությունը և խոնարհման ամբողջական աղյուսակը տեսնելու համար:</span>
                    </div>
                  )}

                </div>

              </motion.div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-sm p-8 text-center text-slate-500 shadow-sm py-12 flex flex-col items-center">
                <BookOpen className="w-12 h-12 text-slate-300 mb-3" />
                <h3 className="text-base font-semibold text-slate-700 uppercase tracking-wider">Վանդակը ընտրված չէ</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">Ընտրեք որևէ վանդակ խաղադաշտում կամ սեղմեք ստորև բերված քարտերից՝ սովորելու համար:</p>
              </div>
            )}
          </AnimatePresence>

          {/* Cheat sheet */}
          <div className="bg-white border border-slate-200 p-5 rounded-sm shadow-sm">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Իսպաներեն բայերի հուշաթերթիկ</span>
            </h4>
            <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <li>
                <strong className="text-emerald-700">• I խոնարհում (-ar)՝</strong> վերջավորություններ 
                <span className="text-slate-800 font-mono font-semibold"> -o, -as, -a, -amos, -áis, -an</span>
              </li>
              <li>
                <strong className="text-blue-700">• II խոնարհում (-er)՝</strong> վերջավորություններ 
                <span className="text-slate-800 font-mono font-semibold"> -o, -es, -e, -emos, -éis, -en</span>
              </li>
              <li>
                <strong className="text-amber-700">• III խոնարհում (-ir)՝</strong> վերջավորություններ 
                <span className="text-slate-800 font-mono font-semibold"> -o, -es, -e, -imos, -ís, -en</span>
              </li>
              <li className="pt-2 border-t border-slate-100 font-sans">
                <span className="text-blue-600 font-bold">Շեղվող բայեր (Cambio vocálico)՝</span> եզակի թվի և 3-րդ դեմքի հոգնակի թվի ձևերում արմատական ձայնավորը փոխվում է (e-ie, o-ue, e-i), սակայն <strong className="text-slate-900">nosotros/vosotros</strong> դեմքերում միշտ մնում են կանոնավոր։
              </li>
            </ul>
          </div>

        </section>

      </main>

      {/* Clues filters and full search panel */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-sm p-6 border border-slate-200 shadow-sm">
          
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-display font-bold uppercase tracking-wider text-slate-800">Բոլոր հուշումների ցանկը (27)</h2>
              <p className="text-xs text-slate-400">Սեղմեք ցանկացած քարտի վրա՝ կրոսվորդի դաշտում այն գտնելու համար</p>
            </div>

            {/* Tags Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSelectedTagFilter('all')}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-all ${
                  selectedTagFilter === 'all' 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                }`}
              >
                Բոլորը
              </button>
              <button
                onClick={() => setSelectedTagFilter('regular')}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-all ${
                  selectedTagFilter === 'regular' 
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                }`}
              >
                Կանոնավոր
              </button>
              <button
                onClick={() => setSelectedTagFilter('irregular')}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-all ${
                  selectedTagFilter === 'irregular' 
                    ? 'bg-rose-50 border-rose-300 text-rose-800' 
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                }`}
              >
                            Անկանոն
              </button>
              <button
                onClick={() => setSelectedTagFilter('regular')} // Wait, let's keep the filter action exactly right: setSelectedTagFilter('stem-change')
                onClickCapture={() => setSelectedTagFilter('stem-change')}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-all ${
                  selectedTagFilter === 'stem-change' 
                    ? 'bg-amber-50 border-amber-300 text-amber-800' 
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                }`}
              >
                Շեղվող
              </button>
            </div>

            {/* Text Search Box */}
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Որոնում ըստ անորոշ դերբայի/դեմքի..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 text-xs py-2 pl-9 pr-4 rounded-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-inner"
              />
            </div>
          </div>

          {/* Quick-list grid displaying card for each clue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredClues.map((c) => {
              const isSelected = selectedClue?.number === c.number;
              const hasAns = userAnswers[c.number]?.trim().length > 0;
              const status = checkedClues[c.number];

              return (
                <div
                  key={c.number}
                  onClick={() => {
                    setSelectedClue(c);
                    // Focus the top left coordinate of this word
                    setFocusedCell({ x: c.gridX, y: c.gridY });
                    // Scroll smooth to tutor card
                    tutorPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className={`p-4 rounded-sm border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected 
                      ? 'bg-blue-50/50 border-blue-500 shadow-sm' 
                      : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-350'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-6 h-6 rounded-sm bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 font-mono">
                      {c.number}
                    </span>
                    
                    {/* Status Badge */}
                    {status ? (
                      status.isCorrect ? (
                        <span className="flex items-center gap-0.5 text-[10px] text-emerald-600 font-bold font-mono">
                          <Check className="w-3 h-3" /> ՃԻՇՏ Է
                        </span>
                      ) : (
                        <span className="flex items-center gap-0.5 text-[10px] text-rose-600 font-bold font-mono">
                          <XCircle className="w-3 h-3" /> ՍԽԱԼ
                        </span>
                      )
                    ) : hasAns ? (
                      <span className="text-[10px] text-blue-600 font-bold font-mono">ԼՐԱՑՎԱԾ</span>
                    ) : (
                      <span className="text-[10px] text-slate-450 font-mono">ԴԱՏԱՐԿ</span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-base text-slate-800 flex flex-wrap items-baseline gap-1 leading-none uppercase tracking-wide">
                      {c.infinitive}
                      <span className="text-xs text-slate-400 font-sans font-normal lowercase italic">({c.translation})</span>
                    </h3>
                    <p className="text-xs text-slate-550 mt-2 font-mono uppercase font-bold text-[10px] tracking-wider">
                      Դեմք՝ <span className="font-semibold text-emerald-700 font-sans normal-case text-xs">{c.pronoun}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-450">
                    <span className="font-mono text-slate-400 text-[10px] uppercase tracking-wider">{c.direction === 'across' ? 'ՀՈՐԻԶՈՆԱԿԱՆ ➔' : 'ՈՒՂՂԱՀԱՅԱՑ ⬇'}</span>
                    <span className="text-blue-600 font-bold flex items-center gap-0.5 group text-[11px] uppercase tracking-wider">
                      Վերլուծություն <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>

                </div>
              );
            })}

            {filteredClues.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-400 font-sans font-medium text-sm">
                Ոչինչ չի գտնվել ձեր որոնման հարցմամբ: Փորձեք փոխել զտիչը:
              </div>
            )}
          </div>

        </div>
      </section>

      {/* Embedded Worksheet scan area for study reference */}
      <footer className="max-w-7xl mx-auto px-4 py-8 border-t border-slate-200 mt-12 text-center text-xs text-slate-400">
        <p className="mb-2">Մշակվել է հատուկ իսպաներեն բայերի խոնարհումը սովորելու համար՝ հիմնված օրիգինալ կրոսվորդի վրա:</p>
        <p className="font-mono text-slate-500">© 2026 Crucigrama de Verbos. Բոլոր իրավունքները պաշտպանված են:</p>
      </footer>

    </div>
  );
}
