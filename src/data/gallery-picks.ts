import type { ImageMetadata } from 'astro';
import coffeeMeetup from '../assets/covers/coffee-meetup.jpg';
import dress4Success from '../assets/covers/dress-4-success.jpg';
import rUOkDaySydney from '../assets/covers/r-u-ok-day-sydney.jpg';
import rUOkDayHongKong from '../assets/covers/r-u-ok-day-hong-kong.jpg';
import wellnessExpo from '../assets/covers/wellness-expo.jpg';
import smallBusinessShowcase from '../assets/covers/small-business-showcase.jpg';
import womensHealthWellnessDay from '../assets/covers/womens-health-wellness-day.jpg';
import april2024Event from '../assets/covers/april-2024-event.jpg';
import biggestMorningTea from '../assets/covers/biggest-morning-tea.jpg';

/**
 * Photos chosen by hand for each gallery: a wide cover (a larger copy kept in src/assets/covers,
 * which the Wix importer never touches) and up to three for an event's "What to expect".
 * Photos are matched by their Wix address, so re-importing a gallery cannot change the picks.
 */
export const galleryPicks: Record<string, { cover: ImageMetadata; coverAlt: string; expect: { source: string; alt: string }[] }> = {
  'coffee-meetup': {
    cover: coffeeMeetup,
    coverAlt: "A large group of women smiling together at a Coffee Meetup at Cafe Botanica",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_71c1deb34f364ea2aa1d2b6296666d53~mv2.jpg", alt: "Women standing and sitting around a long table at a Coffee Meetup" },
      { source: "https://static.wixstatic.com/media/b14d62_c4cd827e0217409a80c5841f2db65133~mv2.jpg", alt: "A full cafe of women at long tables at a Coffee Meetup" },
      { source: "https://static.wixstatic.com/media/b14d62_e813d662984b4e99af26b5af81fdf21f~mv2.jpg", alt: "Women chatting around a table by the cafe window" },
    ],
  },
  'dress-4-success': {
    cover: dress4Success,
    coverAlt: "A room full of women listening and laughing at Dress 4 Success",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_a334c741d7ca4a46942d6d7db3abe67a~mv2.jpg", alt: "Two women hugging while another smiles beside them" },
      { source: "https://static.wixstatic.com/media/b14d62_29a3196873624ddd8ee26ae9360e6723~mv2.jpg", alt: "Three women in conversation on a panel, one speaking into a microphone" },
      { source: "https://static.wixstatic.com/media/b14d62_1791031150314339ac5849185e05de61~mv2.jpg", alt: "A make-up artist doing a woman's make-up" },
    ],
  },
  'r-u-ok-day-sydney': {
    cover: rUOkDaySydney,
    coverAlt: "A crowd of women in yellow raising their hands together outdoors on R U OK? Day",
    expect: [
      { source: "https://static.wixstatic.com/media/ff08ea_cdc4eda3bdc24040a831cec65126b350~mv2.jpg", alt: "A group of women posing with an R U OK? photo frame" },
      { source: "https://static.wixstatic.com/media/b14d62_fb6eabd3716142908c3865a9709c8c18~mv2.jpg", alt: "A smiling woman serving colourful macarons" },
      { source: "https://static.wixstatic.com/media/b14d62_391088d2124742339e8b34b961e40243~mv2.jpg", alt: "Two women working together at a craft table" },
    ],
  },
  'r-u-ok-day-hong-kong': {
    cover: rUOkDayHongKong,
    coverAlt: "An audience listening to a talk in front of a screen reading \"It's okay to not be okay\"",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_95a26b2388e446ffa41170b9f99c045e~mv2.jpg", alt: "A speaker in front of a screen reading \"It's okay to not be okay\"" },
      { source: "https://static.wixstatic.com/media/b14d62_067cf8bccd4a4a2ba8bdd2cf2ea42a29~mv2.jpg", alt: "Two women speaking into microphones" },
      { source: "https://static.wixstatic.com/media/b14d62_87d7261f66614c6ebf28bcf70db1904b~mv2.jpg", alt: "A speaker holding a microphone" },
    ],
  },
  'wellness-expo': {
    cover: wellnessExpo,
    coverAlt: "The EmpowHER team together in front of the Empowering Wellness Expo banner",
    expect: [
      { source: "https://static.wixstatic.com/media/ff08ea_8155f1a8caa34adba58368124d5d1918~mv2.jpg", alt: "A smiling stallholder at the Wellness Expo" },
      { source: "https://static.wixstatic.com/media/ff08ea_a76f8c95ad6149a688529e55c63db75e~mv2.jpg", alt: "Two women holding a certificate and smiling" },
      { source: "https://static.wixstatic.com/media/ff08ea_2c5e36b6425c46299fbe14f193707abf~mv2.jpg", alt: "An instructor leading an exercise class with resistance bands" },
    ],
  },
  'small-business-showcase': {
    cover: smallBusinessShowcase,
    coverAlt: "A room of women raising their hands at the Small Business Showcase",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_c820a2e23a414646b5be05a3ebac0b99~mv2.jpeg", alt: "A group of women cheering on the stairs" },
      { source: "https://static.wixstatic.com/media/b14d62_8d1fe1e49070490484f6731a07588f43~mv2.jpg", alt: "Two women talking and laughing at a cafe table" },
      { source: "https://static.wixstatic.com/media/b14d62_a50161e665e446d392e65d43357408c8~mv2.jpg", alt: "A speaker presenting at a lectern" },
    ],
  },
  'womens-health-wellness-day': {
    cover: womensHealthWellnessDay,
    coverAlt: "Women doing an outdoor exercise class with sticks in a plaza",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_5439c27a69374cffa250cc6cba2b57ed~mv2.jpg", alt: "Two women welcoming guests at the registration table" },
      { source: "https://static.wixstatic.com/media/b14d62_85e07c302e3748c99e243e799cb12cf8~mv2.jpg", alt: "A woman speaking into a microphone in a cafe" },
      { source: "https://static.wixstatic.com/media/b14d62_804e366d3e614fac89203a7b1171d124~mv2.jpg", alt: "Women seated in a cafe listening to a talk" },
    ],
  },
  'april-2024-event': {
    cover: april2024Event,
    coverAlt: "Women seated in rows listening to a speaker in a boutique",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_d5c85317c1d2495cb8b38cd74ca5eb23~mv2.jpg", alt: "A woman speaking to a seated audience" },
      { source: "https://static.wixstatic.com/media/b14d62_2525df45ecf64dcb9a0ec0129f4c0aa4~mv2.jpg", alt: "A display table with gifts and clothing" },
    ],
  },
  'biggest-morning-tea': {
    cover: biggestMorningTea,
    coverAlt: "A table of cakes and treats set out for the Biggest Morning Tea",
    expect: [
      { source: "https://static.wixstatic.com/media/b14d62_edb85c1a67d04e9e96541fc858f332b5~mv2.jpg", alt: "Gift baskets and prizes on a table" },
    ],
  },
};
