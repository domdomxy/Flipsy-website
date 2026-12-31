import Legal from '../../components/Legal';

export const metadata = { title: "Copyright", description: "Who owns what on Flipsy, and how to report a problem." };

const SECTIONS = [
  [
    "Flipsy",
    "The bot’s own code, design and text belong to its creator.",
    "© 2026 domdomxy. All rights reserved unless a repository says otherwise. Seeing the source on GitHub does not by itself give permission to reuse it."
  ],
  [
    "NoodleCore",
    "The characters and their artwork belong to NoodleCore.",
    "Flipsy, Jade, Illie and related art come from the NoodleCore animated series. All rights in them remain with their creators. This bot is inspired by the show, and this page does not claim ownership of those characters."
  ],
  [
    "Pictures and other material",
    "Backgrounds and tools belong to their respective authors.",
    "Several card backgrounds are paintings in the public domain or space imagery from NASA and ESA, loaded from Wikimedia Commons, where each file lists its source and licence. Fonts and software libraries keep their own licences. Discord is a trademark of Discord Inc."
  ],
  [
    "Your content",
    "What you write stays yours.",
    "By saving tags, messages or screenshots in Flipsy, you allow it to store and show them so the feature can work. Only upload things you have the right to use."
  ],
  [
    "Reporting a copyright problem",
    "Tell us and we will look at it.",
    "Send the link or a screenshot of the material, what you own, proof that you own it or act for the owner, and how to reach you. Material may be removed while the claim is checked."
  ]
];

export default function Page() {
  return <Legal path="/copyright" title={metadata.title} intro={"Who owns the pieces that make up Flipsy, and what to do if something of yours is here without permission."} sections={SECTIONS} />;
}
