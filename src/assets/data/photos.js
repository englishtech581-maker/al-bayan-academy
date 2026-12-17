// Real photos. Put image files in src/assets/images/ and list them here.
// Anything left out uses the generated course artwork instead.
//   slides:  the three home-page slides (photo + floating hashtags)
//   courses: one photo per course id (course cards and course pages)
//   pos:     which part of a photo to keep when it is cropped (CSS object-position)

const IMG = "/assets/images/";

export const PHOTOS = {
  slides: {
    islamic: { src: IMG + "quran-boy-headphones.jpg", tags: ["#Tajweed", "#Hifz", "قرآن", "#OneToOne", "عربی"] },
    english: { src: IMG + "teen-studying-laptop.jpg", tags: ["#IELTS 7+", "#SpokenEnglish", "#OLevel", "Live classes", "#Confidence"] },
    tech: { src: IMG + "boy-coding.jpg", tags: ["#Coding", "#Python", "</>", "#WebDev", "#AI"] },
  },
  intro: [IMG + "girl-online-class.jpg", IMG + "boy-reading-quran.jpg"],
  courses: {
    "quran-tajweed": IMG + "quran-boy-headphones.jpg",
    "hifz-programme": IMG + "boy-reading-quran.jpg",
    "islamic-studies": IMG + "boy-laptop-class.jpg",
    "arabic-for-kids": IMG + "girl-online-class.jpg",
    "kids-coding-robotics": IMG + "boy-coding.jpg",
    "web-development": IMG + "boy-coding.jpg",
    "ielts-prep": IMG + "teen-studying-laptop.jpg",
    "spoken-english": IMG + "teen-studying-laptop.jpg",
  },
  pos: {
    "quran-boy-headphones.jpg": "50% 40%",
    "girl-online-class.jpg": "50% 38%",
    "boy-reading-quran.jpg": "55% 45%",
    "boy-laptop-class.jpg": "30% 45%",
    "boy-coding.jpg": "50% 50%",
    "teen-studying-laptop.jpg": "60% 45%",
  },
};
