// Silabus murojaah TK Bintang Islamic (surah, do'a, hadist) dan bacaan serta praktek shalat.
// Do'a dan hadist disalin apa adanya dari lembar silabus sekolah (ejaan Latin versi sekolah).
// Untuk mengubah teks, cukup edit di file ini.

export type HCat = "surah" | "doa" | "hadist" | "shalat";
export type Pose = "berdiri" | "takbir" | "sedekap" | "ruku" | "iktidal" | "sujud" | "duduk" | "tahiyat" | "salam";

export type HItem = {
  id: string;
  cat: HCat;
  /** Nomor di lembar silabus (nomor 11 memang tidak ada di lembar). */
  no?: number;
  title: string;
  /** Bacaan dalam huruf Latin. Kosong = teks belum dimasukkan, cukup pakai rekaman suara. */
  latin?: string;
  arti?: string;
  ayat?: number;
  pose?: Pose;
  /** Teks yang dibacakan suara mesin dan kunci rekaman contoh. */
  say: string;
};

const it = (x: Omit<HItem, "say"> & { say?: string }): HItem => ({ ...x, say: x.say ?? x.latin ?? x.title });

/* ---------- Al-Fatihah dan surah pendek yang dipakai dalam shalat ---------- */
const FATIHAH =
  "Bismillaahir rahmaanir rahiim. Alhamdu lillaahi rabbil 'aalamiin. Ar-rahmaanir rahiim. Maaliki yaumid diin. Iyyaaka na'budu wa iyyaaka nasta'iin. Ihdinash shiraathal mustaqiim. Shiraathal ladziina an'amta 'alaihim ghairil maghdhuubi 'alaihim wa ladh dhaalliin. Aamiin.";
const FATIHAH_ARTI =
  "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah, Tuhan semesta alam. Yang Maha Pengasih, Maha Penyayang. Pemilik hari pembalasan. Hanya kepada-Mu kami menyembah dan hanya kepada-Mu kami memohon pertolongan. Tunjukilah kami jalan yang lurus, yaitu jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat.";

type SurahRow = [no: number, nama: string, ayat: number, latin?: string, arti?: string];
const SURAH_ROWS: SurahRow[] = [
  [1, "Al-Fatihah", 7, FATIHAH, FATIHAH_ARTI],
  [2, "An-Naas", 6,
    "Qul a'uudzu birabbin naas. Malikin naas. Ilaahin naas. Min syarril waswaasil khannaas. Alladzii yuwaswisu fii shuduurin naas. Minal jinnati wan naas.",
    "Katakanlah, aku berlindung kepada Tuhannya manusia, Raja manusia, sembahan manusia, dari kejahatan bisikan setan yang bersembunyi, yang membisikkan kejahatan ke dalam dada manusia, dari golongan jin dan manusia."],
  [3, "Al-Falaq", 5,
    "Qul a'uudzu birabbil falaq. Min syarri maa khalaq. Wa min syarri ghaasiqin idzaa waqab. Wa min syarrin naffaatsaati fil 'uqad. Wa min syarri haasidin idzaa hasad.",
    "Katakanlah, aku berlindung kepada Tuhan yang menguasai subuh, dari kejahatan makhluk-Nya, dari kejahatan malam apabila telah gelap gulita, dari kejahatan penyihir yang meniup pada buhul-buhul, dan dari kejahatan orang yang dengki apabila ia dengki."],
  [4, "Al-Ikhlas", 4,
    "Qul huwallaahu ahad. Allaahush shamad. Lam yalid wa lam yuulad. Wa lam yakul lahuu kufuwan ahad.",
    "Katakanlah, Dialah Allah Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu pun yang setara dengan Dia."],
  [5, "Al-Lahab", 5],
  [6, "An-Nashr", 3],
  [7, "Al-Kafirun", 6],
  [8, "Al-Kautsar", 3,
    "Innaa a'thainaakal kautsar. Fashalli lirabbika wanhar. Inna syaani-aka huwal abtar.",
    "Sungguh, Kami telah memberimu nikmat yang banyak. Maka laksanakanlah shalat karena Tuhanmu, dan berkurbanlah. Sungguh, orang yang membencimu dialah yang terputus."],
  [9, "Al-Maun", 7],
  [10, "Al-Quraisy", 4],
  [12, "Al-Fiil", 5],
  [13, "Al-Humazah", 9],
  [14, "Al-Ashr", 3],
  [15, "At-Takasur", 8],
  [16, "Al-Qoriah", 11],
  [17, "Al-Adiyat", 11],
  [18, "Az-Zalzalah", 8],
  [19, "Al-Bayyinah", 8],
  [20, "Al-Qodar", 5],
  [21, "Al-Alaq", 19],
  [22, "At-Tiin", 8],
  [23, "Al-Insyirah", 8],
  [24, "Ad-Dhuha", 11],
  [25, "Ayat Kursi", 1],
];
export const SURAH: HItem[] = SURAH_ROWS.map(([no, nama, ayat, latin, arti]) =>
  it({ id: `s${String(no).padStart(2, "0")}`, cat: "surah", no, title: `Surah ${nama}`.replace("Surah Ayat Kursi", "Ayat Kursi"), ayat, latin, arti, say: latin ?? `${nama}` }),
);

