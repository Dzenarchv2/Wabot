const { reply, fetchJson, pick } = require('../lib/util');

const ASMAUL_HUSNA = [
  [1, 'Ar-Rahman', 'الرحمن', 'Yang Maha Pengasih'],
  [2, 'Ar-Rahim', 'الرحيم', 'Yang Maha Penyayang'],
  [3, 'Al-Malik', 'الملك', 'Yang Maha Merajai'],
  [4, 'Al-Quddus', 'القدوس', 'Yang Maha Suci'],
  [5, 'As-Salam', 'السلام', 'Yang Maha Memberi Kesejahteraan'],
  [6, "Al-Mu'min", 'المؤمن', 'Yang Maha Memberi Keamanan'],
  [7, 'Al-Muhaymin', 'المهيمن', 'Yang Maha Pemelihara'],
  [8, 'Al-Aziz', 'العزيز', 'Yang Maha Perkasa'],
  [9, 'Al-Jabbar', 'الجبار', 'Yang Memiliki Mutlak Kegagahan'],
  [10, 'Al-Mutakabbir', 'المتكبر', 'Yang Maha Megah'],
  [11, 'Al-Khaliq', 'الخالق', 'Yang Maha Pencipta'],
  [12, 'Al-Bari', 'البارئ', 'Yang Maha Melepaskan'],
  [13, 'Al-Mushawwir', 'المصور', 'Yang Maha Membentuk Rupa'],
  [14, 'Al-Ghaffar', 'الغفار', 'Yang Maha Pengampun'],
  [15, 'Al-Qahhar', 'القهار', 'Yang Maha Memaksa'],
  [16, 'Al-Wahhab', 'الوهاب', 'Yang Maha Pemberi Karunia'],
  [17, 'Ar-Razzaq', 'الرزاق', 'Yang Maha Pemberi Rezeki'],
  [18, 'Al-Fattah', 'الفتاح', 'Yang Maha Pembuka Rahmat'],
  [19, "Al-'Alim", 'العليم', 'Yang Maha Mengetahui'],
  [20, 'Al-Qabidh', 'القابض', 'Yang Maha Menyempitkan'],
  [21, 'Al-Basith', 'الباسط', 'Yang Maha Melapangkan'],
  [22, 'Al-Khafidh', 'الخافض', 'Yang Maha Merendahkan'],
  [23, "Ar-Rafi'", 'الرافع', 'Yang Maha Meninggikan'],
  [24, "Al-Mu'izz", 'المعز', 'Yang Maha Memuliakan'],
  [25, 'Al-Mudzill', 'المذل', 'Yang Maha Menghinakan'],
  [26, "As-Sami'", 'السميع', 'Yang Maha Mendengar'],
  [27, 'Al-Bashir', 'البصير', 'Yang Maha Melihat'],
  [28, 'Al-Hakam', 'الحكم', 'Yang Maha Menetapkan'],
  [29, "Al-'Adl", 'العدل', 'Yang Maha Adil'],
  [30, 'Al-Lathif', 'اللطيف', 'Yang Maha Lembut'],
  [31, 'Al-Khabir', 'الخبير', 'Yang Maha Mengenal'],
  [32, 'Al-Halim', 'الحليم', 'Yang Maha Penyantun'],
  [33, "Al-'Azhim", 'العظيم', 'Yang Maha Agung'],
  [34, 'Al-Ghafur', 'الغفور', 'Yang Maha Pengampun'],
  [35, 'Asy-Syakur', 'الشكور', 'Yang Maha Pembalas Budi'],
  [36, "Al-'Aliyy", 'العلي', 'Yang Maha Tinggi'],
  [37, 'Al-Kabir', 'الكبير', 'Yang Maha Besar'],
  [38, 'Al-Hafizh', 'الحفيظ', 'Yang Maha Memelihara'],
  [39, 'Al-Muqit', 'المقيت', 'Yang Maha Pemberi Kecukupan'],
  [40, 'Al-Hasib', 'الحسيب', 'Yang Maha Membuat Perhitungan'],
  [41, 'Al-Jalil', 'الجليل', 'Yang Maha Luhur'],
  [42, 'Al-Karim', 'الكريم', 'Yang Maha Pemurah'],
  [43, 'Ar-Raqib', 'الرقيب', 'Yang Maha Mengawasi'],
  [44, 'Al-Mujib', 'المجيب', 'Yang Maha Mengabulkan'],
  [45, "Al-Wasi'", 'الواسع', 'Yang Maha Luas'],
  [46, 'Al-Hakim', 'الحكيم', 'Yang Maha Maka Bijaksana'],
  [47, 'Al-Wadud', 'الودود', 'Yang Maha Mengasihi'],
  [48, 'Al-Majid', 'المجيد', 'Yang Maha Mulia'],
  [49, "Al-Ba'its", 'الباعث', 'Yang Maha Membangkitkan'],
  [50, 'Asy-Syahid', 'الشهيد', 'Yang Maha Menyaksikan'],
  [51, 'Al-Haqq', 'الحق', 'Yang Maha Benar'],
  [52, 'Al-Wakil', 'الوكيل', 'Yang Maha Memelihara'],
  [53, 'Al-Qawiyy', 'القوي', 'Yang Maha Kuat'],
  [54, 'Al-Matin', 'المتين', 'Yang Maha Kokoh'],
  [55, 'Al-Waliyy', 'الولي', 'Yang Maha Melindungi'],
  [56, 'Al-Hamid', 'الحميد', 'Yang Maha Terpuji'],
  [57, 'Al-Muhshi', 'المحصي', 'Yang Maha Mengalkulasi'],
  [58, "Al-Mubdi'", 'المبدئ', 'Yang Maha Memulai'],
  [59, "Al-Mu'id", 'المعيد', 'Yang Maha Mengembalikan Kehidupan'],
  [60, 'Al-Muhyi', 'المحيي', 'Yang Maha Menghidupkan'],
  [61, 'Al-Mumit', 'المميت', 'Yang Maha Mematikan'],
  [62, 'Al-Hayy', 'الحي', 'Yang Maha Hidup'],
  [63, 'Al-Qayyum', 'القيوم', 'Yang Maha Mandiri'],
  [64, 'Al-Wajid', 'الواجد', 'Yang Maha Penemu'],
  [65, 'Al-Majid', 'الماجد', 'Yang Maha Mulia'],
  [66, 'Al-Wahid', 'الواحد', 'Yang Maha Tunggal'],
  [67, 'Al-Ahad', 'الأحد', 'Yang Maha Esa'],
  [68, 'Ash-Shamad', 'الصمد', 'Yang Maha Dibutuhkan'],
  [69, 'Al-Qadir', 'القادر', 'Yang Maha Menentukan'],
  [70, 'Al-Muqtadir', 'المقتدر', 'Yang Maha Berkuasa'],
  [71, 'Al-Muqaddim', 'المقدم', 'Yang Maha Mendahulukan'],
  [72, "Al-Mu'akhkhir", 'المؤخر', 'Yang Maha Mengakhirkan'],
  [73, 'Al-Awwal', 'الأول', 'Yang Maha Awal'],
  [74, 'Al-Akhir', 'الأخر', 'Yang Maha Akhir'],
  [75, 'Azh-Zhahir', 'الظاهر', 'Yang Maha Nyata'],
  [76, 'Al-Bathin', 'الباطن', 'Yang Maha Ghaib'],
  [77, 'Al-Wali', 'الوالي', 'Yang Maha Memerintah'],
  [78, "Al-Muta'ali", 'المتعالي', 'Yang Maha Tinggi'],
  [79, 'Al-Barr', 'البر', 'Yang Maha Penderma'],
  [80, 'At-Tawwab', 'التواب', 'Yang Maha Penerima Tobat'],
  [81, 'Al-Muntaqim', 'المنتقم', 'Yang Maha Pemberi Balasan'],
  [82, "Al-'Afuww", 'العفو', 'Yang Maha Pemaaf'],
  [83, "Ar-Ra'uf", 'الرؤوف', 'Yang Maha Pengasuh'],
  [84, 'Malikul Mulk', 'مالك الملك', 'Yang Maha Penguasa Kerajaan'],
  [85, 'Dzul Jalali wal Ikram', 'ذو الجلال والإكرام', 'Yang Maha Pemilik Kebesaran dan Kemuliaan'],
  [86, 'Al-Muqsith', 'المقسط', 'Yang Maha Pemberi Keadilan'],
  [87, "Al-Jami'", 'الجامع', 'Yang Maha Mengumpulkan'],
  [88, 'Al-Ghaniyy', 'الغني', 'Yang Maha Kaya'],
  [89, 'Al-Mughni', 'المغني', 'Yang Maha Pemberi Kekayaan'],
  [90, "Al-Mani'", 'المانع', 'Yang Maha Mencegah'],
  [91, 'Adh-Dharr', 'الضار', 'Yang Maha Penimpa Kemudharatan'],
  [92, "An-Nafi'", 'النافع', 'Yang Maha Memberi Manfaat'],
  [93, 'An-Nur', 'النور', 'Yang Maha Bercahaya'],
  [94, 'Al-Hadi', 'الهادي', 'Yang Maha Pemberi Petunjuk'],
  [95, "Al-Badi'", 'البديع', 'Yang Maha Pencipta'],
  [96, 'Al-Baqi', 'الباقي', 'Yang Maha Kekal'],
  [97, 'Al-Warits', 'الوارث', 'Yang Maha Pewaris'],
  [98, 'Ar-Rasyid', 'الرشيد', 'Yang Maha Pandai'],
  [99, 'Ash-Shabur', 'الصبور', 'Yang Maha Sabar'],
];

