type FormOption = {
  label: string;
  other?: boolean;
};

export type FormField = {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'url' | 'date' | 'textarea' | 'file' | 'radio' | 'checkboxes' | 'checkbox';
  required?: boolean;
  options?: readonly FormOption[];
  hint?: string;
  autocomplete?: string;
  accept?: string;
};

export type SiteFormData = {
  id: string;
  action: string;
  submitLabel: string;
  intro?: readonly string[];
  enctype?: 'multipart/form-data';
  sections: readonly {
    title?: string;
    paragraphs?: readonly string[];
    groups: readonly {
      title?: string;
      fields: readonly FormField[];
    }[];
  }[];
};

function choices(...labels: string[]): FormOption[] {
  return labels.map(label => label === 'Other' || label === 'Other (please specify)'
    ? { label, other: true }
    : { label });
}

export const contactForm: SiteFormData = {
  id: 'contact',
  action: '',
  submitLabel: 'Send',
  sections: [
    {
      groups: [{
        fields: [
          { name: 'first-name', label: 'First name', type: 'text', required: true, autocomplete: 'given-name' },
          { name: 'last-name', label: 'Last name', type: 'text', autocomplete: 'family-name' },
          { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
          { name: 'message', label: 'Message', type: 'textarea', required: true },
        ],
      }],
    },
  ],
};

export const volunteerForm: SiteFormData = {
  id: 'volunteer',
  action: '',
  submitLabel: 'Submit',
  intro: [
    'At EmpowHER Sydney, our vibrant community of volunteers is at the heart of everything we do. From event logistics and community outreach to specialised mentoring and digital marketing, every volunteer plays a vital role in helping us empower, support, and elevate women across Sydney.',
    "Whether you're looking to give back, connect with inspiring peers, or build new skills in a supportive environment, we would love to have you on board.",
  ],
  sections: [
    {
      title: '1) About you',
      groups: [{
        fields: [
          { name: 'first-name', label: 'First name', type: 'text', required: true, autocomplete: 'given-name' },
          { name: 'last-name', label: 'Last name', type: 'text', required: true, autocomplete: 'family-name' },
          { name: 'gender', label: 'Gender', type: 'radio', required: true, options: choices('Female', 'Male') },
          { name: 'pronouns', label: 'Pronouns', type: 'text' },
          {
            name: 'membership-status', label: 'EmpowHER Member Status', type: 'radio', required: true,
            options: choices('EmpowHER Committee Member', 'EmpowHER Paid Member', 'Non-Member'),
          },
          {
            name: 'marital-status', label: 'Marital status', type: 'radio', required: true,
            options: choices('Single', 'Married', 'Divorced', 'Widow', 'Single Mum with Kids', 'Other'),
          },
          { name: 'date-of-birth', label: 'Date of birth', type: 'date', required: true, autocomplete: 'bday' },
          { name: 'phone', label: 'Phone number', type: 'tel', required: true, autocomplete: 'tel' },
          { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
          { name: 'residential-address', label: 'Residential address', type: 'text', autocomplete: 'street-address' },
          { name: 'suburb-region', label: 'Suburb/Region', type: 'text', required: true, autocomplete: 'address-level2' },
        ],
      }],
    },
    {
      title: '2) Alignment and Motivation',
      groups: [{
        fields: [{
          name: 'alignment', label: 'Why are you passionate about joining the EmpowHER Sydney volunteer team?',
          type: 'textarea', required: true,
        }],
      }],
    },
    {
      title: '3) Availability and Commitment',
      groups: [{
        fields: [
          {
            name: 'volunteer-role', label: 'What type of volunteer role are you looking for?',
            type: 'radio', required: true,
            options: choices(
              'Casual / Event-only (Helping out on the day of workshops/expos)',
              'Ongoing Committee support (Consistent weekly/monthly hours)',
              'Other',
            ),
          },
          {
            name: 'availability', label: 'When are you generally available? (Select all that apply)',
            type: 'checkboxes',
            options: choices('Weekdays (Daytime)', 'Weekdays (Evenings)', 'Weekends (Daytime)', 'Weekends (Evenings)', 'Other'),
          },
        ],
      }],
    },
    {
      title: '4) Areas of interest and Skills',
      groups: [{
        fields: [
          {
            name: 'interests', label: 'Which areas are you most interested in helping with? (Select all that apply)',
            type: 'checkboxes',
            options: choices(
              'Event Support: Helping out at workshops, expos, and social gatherings (e.g. registration, set-up, hosting)',
              'Marketing and Content: Social media (Instagram/LinkedIn), photography, videography, or writing for the EmpowHER Magazine',
              'Graphic Design / Photography / Videography',
              'Administration and Tech: Managing emails, member directories, or assisting with website updates',
              'Sponsorships and Outreach: Connecting with local Sydney businesses, partners, and securing sponsorships',
              'Community Engagement: Welcoming new members and fostering an inclusive, supportive environment online and offline',
              'Fundraising and Sponsorships',
              'Keynote Speaking',
              'Other',
            ),
          },
          {
            name: 'languages', label: 'What language/s do you speak?', type: 'checkboxes', required: true,
            options: choices('English', 'Mandarin', 'Cantonese', 'Italian', 'Korean', 'Mongolian', 'Other'),
          },
          {
            name: 'background',
            label: 'Tell us a bit about your professional background, skills, or any previous volunteer experience',
            type: 'textarea', required: true,
          },
        ],
      }],
    },
    {
      title: '5) Background and References',
      groups: [{
        fields: [
          {
            name: 'background-check', label: 'Do you hold a current Working with Children Check (WWCC) or Police Check?',
            type: 'radio', required: true, options: choices('No', 'N/A (Not required for the role)', 'Yes'),
          },
          {
            name: 'emergency-contact-name-and-relationship', label: 'Emergency contact name and relationship',
            type: 'text', required: true, autocomplete: 'off',
          },
          {
            name: 'emergency-contact-phone', label: 'Emergency contact phone',
            type: 'tel', required: true, autocomplete: 'section-emergency tel',
          },
          {
            name: 'networking-motivations',
            label: "What are your main motivations for attending women's networking events? (Select all that apply)",
            type: 'checkboxes',
            options: choices(
              'Make friends',
              'Meet other women',
              'Mothers groups',
              '50+ Group',
              'Connecting with like-minded professionals',
              'Gaining knowledge and insights from industry experts',
              'Building a support network',
              'Exploring career or business opportunities',
              'Social Gathering (dining, movies, day trip...)',
              'Other',
            ),
          },
        ],
      }],
    },
    {
      title: '6) Declaration and consent',
      paragraphs: [
        'By submitting this form, I agree to the terms below:',
        'I declare that the information provided in this form is true, correct, and complete to the best of my knowledge.',
        'I consent to EmpowHER Sydney collecting and handling my personal information in accordance with their Privacy Policy for the purpose of assessing my application and coordinating events.',
        'If selected, I agree to support the mission and values of EmpowHER Sydney Inc. in a respectful and inclusive manner.',
      ],
      groups: [{
        fields: [
          { name: 'agree', label: 'Yes, I agree above terms', type: 'checkbox', required: true },
          {
            name: 'photo-consent', label: 'Consent to Photos and Videos taken',
            type: 'radio', required: true, options: choices('Yes', 'No'),
          },
          { name: 'full-name', label: 'Full name', type: 'text', required: true, autocomplete: 'name' },
        ],
      }],
    },
  ],
};

export const keynoteForm: SiteFormData = {
  id: 'keynote',
  action: '',
  submitLabel: 'Submit',
  enctype: 'multipart/form-data',
  intro: [
    'At EmpowHER Sydney, we bring together dynamic leaders, innovators, and subject-matter experts to inspire, uplift, and equip women across our community.',
    'Whether your background is rooted in corporate strategy, entrepreneurship, or holistic well-being, we invite you to share your journey and insights at our upcoming events.',
  ],
  sections: [
    {
      title: '1) About you',
      groups: [
        {
          fields: [
            { name: 'first-name', label: 'First name', type: 'text', required: true, autocomplete: 'given-name' },
            { name: 'last-name', label: 'Last name', type: 'text', required: true, autocomplete: 'family-name' },
            { name: 'business-name', label: 'Business name', type: 'text', required: true, autocomplete: 'organization' },
            { name: 'business-address', label: 'Business address', type: 'text', required: true, autocomplete: 'section-business street-address' },
            { name: 'business-email', label: 'Business email', type: 'email', required: true, autocomplete: 'work email' },
            { name: 'business-phone', label: 'Business contact number', type: 'tel', required: true, autocomplete: 'work tel' },
            { name: 'business-commencement-date', label: 'Business commencement date', type: 'date', required: true },
            { name: 'abn', label: 'ABN', type: 'text', required: true },
          ],
        },
        {
          title: 'Social media and web profiles',
          fields: [
            { name: 'instagram', label: 'Instagram link', type: 'url' },
            { name: 'facebook', label: 'Facebook link', type: 'url' },
            { name: 'linkedin', label: 'LinkedIn link', type: 'url' },
            { name: 'website', label: 'Website link', type: 'url' },
            { name: 'linktree', label: 'Linktree link', type: 'url' },
          ],
        },
      ],
    },
    {
      title: '2) Speaker background',
      groups: [
        {
          fields: [
            { name: 'speaker-background', label: 'Brief speaker biography and background', type: 'textarea' },
            {
              name: 'speaker-biography', label: 'Speaker biography', type: 'textarea',
              hint: 'Short bio for promotional materials, ~100–150 words',
            },
            { name: 'headshot', label: 'Headshot photo', type: 'file', accept: 'image/*' },
            { name: 'company-logo', label: 'Company logo', type: 'file', accept: 'image/*' },
            {
              name: 'speaking-experience', label: 'Previous speaking experience / Highlights', type: 'textarea', required: true,
              hint: 'Mention notable conferences, events, or keynotes you have delivered',
            },
            {
              name: 'video-links', label: 'Video links / Recording samples', type: 'text', required: true,
              hint: 'Please provide 1–2 links to past speaking engagements, talks, or panel recordings',
            },
          ],
        },
        {
          title: 'Speaker insights',
          fields: [
            {
              name: 'business-inspiration',
              label: 'What inspired you to start your own business, and how has your journey shaped your personal and professional growth?',
              type: 'textarea', required: true,
            },
            {
              name: 'well-being-strategies',
              label: 'How do you balance personal well-being with the demands of running a business, and what strategies work best for you?',
              type: 'textarea', required: true,
            },
            {
              name: 'business-advice',
              label: 'What advice would you give to other women seeking to start their own businesses or take their current ventures to the next level?',
              type: 'textarea', required: true,
            },
          ],
        },
      ],
    },
    {
      title: '3) Keynote information',
      groups: [{
        fields: [
          { name: 'keynote-title', label: 'Proposed keynote title', type: 'text', required: true },
          { name: 'keynote-proposal', label: 'Keynote proposal', type: 'textarea' },
          {
            name: 'keynote-track', label: 'Keynote track / Category (Select the relevant theme)', type: 'radio', required: true,
            options: choices(
              'Professional and high-level corporate focus',
              'Empowerment, inspiration and community focus',
              'Other (please specify)',
            ),
          },
          {
            name: 'abstract', label: 'Abstract / Session summary', type: 'textarea', required: true,
            hint: 'Provide a 250–300 word description of your presentation',
          },
          {
            name: 'takeaways', label: 'Key takeaways for the audience', type: 'textarea', required: true,
            hint: 'List 3 key learnings/takeaways',
          },
          {
            name: 'audience-level', label: 'Target Audience Level', type: 'radio', required: true,
            options: choices('Beginner / Entry Level', 'Intermediate', 'Advanced / Executive Level', 'All Audiences'),
          },
        ],
      }],
    },
    {
      title: '4) Preferences and requirements',
      groups: [{
        fields: [
          { name: 'logistics', label: 'Logistics and preferences', type: 'textarea' },
          {
            name: 'format', label: 'Format preference', type: 'radio',
            options: choices('In-Person only', 'Virtual only', 'Open to either In-Person or Virtual'),
          },
          {
            name: 'travel', label: 'Travel and accommodation requirements', type: 'radio',
            options: choices(
              'I will require travel/hotel coverage or reimbursement',
              'My organisation will cover my travel expenses',
              'N/A (Local/Virtual)',
              'Other',
            ),
          },
          {
            name: 'fee', label: 'Honorarium / Fee requirements', type: 'radio', required: true,
            options: choices('I do not require a speaker fee', 'Flexible / Open to discussion', 'I require a speaker fee'),
          },
          {
            name: 'technical-requirements', label: 'Additional comments or special technical requirements', type: 'textarea',
          },
        ],
      }],
    },
    {
      title: '5) Additional support',
      groups: [{
        fields: [
          { name: 'support-details', label: 'How can EmpowHER Help you?', type: 'textarea' },
          {
            name: 'support-topics', label: 'I need help with:', type: 'checkboxes',
            options: choices(
              'Business structure',
              'Social media',
              'Business mentoring',
              'Branding and marketing',
              'Finance',
              'Printing services',
              'Sourcing services',
              'Spiritual mentoring',
              'Legal advice',
              'Distribution network',
              'Other',
            ),
          },
        ],
      }],
    },
  ],
};
