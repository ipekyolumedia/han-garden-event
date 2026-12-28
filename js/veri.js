/* HAN GARDEN: mekân verisi. Yalnızca bu dosyayı düzenlemek yeterlidir.
   KAPASİTE: mekân onayladıkça null yerine sayı yazın (ör. yemekli: 250).
   Yazılan her sayı alan şemasında ve kapasite tablosunda kendiliğinden görünür.
   null kalanlar için "mekânca teyit edilir" yazar. */
window.HAN = {
  telefon: "905425488946",
  telefonGoster: "0542 548 89 46",
  alanlar: {
    bahce: {
      ad: "Açık alan",
      kisa: "Havuz, şelale ve ağaçların arasında kır bahçesi.",
      m2: null,
      kapasite: { yemekli: null, kokteyl: null, tiyatro: null, sinif: null, u: null }
    },
    tente: {
      ad: "Akıllı tente",
      kisa: "Havuzun yanında, tente sistemiyle örtülen açık hava alanı.",
      m2: null,
      kapasite: { yemekli: null, kokteyl: null, tiyatro: null, sinif: null, u: null }
    },
    salon: {
      ad: "Kapalı salon",
      kisa: "Yağmurda ve soğuk mevsimde etkinliğin sürdüğü salon.",
      m2: null,
      kapasite: { yemekli: null, kokteyl: null, tiyatro: null, sinif: null, u: null }
    }
  }
};