/* ---------- Do'a harian (urutan sesuai lembar) ---------- */
const DOA_ROWS: [number, string, string][] = [
  [1, "Basmallah", "Bismillahirohmanirohim"],
  [2, "Alhamdulillah", "Alhamdulillahirobbil a'lamin"],
  [3, "Do'a sebelum belajar", "Robbi shorli sodri waya sirli amri wahlul uqdatam milisani yafqouqouli, robbi dzidni ilma warzuqni fahman"],
  [4, "Do'a sesudah belajar (penutup majelis)", "Subhanaka allahumma wabihamdika asyhadu aa la ha illa anta astagfiruka wa atubu ilaihi"],
  [5, "Do'a sebelum makan", "Allahumma baarik lanaa fii maa rozaqtanaa wa qinaa 'adzaaban naar"],
  [6, "Do'a sesudah makan", "Alhamdulillaahilladzi ath'amanaa wa saqoonaa wa ja'alanaa minal muslimiin"],
  [7, "Do'a sebelum tidur", "Bismika allahumma ahya wa bismika amut"],
  [8, "Do'a bangun tidur", "Alhamdullihilladzi ahyaanaa ba'damaa amaatanaa wa ilaihin nusyuur."],
  [9, "Do'a ayah ibu", "Robbi firli waliwa lidayya warhamhuma kamaa robbaya nii soghiro"],
  [10, "Do'a kebaikan dunia akhirat", "Robbana atina fiddunya hasanah wa fil aa khiroti hasanah waqinaa azaa banner"],
  [12, "Do'a masuk kamar mandi", "Allahumma innii a'uudzubika minal khubutsi wal khabaa-its"],
  [13, "Do'a keluar kamar mandi", "Alhamdulillaahiladzii adzhaba 'annil adzaa wa 'afanii"],
  [14, "Do'a keluar rumah", "Bismillahi tawakkaltu alaloohi laa haula wa laa quwwata illaa billaah"],
  [15, "Do'a masuk rumah", "Allahumma innii as-aluka khoirol mauliji wa khoirol makhroji. Bismillahi walajnaa wa bismillahi khorojnaa wa 'alallahi robbana tawakkalna"],
  [16, "Do'a naik kendaraan", "Subhaanalladzi sakhkhorolanaa haadzaa wamaa kunnaa lahuu mukriniin, wa innaa ilaa robbinaa lamunqolibuun"],
  [17, "Do'a berpakaian", "Allahumma inni as-aluka min khoiri wa khoiro maa huwa lahu, wa a'uudzubika min syarrihi wa syarri maa huwa lahu"],
  [18, "Do'a bercermin", "Allahumma kamaa hassanta kholqii fahassin khuluqii"],
  [19, "Do'a masuk masjid", "Allahumma tahlii abwaa ba rohmatik"],
  [20, "Do'a keluar masjid", "Allahumma innii as aluka min fadlikaa"],
  [21, "Do'a sesudah azan", "Allahumma robba haadzihidda' watittaammah, wash sholaatil qoo-imah, aati muhammadanil wab-ashu maqoomam mahmudanilladzi wa'adtha, innaka laa tuhliful mii'aad"],
  [22, "Do'a niat berpuasa", "Nawaitu shouma ghodin 'an adaa-I fardhi syahri romadhoona haadzihis sanati lillaahita'aala"],
  [23, "Do'a berbuka puasa", "Allahumma laka shumtu wabika aamantu wa'alaa rizqika afthortu birrohmatika yaa arhamar roohimin"],
];
export const DOA: HItem[] = DOA_ROWS.map(([no, title, latin]) => it({ id: `d${String(no).padStart(2, "0")}`, cat: "doa", no, title, latin }));

