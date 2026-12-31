import { Injectable } from '@angular/core';

export interface ChapterItem {
  no: number;
  marathiNo: string;
  label: string;
  title: string;
  theme: string;
  image: string;
  keywords: string;
}

export interface KandItem {
  no: number;
  marathiNo: string;
  title: string;
  subtitle: string;
  image: string;
  keywords: string;
}

type AdhyayName = {
  [key: number]: string;
};

@Injectable({
  providedIn: 'root'
})
export class DataService {

  constructor() { }

  readonly adhyayList: ChapterItem[] = [
    {
      no: 1,
      marathiNo: '०१',
      label: 'अध्याय पहिला',
      title: 'अर्जुनविषादयोग',
      theme: 'कुरुक्षेत्रावरील संभ्रम व संवाद',
      image: 'assets/art/adhyay-01.jpg',
      keywords: '1 01 pahila arjun vishad yoga kurukshetra dilemma sorrow'
    },
    {
      no: 2,
      marathiNo: '०२',
      label: 'अध्याय दुसरा',
      title: 'सांख्ययोग',
      theme: 'अमर आत्मा व स्थितप्रज्ञता',
      image: 'assets/art/adhyay-02.jpg',
      keywords: '2 02 dusra sankhya yoga atma soul sthitaprajna karmanye'
    },
    {
      no: 3,
      marathiNo: '०३',
      label: 'अध्याय तिसरा',
      title: 'कर्मयोग',
      theme: 'निष्काम कर्म व कर्तव्यधर्म',
      image: 'assets/art/adhyay-03.jpg',
      keywords: '3 03 tisra karma yoga action duty nishkam'
    },
    {
      no: 4,
      marathiNo: '०४',
      label: 'अध्याय चौथा',
      title: 'ज्ञानकर्मसंन्यासयोग',
      theme: 'अवतारकार्य व ज्ञानयज्ञ',
      image: 'assets/adhyay4.jpg',
      keywords: '4 04 chautha jnana gyan karma sanyasa yajna avatar yada yada'
    },
    {
      no: 5,
      marathiNo: '०५',
      label: 'अध्याय पाचवा',
      title: 'कर्मसंन्यासयोग',
      theme: 'कमलपत्रासम अनासक्त जीवन',
      image: 'assets/art/adhyay-05.jpg',
      keywords: '5 05 pachva karma sanyasa detachment lotus renunciation'
    },
    {
      no: 6,
      marathiNo: '०६',
      label: 'अध्याय सहावा',
      title: 'आत्मसंयमयोग',
      theme: 'ध्यानयोग व मनाचा संयम',
      image: 'assets/art/adhyay-06.jpg',
      keywords: '6 06 sahava atmasamyama dhyana meditation mind control'
    },
    {
      no: 7,
      marathiNo: '०७',
      label: 'अध्याय सातवा',
      title: 'ज्ञानविज्ञानयोग',
      theme: 'सूत्रातील मण्यांप्रमाणे ईश्वरी अस्तित्व',
      image: 'assets/art/adhyay-07.jpg',
      keywords: '7 07 satva jnana vijnana knowledge wisdom prakriti'
    },
    {
      no: 8,
      marathiNo: '०८',
      label: 'अध्याय आठवा',
      title: 'अक्षरब्रह्मयोग',
      theme: 'अविनाशी ब्रह्म व अंतिम स्मरण',
      image: 'assets/art/adhyay-08.jpg',
      keywords: '8 08 athva akshara brahma eternal imperishable om'
    },
    {
      no: 9,
      marathiNo: '०९',
      label: 'अध्याय नववा',
      title: 'राजविद्याराजगुह्ययोग',
      theme: 'पत्रं पुष्पं फलं तोयं — प्रेमभक्ती',
      image: 'assets/art/adhyay-09.jpg',
      keywords: '9 09 navva rajavidya rajaguhya royal secret patram pushpam devotion'
    },
    {
      no: 10,
      marathiNo: '१०',
      label: 'अध्याय दहावा',
      title: 'विभूतियोग',
      theme: 'सृष्टीतील दिव्य ईश्वरी विभूती',
      image: 'assets/art/adhyay-10.jpg',
      keywords: '10 dahava vibhuti divine glories himalaya ganga'
    },
    {
      no: 11,
      marathiNo: '११',
      label: 'अध्याय अकरावा',
      title: 'विश्वरूपदर्शनयोग',
      theme: 'अनंत विराट विश्वरूपाचे दर्शन',
      image: 'assets/adhyay11.jpg',
      keywords: '11 akrava vishwarupa darshan cosmic form virat'
    },
    {
      no: 12,
      marathiNo: '१२',
      label: 'अध्याय बारावा',
      title: 'भक्तियोग',
      theme: 'अनन्य प्रेम व भक्ताची लक्षणे',
      image: 'assets/adhyay12.jpg',
      keywords: '12 barava bhakti yoga devotion love prem'
    },
    {
      no: 13,
      marathiNo: '१३',
      label: 'अध्याय तेरावा',
      title: 'क्षेत्रक्षत्रज्ञविभागयोग',
      theme: 'क्षेत्र (प्रकृती) आणि क्षेत्रज्ञ (साक्षी)',
      image: 'assets/art/adhyay-13.jpg',
      keywords: '13 terava kshetra kshetrajna field knower witness'
    },
    {
      no: 14,
      marathiNo: '१४',
      label: 'अध्याय चौदावा',
      title: 'गुणत्रयविभागयोग',
      theme: 'सत्त्व, रज, तम व गुणातीत अवस्था',
      image: 'assets/adhyay14.jpg',
      keywords: '14 chaudava gunatraya sattva rajas tamas three gunas'
    },
    {
      no: 15,
      marathiNo: '१५',
      label: 'अध्याय पंधरावा',
      title: 'पुरुषोत्तमयोग',
      theme: 'संसाररूपी अश्वत्थ वृक्ष व पुरुषोत्तम',
      image: 'assets/adhyay15.jpg',
      keywords: '15 pandharava purushottama ashvattha tree supreme person'
    },
    {
      no: 16,
      marathiNo: '१६',
      label: 'अध्याय सोळावा',
      title: 'दैवासुरसंपद्विभागयोग',
      theme: 'दैवी सद्गुण व सात्त्विक आचरण',
      image: 'assets/krishna.jpg',
      keywords: '16 solava daivasura divine virtues qualities'
    },
    {
      no: 17,
      marathiNo: '१७',
      label: 'अध्याय सतरावा',
      title: 'श्रद्धात्रयविभागयोग',
      theme: 'सात्त्विक श्रद्धा, तप आणि दान',
      image: 'assets/adhyay17.jpg',
      keywords: '17 satrava shraddhatraya faith austerity charity om tat sat'
    },
    {
      no: 18,
      marathiNo: '१८',
      label: 'अध्याय अठरावा',
      title: 'मोक्षसंन्यासयोग',
      theme: 'संपूर्ण शरणागती व परम मोक्ष',
      image: 'assets/wallpaper.png',
      keywords: '18 athrava moksha sanyasa liberation surrender pasayadan पसायदान'
    }
  ];

