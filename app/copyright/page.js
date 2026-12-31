import Legal from '../../components/Legal';

export const metadata = { title: "Copyright", description: "Who owns what on Flipsy, and how to report a problem." };

const SECTIONS = [
  [
    "Open source code",
    "Anyone may reuse the code of the bot and the website.",
    "© 2026 domdomxy. Both are released under the MIT licence. You may use, copy, modify, publish, share and even sell copies of the code, as long as the copyright and licence notice stay with it."
  ],
  [
    "No responsibility for reuse",
    "Whoever reuses the code answers for what they do with it.",
    "The code is provided without warranty. The author is not responsible or liable for copies or modified versions, for what they are used for, for the data they collect or for any damage they cause. Reusing the code does not make your project official, and you must not suggest that the author runs or endorses it."
  ],
  [
    "NoodleCore",
    "The characters and artwork are not covered by the licence.",
    "Flipsy, Jade, Illie and related art come from the NoodleCore animated series. All rights remain with their creators. This bot is inspired by the show and claims no ownership. If you reuse the code, replace that art and the character’s name unless you have permission of your own."
  ],
  [
    "Pictures and other material",
    "Each keeps its own terms.",
    "Several card backgrounds are public domain paintings or space imagery from NASA and ESA, loaded from Wikimedia Commons, where each file lists its source and licence. Fonts and software libraries keep their own licences. Discord is a trademark of Discord Inc."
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