/* ---------- Hadist ---------- */
const HADIST_ROWS: [string, string, string][] = [
  ["Larangan marah", "Laa taghdab walakal jannah", "Janganlah marah bagimu surga"],
  ["Niat", "Innama'al a'malu binniat", "Sesungguhnya segala sesuatu tergantung niatnya"],
  ["Malu", "Al haya'u minal iman", "Malu itu sebagian dari iman"],
  ["Sabar", "Man shabaro zhafiro", "Barang siapa yang bersabar beruntunglah dia"],
  ["Senyum", "Tabassamuka fii wajhi akhika shadaqoh", "Senyummu di depan saudaramu adalah sedekah"],
  ["Memberi hadiah", "Tahabbu tahaddu", "Salinglah memberi hadiah maka kamu akan saling menyayangi"],
  ["Kebersihan", "Annazho fatu minal iman", "Kebersihan itu sebagian dari iman"],
  ["Saling menyayangi", "Man laa yarham laa yurham", "Barang siapa yang tidak menyayangi maka tidak akan disayangi"],
  ["Bersungguh-sungguh", "Man jadda wa jadda", "Barang siapa yang bersungguh-sungguh maka ia akan mendapatkannya"],
  ["Berkata baik", "Kul khairon auliyasmut", "Berkata baik atau diam"],
  ["Menuntut ilmu", "Utlubul ilmi minal mahdi ilal ladzi", "Tuntutlah ilmu dari lahir sampai liang kubur"],
  ["Sebaik-baiknya manusia", "Khairunnas anfahum linnas", "Sebaik-baiknya manusia adalah bermanfaat bagi manusia lainnya"],
  ["Keindahan", "Innaalaha jamilun yuhibul jamala", "Sesungguhnya Allah itu indah dan mencintai keindahan"],
  ["Silahturahmi", "Ittaqullahu wa siluu arhaamakum", "Bertaqwalah kepada Allah dan saling bersilahturahmi"],
  ["Berbuat kebaikan", "Kullu ma'rufatin shadaqoh", "Setiap kebaikan adalah sedekah"],
  ["Surga di bawah kaki ibu", "Al jannatu tahta aqdamil ummahat", "Surga itu di bawah telapak kaki ibu"],
  ["Shalat tiang agama", "Assolatu imadduddin", "Sholat itu tiang agama"],
  ["Sebaik-baiknya iman", "Afdholul imaanias sobru wassamaahaah", "Sebaik-baik iman adalah sabar dan memaafkan"],
  // Di lembar, arti baris ini tertulis sama dengan "Setiap kebaikan adalah sedekah" (salah salin); diganti arti yang benar.
  ["Memuliakan tamu", "Man kaanayu'minubillaahi walyaumil akhiri falyurimdhaifahu", "Barang siapa beriman kepada Allah dan hari akhir, hendaklah memuliakan tamunya"],
];
export const HADIST: HItem[] = HADIST_ROWS.map(([title, latin, arti], i) =>
  it({ id: `h${String(i + 1).padStart(2, "0")}`, cat: "hadist", no: i + 1, title, latin, arti }),
);