  readonly kandList: KandItem[] = [
    {
      no: 1,
      marathiNo: '०१',
      title: 'बालकाण्ड',
      subtitle: 'प्रभू श्रीराम जन्म व बाललीला',
      image: 'assets/art/kand-01.svg',
      keywords: '1 01 balkand bal kand ram janma ayodhya sita swayamvar'
    },
    {
      no: 2,
      marathiNo: '०२',
      title: 'अयोध्याकाण्ड',
      subtitle: 'वनवास व भरत भक्ती',
      image: 'assets/art/kand-02.svg',
      keywords: '2 02 ayodhyakand ayodhya vanvas bharat paduka'
    },
    {
      no: 3,
      marathiNo: '०३',
      title: 'अरण्यकाण्ड',
      subtitle: 'पंचवटी व ऋषिदर्शन',
      image: 'assets/art/kand-03.svg',
      keywords: '3 03 aranyakand aranya panchavati shabari jatayu forest'
    },
    {
      no: 4,
      marathiNo: '०४',
      title: 'किष्किन्धाकाण्ड',
      subtitle: 'हनुमान-सुग्रीव मैत्री व पंपासरोवर',
      image: 'assets/art/kand-04.jpg',
      keywords: '4 04 kishkindhakand kishkindha hanuman sugriva pampa'
    },
    {
      no: 5,
      marathiNo: '०५',
      title: 'सुन्दरकाण्ड',
      subtitle: 'हनुमानजींची लंका यात्रा',
      image: 'assets/art/kand-05.svg',
      keywords: '5 05 sundarkand sunderkand hanuman ashok vatika lanka'
    },
    {
      no: 6,
      marathiNo: '०६',
      title: 'लंकाकाण्ड',
      subtitle: 'रामसेतू व धर्मविजय',
      image: 'assets/art/kand-06.svg',
      keywords: '6 06 lankakand lanka ram setu ravan yuddha victory'
    },
    {
      no: 7,
      marathiNo: '०७',
      title: 'उत्तरकाण्ड',
      subtitle: 'दीपोत्सव, रामराज्य व भक्तिज्ञान',
      image: 'assets/art/kand-07.svg',
      keywords: '7 07 uttarkand uttar ram rajya diwali deepavali bhakti'
    }
  ];

