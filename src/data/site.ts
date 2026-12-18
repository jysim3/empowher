export const siteSettings = {
  nav: [
    { label: 'About us', href: '/about' },
    { label: "What's on", href: '/events' },
    { label: 'Programmes', href: '/programs' },
    { label: 'EmpowHER Women', href: '/women' },
    { label: 'Magazine', href: '/magazine' },
    { label: 'Resources', href: '/resources' },
    { label: 'Shop', href: 'https://www.empowhersydney.com/category/all-products' },
    { label: 'Sponsors', href: '/sponsors' },
    { label: 'Membership', href: '/membership' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
  ],
  defaultEventGallery: 'coffee-meetup',
  coffeeMeetup: { label: 'Coffee Meetup · last Saturday every month', href: '/programs/coffee-meetup' },
  joinUrl: '/membership',
  eventsUrl: '/events',
  magazineUrl: '/magazine',
  aboutUrl: '/about',
} as const;

export const eventGalleryOptions = [
  { value: 'coffee-meetup', label: "Coffee Meetup" },
  { value: 'dress-4-success', label: "Dress 4 Success" },
  { value: 'wellness-expo', label: "Empowering Wellness Expo" },
  { value: 'r-u-ok-day-sydney', label: "R U OK? Day Sydney" },
  { value: 'r-u-ok-day-hong-kong', label: "R U OK? Day Hong Kong" },
  { value: 'small-business-showcase', label: "Small Business Showcase" },
  { value: 'womens-health-wellness-day', label: "Women's Health and Wellness Day" },
  { value: 'biggest-morning-tea', label: "Biggest Morning Tea" },
  { value: 'april-2024-event', label: "April 2024 Event" },
];