/* ---------- Bacaan shalat ---------- */
const NIAT = (fardhu: string, rakaat: string) =>
  `Ushalli fardha${fardhu} ${rakaat} mustaqbilal qiblati adaa-an lillaahi ta'aalaa`;
const niatItem = (id: string, nama: string, fardhu: string, rakaat: string, rakaatArti: string) =>
  it({
    id, cat: "shalat", title: `Niat shalat ${nama}`, pose: "berdiri",
    latin: NIAT(fardhu, rakaat),
    arti: `Aku berniat shalat fardhu ${nama} ${rakaatArti} menghadap kiblat karena Allah Ta'ala`,
  });

export const SHALAT: HItem[] = [
  niatItem("sh-niat-subuh", "Subuh", "sh shubhi", "rak'ataini", "dua rakaat"),
  niatItem("sh-niat-zuhur", "Zuhur", "zh zhuhri", "arba'a raka'aatin", "empat rakaat"),
  niatItem("sh-niat-asar", "Asar", "l 'ashri", "arba'a raka'aatin", "empat rakaat"),
  niatItem("sh-niat-maghrib", "Maghrib", "l maghribi", "tsalaatsa raka'aatin", "tiga rakaat"),
  niatItem("sh-niat-isya", "Isya", "l 'isyaa-i", "arba'a raka'aatin", "empat rakaat"),
  it({ id: "sh-takbir", cat: "shalat", title: "Takbiratul ihram", pose: "takbir", latin: "Allaahu akbar", arti: "Allah Maha Besar" }),
  it({
    id: "sh-iftitah", cat: "shalat", title: "Do'a iftitah", pose: "sedekap",
    latin: "Allaahu akbar kabiiraw walhamdu lillaahi katsiiraw wa subhaanallaahi bukrataw wa ashiilaa. Innii wajjahtu wajhiya lilladzii fatharas samaawaati wal ardha haniifam muslimaw wa maa ana minal musyrikiin. Inna shalaatii wa nusukii wa mahyaaya wa mamaatii lillaahi rabbil 'aalamiin. Laa syariika lahuu wa bidzaalika umirtu wa ana minal muslimiin.",
    arti: "Allah Maha Besar dengan sebesar-besarnya, segala puji bagi Allah dengan pujian yang banyak, Maha Suci Allah pagi dan petang. Aku hadapkan wajahku kepada Allah yang menciptakan langit dan bumi dengan lurus dan berserah diri, dan aku bukan termasuk orang musyrik. Sesungguhnya shalatku, ibadahku, hidupku dan matiku hanya untuk Allah, Tuhan semesta alam. Tidak ada sekutu bagi-Nya. Demikianlah aku diperintahkan, dan aku termasuk orang muslim.",
  }),
  it({ id: "sh-fatihah", cat: "shalat", title: "Surah Al-Fatihah", pose: "sedekap", latin: FATIHAH, arti: FATIHAH_ARTI }),
  it({ id: "sh-ruku", cat: "shalat", title: "Bacaan ruku'", pose: "ruku", latin: "Subhaana rabbiyal 'azhiimi wa bihamdih", arti: "Maha Suci Tuhanku Yang Maha Agung dan dengan memuji-Nya (dibaca 3 kali)" }),
  it({ id: "sh-iktidal", cat: "shalat", title: "Bacaan i'tidal", pose: "iktidal", latin: "Sami'allaahu liman hamidah. Rabbanaa lakal hamdu", arti: "Allah mendengar orang yang memuji-Nya. Wahai Tuhan kami, bagi-Mu segala puji" }),
  it({ id: "sh-sujud", cat: "shalat", title: "Bacaan sujud", pose: "sujud", latin: "Subhaana rabbiyal a'laa wa bihamdih", arti: "Maha Suci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya (dibaca 3 kali)" }),
  it({
    id: "sh-duduk", cat: "shalat", title: "Duduk di antara dua sujud", pose: "duduk",
    latin: "Rabbighfirlii warhamnii wajburnii warfa'nii warzuqnii wahdinii wa 'aafinii wa'fu 'annii",
    arti: "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku",
  }),
  it({
    id: "sh-tahiyat", cat: "shalat", title: "Tahiyat (duduk tasyahud)", pose: "tahiyat",
    latin: "At-tahiyyaatul mubaarakaatush shalawaatuth thayyibaatu lillaah. Assalaamu 'alaika ayyuhan nabiyyu wa rahmatullaahi wa barakaatuh. Assalaamu 'alainaa wa 'alaa 'ibaadillaahish shaalihiin. Asyhadu allaa ilaaha illallaah, wa asyhadu anna muhammadan 'abduhuu wa rasuuluh.",
    arti: "Segala penghormatan, keberkahan, shalawat dan kebaikan hanya milik Allah. Semoga keselamatan, rahmat Allah dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tidak ada tuhan selain Allah, dan aku bersaksi bahwa Muhammad adalah hamba dan utusan-Nya.",
  }),
  it({ id: "sh-shalawat", cat: "shalat", title: "Shalawat (tahiyat akhir)", pose: "tahiyat", latin: "Allaahumma shalli 'alaa Muhammad wa 'alaa aali Muhammad", arti: "Ya Allah, limpahkanlah rahmat kepada Nabi Muhammad dan keluarga Nabi Muhammad" }),
  it({ id: "sh-salam", cat: "shalat", title: "Salam", pose: "salam", latin: "Assalaamu'alaikum warahmatullaah", arti: "Semoga keselamatan dan rahmat Allah tercurah kepada kalian (menoleh ke kanan, lalu ke kiri)" }),
];