  adhyayName: AdhyayName = {
    1: "अध्याय पहिला - अर्जुनविषादयोग",
    2: "अध्याय दुसरा - सांख्ययोग",
    3: "अध्याय तिसरा - कर्मयोग",
    4: "अध्याय चौथा - ज्ञानकर्मसंन्यासयोग",
    5: "अध्याय पाचवा - कर्मसंन्यासयोग",
    6: "अध्याय सहावा - आत्मसंयमयोग",
    7: "अध्याय सातवा - ज्ञानविज्ञानयोग",
    8: "अध्याय आठवा - अक्षरब्रह्मयोग",
    9: "अध्याय नववा - राजविद्याराजगुह्ययोग",
    10: "अध्याय दहावा - विभूतियोग",
    11: "अध्याय अकरावा - विश्वरूपदर्शनयोग",
    12: "अध्याय बारावा - भक्तियोग",
    13: "अध्याय तेरावा - क्षेत्रक्षत्रज्ञविभागयोग",
    14: "अध्याय चौदावा - गुणत्रयविभागयोग",
    15: "अध्याय पंधरावा - पुरुषोत्तमयोग",
    16: "अध्याय सोळावा - दैवासुरसंपद्विभागयोग",
    17: "अध्याय सतरावा - श्रद्धात्रयविभागयोग",
    18: "अध्याय अठरावा - मोक्षसंन्यासयोग",
  };

  kandName: AdhyayName = {
    1: "बालकाण्ड",
    2: "अयोध्याकाण्ड",
    3: "अरण्यकाण्ड",
    4: "किष्किन्धाकाण्ड",
    5: "सुन्दरकाण्ड",
    6: "लंकाकाण्ड",
    7: "उत्तरकाण्ड "
  };

  getAdhyayMeta(adhyayNo: number): ChapterItem | undefined {
    return this.adhyayList.find((item) => item.no === adhyayNo);
  }

  getKandMeta(kandNo: number): KandItem | undefined {
    return this.kandList.find((item) => item.no === kandNo);
  }

  matchesChapter(chapter: ChapterItem, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) {
      return true;
    }
    const haystack = `${chapter.no} ${chapter.marathiNo} ${chapter.label} ${chapter.title} ${chapter.theme} ${chapter.keywords}`.toLowerCase();
    return haystack.includes(q);
  }

  matchesKand(kand: KandItem, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) {
      return true;
    }
    const haystack = `${kand.no} ${kand.marathiNo} ${kand.title} ${kand.subtitle} ${kand.keywords}`.toLowerCase();
    return haystack.includes(q);
  }
}
