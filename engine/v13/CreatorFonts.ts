/**
 * NJ Studio OS v13.0 - 2026 Creator Fonts
 * Loads and exports 8 trending creator fonts via @remotion/google-fonts.
 */
import {
  fontFamily as bricolageFontFamily,
  loadFont as loadBricolage,
} from "@remotion/google-fonts/BricolageGrotesque";
import {
  fontFamily as antonFontFamily,
  loadFont as loadAnton,
} from "@remotion/google-fonts/Anton";
import {
  fontFamily as syneFontFamily,
  loadFont as loadSyne,
} from "@remotion/google-fonts/Syne";
import {
  fontFamily as instrumentSerifFontFamily,
  loadFont as loadInstrumentSerif,
} from "@remotion/google-fonts/InstrumentSerif";
import {
  fontFamily as plusJakartaFontFamily,
  loadFont as loadPlusJakarta,
} from "@remotion/google-fonts/PlusJakartaSans";
import {
  fontFamily as spaceGroteskFontFamily,
  loadFont as loadSpaceGrotesk,
} from "@remotion/google-fonts/SpaceGrotesk";
import {
  fontFamily as jetBrainsMonoFontFamily,
  loadFont as loadJetBrainsMono,
} from "@remotion/google-fonts/JetBrainsMono";
import {
  fontFamily as caveatFontFamily,
  loadFont as loadCaveat,
} from "@remotion/google-fonts/Caveat";

export interface LoadedCreatorFont {
  fontFamily: string;
  waitUntilDone: () => Promise<undefined>;
}

const isBrowser = typeof document !== "undefined";

export const BricolageGrotesque = isBrowser
  ? loadBricolage("normal", { weights: ["700", "800"], subsets: ["latin"] })
  : { fontFamily: bricolageFontFamily, waitUntilDone: async () => undefined };

export const Anton = isBrowser
  ? loadAnton("normal", { weights: ["400"], subsets: ["latin"] })
  : { fontFamily: antonFontFamily, waitUntilDone: async () => undefined };

export const Syne = isBrowser
  ? loadSyne("normal", { weights: ["700", "800"], subsets: ["latin"] })
  : { fontFamily: syneFontFamily, waitUntilDone: async () => undefined };

export const InstrumentSerifNormal = isBrowser
  ? loadInstrumentSerif("normal", { weights: ["400"], subsets: ["latin"] })
  : { fontFamily: instrumentSerifFontFamily, waitUntilDone: async () => undefined };

export const InstrumentSerifItalic = isBrowser
  ? loadInstrumentSerif("italic", {
      weights: ["400"],
      subsets: ["latin"],
      ignoreTooManyRequestsWarning: true,
    })
  : { fontFamily: instrumentSerifFontFamily, waitUntilDone: async () => undefined };

export const InstrumentSerif = {
  fontFamily: instrumentSerifFontFamily,
  normal: InstrumentSerifNormal,
  italic: InstrumentSerifItalic,
  waitUntilDone: async () => {
    await Promise.all([
      InstrumentSerifNormal.waitUntilDone(),
      InstrumentSerifItalic.waitUntilDone(),
    ]);
    return undefined;
  },
};

export const PlusJakartaSans = isBrowser
  ? loadPlusJakarta("normal", { weights: ["500", "700", "800"], subsets: ["latin"] })
  : { fontFamily: plusJakartaFontFamily, waitUntilDone: async () => undefined };

export const SpaceGrotesk = isBrowser
  ? loadSpaceGrotesk("normal", { weights: ["600", "700"], subsets: ["latin"] })
  : { fontFamily: spaceGroteskFontFamily, waitUntilDone: async () => undefined };

export const JetBrainsMono = isBrowser
  ? loadJetBrainsMono("normal", { weights: ["500", "700"], subsets: ["latin"] })
  : { fontFamily: jetBrainsMonoFontFamily, waitUntilDone: async () => undefined };

export const Caveat = isBrowser
  ? loadCaveat("normal", { weights: ["600", "700"], subsets: ["latin"] })
  : { fontFamily: caveatFontFamily, waitUntilDone: async () => undefined };

export const CREATOR_FONTS = {
  BricolageGrotesque: BricolageGrotesque.fontFamily,
  Anton: Anton.fontFamily,
  Syne: Syne.fontFamily,
  InstrumentSerif: InstrumentSerif.fontFamily,
  PlusJakartaSans: PlusJakartaSans.fontFamily,
  SpaceGrotesk: SpaceGrotesk.fontFamily,
  JetBrainsMono: JetBrainsMono.fontFamily,
  Caveat: Caveat.fontFamily,
} as const;

export type CreatorFontKey = keyof typeof CREATOR_FONTS;

export async function waitForAllCreatorFonts(): Promise<void> {
  await Promise.all([
    BricolageGrotesque.waitUntilDone(),
    Anton.waitUntilDone(),
    Syne.waitUntilDone(),
    InstrumentSerif.waitUntilDone(),
    PlusJakartaSans.waitUntilDone(),
    SpaceGrotesk.waitUntilDone(),
    JetBrainsMono.waitUntilDone(),
    Caveat.waitUntilDone(),
  ]);
}