export const ALL_ITEMS: HItem[] = [...SURAH, ...DOA, ...HADIST, ...SHALAT];
export const itemById = (id: string) => ALL_ITEMS.find((x) => x.id === id);
export const itemsOf = (cat: HCat) => ALL_ITEMS.filter((x) => x.cat === cat);

export const CATS: { id: HCat; icon: string; label: string; bg: string; hint: string }[] = [
  { id: "surah", icon: "📖", label: "Surah", bg: "bg-mint", hint: "Surah pendek dan Ayat Kursi" },
  { id: "doa", icon: "🤲", label: "Do'a harian", bg: "bg-peach", hint: "Sebelum makan, tidur, belajar, dan lainnya" },
  { id: "hadist", icon: "💬", label: "Hadist", bg: "bg-sky", hint: "Hadist pendek tentang akhlak" },
  { id: "shalat", icon: "🕌", label: "Shalat", bg: "bg-lilac", hint: "Bacaan, praktek, dan permainan gerakan" },
];

/* ---------- Praktek shalat ---------- */
export type PStep = {
  pose: Pose;
  /** Judul langkah, misalnya "Rakaat 1 · Ruku'". */
  title: string;
  /** Petunjuk yang dibacakan untuk anak. */
  guide: string;
  /** Bacaan pada langkah ini (id item). */
  item?: string;
};