const DOA_HARIAN = {
  tidur: { judul: 'Doa Sebelum Tidur', arab: 'بِاسْمِكَ اللّٰهُمَّ اَحْيَا وَاَمُوْتُ', latin: 'Bismikallaahumma ahyaa wa amuut', arti: 'Dengan nama-Mu ya Allah aku hidup dan aku mati.' },
  bangun: { judul: 'Doa Bangun Tidur', arab: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ اَحْيَانَا بَعْدَ مَا اَمَاتَنَا وَاِلَيْهِ النُّشُوْرُ', latin: 'Alhamdulillaahil ladzii ahyaanaa ba’da maa amaatanaa wa ilaihin nusyuur', arti: 'Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami, dan kepada-Nya kami kembali.' },
  makan: { judul: 'Doa Sebelum Makan', arab: 'اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ', latin: 'Allaahumma baarik lanaa fiimaa rozaqtanaa wa qinaa ‘adzaaban naar', arti: 'Ya Allah berkahilah rezeki yang Engkau berikan kepada kami dan peliharalah kami dari siksa api neraka.' },
  belajar: { judul: 'Doa Sebelum Belajar', arab: 'رَبِّ زِدْنِيْ عِلْمًا وَارْزُقْنِيْ فَهْمًا', latin: 'Rabbi zidnii ‘ilman warzuqnii fahmaa', arti: 'Ya Tuhanku, tambahkanlah kepadaku ilmu dan berilah aku karunia untuk dapat memahaminya.' },
  keluar: { judul: 'Doa Keluar Rumah', arab: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ لَا حَوْلَ وَلَا قُوَّةَ اِلَّا بِاللّٰهِ', latin: 'Bismillaahi tawakkaltu ‘alallaahi laa haula wa laa quwwata illaa billaah', arti: 'Dengan menyebut nama Allah aku bertawakal kepada Allah, tiada daya dan kekuatan melainkan dengan pertolongan Allah.' },
  ortu: { judul: 'Doa untuk Kedua Orang Tua', arab: 'رَبِّ اغْفِرْ لِيْ وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِيْ صَغِيْرًا', latin: 'Rabbighfir lii wa liwaalidayya warhamhumaa kamaa rabbayaanii shaghiiraa', arti: 'Ya Tuhanku, ampunilah dosaku dan dosa kedua orang tuaku, serta kasihilah mereka sebagaimana mereka mengasihiku di waktu kecil.' },
  safar: { judul: 'Doa Naik Kendaraan / Perjalanan', arab: 'سُبْحَانَ الَّذِيْ سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهُ مُقْرِنِيْنَ وَاِنَّا اِلٰى رَبِّنَا لَمُنْقَلِبُوْنَ', latin: 'Subhaanal ladzii sakhkhara lanaa haadzaa wa maa kunnaa lahu muqriniina wa innaa ilaa rabbinaa lamunqalibuun', arti: 'Maha Suci Allah yang telah menundukkan semua ini bagi kami padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Tuhan kami.' },
};

const NIAT_SHOLAT = {
  subuh: { nama: 'Niat Sholat Subuh (2 Rakaat)', arab: 'اُصَلِّى فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالَى', latin: 'Ushalli fardhash shubhi rak’ataini mustaqbilal qiblati adaa-an lillaahi ta’aalaa', arti: 'Aku berniat sholat fardhu Subuh dua rakaat menghadap kiblat karena Allah Ta’ala.' },
  dzuhur: { nama: 'Niat Sholat Dzuhur (4 Rakaat)', arab: 'اُصَلِّى فَرْضَ الظُّهْرِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالَى', latin: 'Ushalli fardhazh zhuhri arba’a raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa', arti: 'Aku berniat sholat fardhu Dzuhur empat rakaat menghadap kiblat karena Allah Ta’ala.' },
  ashar: { nama: 'Niat Sholat Ashar (4 Rakaat)', arab: 'اُصَلِّى فَرْضَ الْعَصْرِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالَى', latin: 'Ushalli fardhal ‘ashri arba’a raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa', arti: 'Aku berniat sholat fardhu Ashar empat rakaat menghadap kiblat karena Allah Ta’ala.' },
  maghrib: { nama: 'Niat Sholat Maghrib (3 Rakaat)', arab: 'اُصَلِّى فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالَى', latin: 'Ushalli fardhal maghribi tsalaatsa raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa', arti: 'Aku berniat sholat fardhu Maghrib tiga rakaat menghadap kiblat karena Allah Ta’ala.' },
  isya: { nama: 'Niat Sholat Isya (4 Rakaat)', arab: 'اُصَلِّى فَرْضَ الْعِشَاءِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالَى', latin: 'Ushalli fardhal ‘isyaa-i arba’a raka’aatin mustaqbilal qiblati adaa-an lillaahi ta’aalaa', arti: 'Aku berniat sholat fardhu Isya empat rakaat menghadap kiblat karena Allah Ta’ala.' },
};

const KISAH_NABI = {
  adam: 'Nabi Adam AS adalah manusia pertama sekaligus nabi pertama yang diciptakan Allah SWT dari tanah. Beliau tinggal di Surga bersama Hawa sebelum diturunkan ke bumi karena memakan buah khuldi atas tipu daya Iblis, lalu bertaubat dengan penuh penyesalan hingga Allah mengampuninya.',
  nuh: 'Nabi Nuh AS berdakwah selama 950 tahun kepada kaumnya yang menyembah berhala. Atas perintah Allah SWT, beliau membuat bahtera besar. Ketika banjir bandang melanda bumi, hanya Nabi Nuh dan pengikutnya yang beriman serta sepasang hewan yang selamat.',
  ibrahim: 'Nabi Ibrahim AS dikenal sebagai Khalilullah (Kekasih Allah) dan Bapak Para Nabi. Beliau menghancurkan berhala Raja Namrud, selamat dari kobaran api atas izin Allah, serta membangun Ka’bah bersama putranya Nabi Ismail AS.',
  musa: 'Nabi Musa AS diutus membebaskan Bani Israil dari penindasan Fir’aun di Mesir. Dengan mukjizat tongkat yang dapat membelah Laut Merah atas izin Allah SWT, beliau menyelamatkan kaumnya dan menerima kitab Taurat di Bukit Sinai.',
  isa: 'Nabi Isa AS lahir dari Maryam tanpa ayah atas kekuasaan Allah SWT. Sejak bayi beliau mampu berbicara membela ibunya, diberi kitab Injil, dan dikaruniai mukjizat menyembuhkan orang sakit serta menghidupkan orang mati atas izin Allah.',
  muhammad: 'Nabi Muhammad SAW adalah nabi dan rasul terakhir (Khatamul Anbiya) yang diutus membawa rahmat bagi seluruh alam. Lahir di Mekkah pada Tahun Gajah, menerima wahyu Al-Qur’an melalui Malaikat Jibril, dan menyempurnakan akhlak umat manusia.',
};

const DZIKIR_LIST = [
  { bacaan: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ، سُبْحَانَ اللّٰهِ الْعَظِيْمِ', latin: 'Subhaanallaahi wa bihamdih, subhaanallaahil ‘azhiim', arti: 'Maha Suci Allah dan segala puji bagi-Nya, Maha Suci Allah Yang Maha Agung.', ket: 'Dua kalimat ringan di lisan, berat di timbangan amal (HR. Bukhari & Muslim).' },
  { bacaan: 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ', latin: 'Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir', arti: 'Tiada sesembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya segala kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.', ket: 'Dibaca 100x sehari setara memerdekakan 10 budak dan dihapuskan 100 keburukan.' },
  { bacaan: 'أَسْتَغْفِرُ اللّٰهَ الْعَظِيْمَ الَّذِيْ لَا إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّوْمُ وَأَتُوْبُ إِلَيْهِ', latin: 'Astaghfirullaahal ‘azhiimal ladzii laa ilaaha illaa huwal hayyul qayyuumu wa atuubu ilaih', arti: 'Aku memohon ampun kepada Allah Yang Maha Agung, tiada Tuhan selain Dia Yang Maha Hidup lagi terus-menerus mengurus makhluk-Nya, dan aku bertaubat kepada-Nya.', ket: 'Dzikir istighfar penghapus dosa.' },
  { bacaan: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ', latin: 'Laa haula wa laa quwwata illaa billaah', arti: 'Tiada daya dan tiada kekuatan kecuali dengan pertolongan Allah.', ket: 'Salah satu perbendaharaan dari surga (HR. Bukhari & Muslim).' },
];

const HADITS_PILIHAN = [
  { teks: '“Sesungguhnya setiap amal perbuatan tergantung pada niatnya, dan setiap orang akan mendapatkan sesuai dengan apa yang ia niatkan.”', perawi: 'HR. Bukhari & Muslim' },
  { teks: '“Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.”', perawi: 'HR. Ahmad & Thabrani' },
  { teks: '“Senyummu di hadapan saudaramu adalah sedekah bagimu.”', perawi: 'HR. Tirmidzi' },
  { teks: '“Barangsiapa menempuh jalan untuk mencari ilmu, maka Allah akan mudahkan baginya jalan menuju surga.”', perawi: 'HR. Muslim' },
  { teks: '“Janganlah engkau marah, maka bagimu surga.”', perawi: 'HR. Thabrani' },
  { teks: '“Kebersihan itu sebagian dari iman.”', perawi: 'HR. Muslim' },
];

module.exports = [
  {
    name: 'ayat',
    aliases: ['quran', 'surah'],
    category: 'ISLAMIC',
    execute: async (sock, msg, args) => {
      const s = parseInt(args[0]);
      const a = parseInt(args[1]);
      if (!s || !a) return reply(sock, msg, '❌ Contoh: .ayat 1 1 (Surah Al-Fatihah ayat 1)\nAtau: .ayat 2 255 (Ayat Kursi)');
      try {
        const res = await fetchJson(`https://equran.id/api/v2/surat/${s}`);
        const ayat = res?.data?.ayat?.find(x => x.nomorAyat === a);
        if (!ayat) return reply(sock, msg, '❌ Nomor surah atau ayat tidak ditemukan.');
        await reply(sock, msg, `📖 *QS. ${res.data.namaLatin} (${s}:${a})*\n\n${ayat.teksArab}\n\n_${ayat.teksLatin}_\n\n*Artinya:*\n"${ayat.teksIndonesia}"`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mengambil ayat Al-Qur’an. Coba lagi nanti.');
      }
    },
  },
  {
    name: 'asmaulhusna',
    aliases: ['asmaul'],
    category: 'ISLAMIC',
    execute: async (sock, msg, args) => {
      const n = parseInt(args[0]);
      if (n >= 1 && n <= 99) {
        const [no, latin, arab, arti] = ASMAUL_HUSNA[n - 1];
        return reply(sock, msg, `✨ *Asmaul Husna #${no}*\n\n${arab}\n*${latin}*\nArtinya: _${arti}_`);
      }
      const list = ASMAUL_HUSNA.map(([no, latin, arab, arti]) => `${no}. *${latin}* (${arab}) — ${arti}`).join('\n');
      await reply(sock, msg, `✨ *99 ASMAUL HUSNA*\n_(Ketik .asmaulhusna <1-99> untuk detail)_\n\n${list}`);
    },
  },
  {
    name: 'doa',
    category: 'ISLAMIC',
    execute: async (sock, msg, args) => {
      const k = (args[0] || '').toLowerCase();
      const item = DOA_HARIAN[k];
      if (!item) {
        return reply(sock, msg, `🤲 *Daftar Doa Harian*\nKetik *.doa <nama>*\n\nTersedia: ${Object.keys(DOA_HARIAN).map(x => `\`${x}\``).join(', ')}`);
      }
      await reply(sock, msg, `🤲 *${item.judul}*\n\n${item.arab}\n\n_${item.latin}_\n\n*Artinya:*\n"${item.arti}"`);
    },
  },
  {
    name: 'niatsholat',
    aliases: ['niat'],
    category: 'ISLAMIC',
    execute: async (sock, msg, args) => {
      const k = (args[0] || '').toLowerCase();
      const item = NIAT_SHOLAT[k];
      if (!item) {
        return reply(sock, msg, `🕌 *Niat Sholat Wajib*\nKetik *.niatsholat <waktu>*\n\nPilihan: ${Object.keys(NIAT_SHOLAT).map(x => `\`${x}\``).join(', ')}`);
      }
      await reply(sock, msg, `🕌 *${item.nama}*\n\n${item.arab}\n\n_${item.latin}_\n\n*Artinya:*\n"${item.arti}"`);
    },
  },
  {
    name: 'kisahnabi',
    aliases: ['nabi'],
    category: 'ISLAMIC',
    execute: async (sock, msg, args) => {
      const k = (args[0] || '').toLowerCase();
      const kisah = KISAH_NABI[k];
      if (!kisah) {
        return reply(sock, msg, `📜 *Kisah Singkat Nabi*\nKetik *.kisahnabi <nama>*\n\nTersedia: ${Object.keys(KISAH_NABI).map(x => `\`${x}\``).join(', ')}`);
      }
      await reply(sock, msg, `📜 *Kisah Nabi ${k[0].toUpperCase() + k.slice(1)} AS*\n\n${kisah}`);
    },
  },
  {
    name: 'dzikir',
    category: 'ISLAMIC',
    execute: async (sock, msg) => {
      const d = pick(DZIKIR_LIST);
      await reply(sock, msg, `📿 *Dzikir Harian*\n\n${d.bacaan}\n\n_${d.latin}_\n\n*Artinya:*\n"${d.arti}"\n\n💡 _${d.ket}_`);
    },
  },
  {
    name: 'hijriah',
    aliases: ['hijri'],
    category: 'ISLAMIC',
    execute: async (sock, msg) => {
      try {
        const now = new Date();
        const dd = String(now.getDate()).padStart(2, '0');
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const yyyy = now.getFullYear();
        const res = await fetchJson(`https://api.aladhan.com/v1/gToH/${dd}-${mm}-${yyyy}`);
        const h = res?.data?.hijri;
        if (!h) throw new Error('no data');
        await reply(sock, msg, `🌙 *Kalender Hijriah Hari Ini*\n\n• Tanggal Masehi: ${dd}-${mm}-${yyyy}\n• Tanggal Hijriah: *${h.day} ${h.month.en} ${h.year} H*\n• Arab: ${h.date}`);
      } catch (e) {
        const fallback = new Intl.DateTimeFormat('id-ID-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
        await reply(sock, msg, `🌙 *Kalender Hijriah Hari Ini*\n\n• *${fallback}*`);
      }
    },
  },
  {
    name: 'tahlil',
    category: 'ISLAMIC',
    execute: async (sock, msg) => {
      const teks = [
        '📿 *Bacaan Ringkas Tahlil & Doa Arwah*',
        '',
        '1. *Ila hadratin nabiyyil musthafa Muhammadin SAW... Al-Fatihah*',
        '2. *Laa ilaaha illallaah* (33x / 100x)',
        '3. *Subhaanallaahi wa bihamdihi, subhaanallaahil ‘azhiim* (33x)',
        '4. *Astaghfirullaahal ‘azhiim* (33x)',
        '5. *Allaahumma shalli ‘alaa Sayyidinaa Muhammad* (33x)',
        '6. *Doa Penutup:*\nاَللّٰهُمَّ اغْفِرْ لَهُمْ وَارْحَمْهُمْ وَعَافِهِمْ وَاعْفُ عَنْهُمْ\n_Allaahummaghfir lahum warhamhum wa ‘aafihim wa’fu ‘anhum_\n(Ya Allah, ampunilah mereka, rahmatilah mereka, sejahterakanlah mereka, dan maafkanlah kesalahan mereka).',
      ].join('\n');
      await reply(sock, msg, teks);
    },
  },
  {
    name: 'wirid',
    category: 'ISLAMIC',
    execute: async (sock, msg) => {
      const teks = [
        '🕌 *Wirid Ringkas Setelah Sholat Fardhu*',
        '',
        '1. *Astaghfirullaahal ‘azhiim* (3x)',
        '2. *Allaahumma antas salaam wa minkas salaam tabaarakta yaa dzal jalaali wal ikraam* (1x)',
        '3. Membaca *Ayat Kursi* (QS. Al-Baqarah: 255) (1x)',
        '4. *Subhaanallaah* (33x)',
        '5. *Alhamdulillaah* (33x)',
        '6. *Allaahu Akbar* (33x)',
        '7. Ditutup dengan *Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa ‘alaa kulli syai-in qadiir* (1x)',
      ].join('\n');
      await reply(sock, msg, teks);
    },
  },
  {
    name: 'hadits',
    aliases: ['hadis'],
    category: 'ISLAMIC',
    execute: async (sock, msg) => {
      const h = pick(HADITS_PILIHAN);
      await reply(sock, msg, `📚 *Hadits Pilihan*\n\n${h.teks}\n\n— *${h.perawi}*`);
    },
  },
];