/** Urutan gerakan satu rakaat sampai sujud kedua, dipakai untuk rakaat pertama dan kedua. */
const rakaat = (n: 1 | 2): PStep[] => [
  ...(n === 1
    ? [
        { pose: "berdiri", title: "Berdiri dan niat", guide: "Berdiri tegak menghadap kiblat. Ucapkan niat shalat Subuh di dalam hati.", item: "sh-niat-subuh" } as PStep,
        { pose: "takbir", title: "Takbiratul ihram", guide: "Angkat kedua tangan sejajar telinga, lalu ucapkan Allahu akbar.", item: "sh-takbir" } as PStep,
        { pose: "sedekap", title: "Do'a iftitah", guide: "Letakkan tangan kanan di atas tangan kiri di dada. Bacakan do'a iftitah.", item: "sh-iftitah" } as PStep,
      ]
    : [{ pose: "sedekap", title: "Berdiri rakaat kedua", guide: "Bangkit berdiri untuk rakaat kedua. Tangan kembali bersedekap di dada." } as PStep]),
  { pose: "sedekap", title: `Rakaat ${n} · Al-Fatihah`, guide: "Bacalah surah Al-Fatihah.", item: "sh-fatihah" },
  { pose: "sedekap", title: `Rakaat ${n} · Surah pendek`, guide: "Bacalah surah pendek, misalnya Al-Ikhlas.", item: "s04" },
  { pose: "ruku", title: `Rakaat ${n} · Ruku'`, guide: "Membungkuk, punggung lurus, kedua tangan di lutut. Bacakan bacaan ruku'.", item: "sh-ruku" },
  { pose: "iktidal", title: `Rakaat ${n} · I'tidal`, guide: "Bangkit berdiri tegak sambil membaca bacaan i'tidal.", item: "sh-iktidal" },
  { pose: "sujud", title: `Rakaat ${n} · Sujud pertama`, guide: "Sujud: dahi, hidung, kedua telapak tangan, lutut dan ujung kaki menyentuh lantai. Bacakan bacaan sujud.", item: "sh-sujud" },
  { pose: "duduk", title: `Rakaat ${n} · Duduk di antara dua sujud`, guide: "Duduk tegak sebentar sambil membaca do'a duduk di antara dua sujud.", item: "sh-duduk" },
  { pose: "sujud", title: `Rakaat ${n} · Sujud kedua`, guide: "Sujud sekali lagi. Bacakan bacaan sujud.", item: "sh-sujud" },
];

/** Shalat Subuh dua rakaat dari awal sampai salam. */
export const SUBUH_STEPS: PStep[] = [
  ...rakaat(1),
  ...rakaat(2),
  { pose: "tahiyat", title: "Tahiyat akhir", guide: "Duduk tahiyat. Bacakan tahiyat, lalu shalawat.", item: "sh-tahiyat" },
  { pose: "tahiyat", title: "Shalawat", guide: "Lanjutkan dengan bacaan shalawat.", item: "sh-shalawat" },
  { pose: "salam", title: "Salam ke kanan", guide: "Menoleh ke kanan sambil mengucapkan salam.", item: "sh-salam" },
  { pose: "salam", title: "Salam ke kiri", guide: "Menoleh ke kiri sambil mengucapkan salam. Shalat selesai.", item: "sh-salam" },
];

/** Urutan gerakan pokok untuk permainan "urutkan gerakan". */
export const POSE_ORDER: { pose: Pose; name: string; emoji: string }[] = [
  { pose: "takbir", name: "Takbir", emoji: "🙌" },
  { pose: "sedekap", name: "Bersedekap", emoji: "🤲" },
  { pose: "ruku", name: "Ruku'", emoji: "🙇" },
  { pose: "iktidal", name: "I'tidal", emoji: "🧍" },
  { pose: "sujud", name: "Sujud", emoji: "🛐" },
  { pose: "duduk", name: "Duduk di antara dua sujud", emoji: "🧎" },
  { pose: "tahiyat", name: "Tahiyat", emoji: "☝️" },
  { pose: "salam", name: "Salam", emoji: "👋" },
];
export const poseName = (p: Pose) => (p === "berdiri" ? "Berdiri" : (POSE_ORDER.find((x) => x.pose === p)?.name ?? p));
