import type { Sport } from '@/constants/sports';
import { Exercise, parseExercise } from '@/types/exercise';

import tvaMotTvaMedTranarenSomJokerEn from '@/content/library-exercises/2-mot-2-med-tranaren-som-joker.en.json';
import tvaMotTvaMedTranarenSomJokerSv from '@/content/library-exercises/2-mot-2-med-tranaren-som-joker.sv.json';
import fyraMotFyraSmaMalEn from '@/content/library-exercises/4-mot-4-fyra-sma-mal.en.json';
import fyraMotFyraSmaMalSv from '@/content/library-exercises/4-mot-4-fyra-sma-mal.sv.json';
import ajaxtriangelnEn from '@/content/library-exercises/ajaxtriangeln.en.json';
import ajaxtriangelnSv from '@/content/library-exercises/ajaxtriangeln.sv.json';
import anfallOchForsvar2Mot2HockeyEn from '@/content/library-exercises/anfall-och-forsvar-2-mot-2-hockey.en.json';
import anfallOchForsvar2Mot2HockeySv from '@/content/library-exercises/anfall-och-forsvar-2-mot-2-hockey.sv.json';
import anfallOchForsvar2Mot2En from '@/content/library-exercises/anfall-och-forsvar-2-mot-2.en.json';
import anfallOchForsvar2Mot2Sv from '@/content/library-exercises/anfall-och-forsvar-2-mot-2.sv.json';
import behallBollenIRingenEn from '@/content/library-exercises/behall-bollen-i-ringen.en.json';
import behallBollenIRingenSv from '@/content/library-exercises/behall-bollen-i-ringen.sv.json';
import bollkullEn from '@/content/library-exercises/bollkull.en.json';
import bollkullSv from '@/content/library-exercises/bollkull.sv.json';
import bredaVHockeyEn from '@/content/library-exercises/breda-v-hockey.en.json';
import bredaVHockeySv from '@/content/library-exercises/breda-v-hockey.sv.json';
import bredaVEn from '@/content/library-exercises/breda-v.en.json';
import bredaVSv from '@/content/library-exercises/breda-v.sv.json';
import dattenKullMedPuckHockeyEn from '@/content/library-exercises/datten-kull-med-puck-hockey.en.json';
import dattenKullMedPuckHockeySv from '@/content/library-exercises/datten-kull-med-puck-hockey.sv.json';
import diagonalpassningarOchAvslutEn from '@/content/library-exercises/diagonalpassningar-och-avslut.en.json';
import diagonalpassningarOchAvslutSv from '@/content/library-exercises/diagonalpassningar-och-avslut.sv.json';
import fartInIPassningenOchAvslutEn from '@/content/library-exercises/fart-in-i-passningen-och-avslut.en.json';
import fartInIPassningenOchAvslutSv from '@/content/library-exercises/fart-in-i-passningen-och-avslut.sv.json';
import frysOchBefriaMedBollBandyEn from '@/content/library-exercises/frys-och-befria-med-boll-bandy.en.json';
import frysOchBefriaMedBollBandySv from '@/content/library-exercises/frys-och-befria-med-boll-bandy.sv.json';
import layUpITvaLedEn from '@/content/library-exercises/lay-up-i-tva-led.en.json';
import layUpITvaLedSv from '@/content/library-exercises/lay-up-i-tva-led.sv.json';
import passningstriangeln3Mot1En from '@/content/library-exercises/passningstriangeln-3-mot-1.en.json';
import passningstriangeln3Mot1Sv from '@/content/library-exercises/passningstriangeln-3-mot-1.sv.json';

/**
 * How many ready-made exercises each sport has in `content/library-exercises`, which the library is
 * filled from. A test keeps these in step with the files, so the sales page never promises more.
 */
export const LIBRARY_COUNTS: Record<Sport, number> = {
  soccer: 194,
  floorball: 134,
  bandy: 83,
  hockey: 78,
  basketball: 68,
};

/** Most first, as the sales page lists them. */
export const LIBRARY_SPORTS = (Object.keys(LIBRARY_COUNTS) as Sport[]).sort(
  (a, b) => LIBRARY_COUNTS[b] - LIBRARY_COUNTS[a],
);

/** Rounded down to tens, so "190+" stays true as exercises come and go. */
export const atLeast = (count: number) => Math.floor(count / 10) * 10;

export const LIBRARY_TOTAL = Object.values(LIBRARY_COUNTS).reduce((sum, count) => sum + count, 0);

// Three exercises per sport that a coach can open in full before buying: the first is what the sales
// page leads with, then an easy warm-up and a passing or finishing drill. Finnish has no exercises yet,
// so it gets the English ones, as the library does.
const FREE: Record<Sport, { en: unknown; sv: unknown }[]> = {
  soccer: [
    { en: fyraMotFyraSmaMalEn, sv: fyraMotFyraSmaMalSv },
    { en: ajaxtriangelnEn, sv: ajaxtriangelnSv },
    { en: diagonalpassningarOchAvslutEn, sv: diagonalpassningarOchAvslutSv },
  ],
  floorball: [
    { en: anfallOchForsvar2Mot2En, sv: anfallOchForsvar2Mot2Sv },
    { en: bollkullEn, sv: bollkullSv },
    { en: bredaVEn, sv: bredaVSv },
  ],
  bandy: [
    { en: behallBollenIRingenEn, sv: behallBollenIRingenSv },
    { en: frysOchBefriaMedBollBandyEn, sv: frysOchBefriaMedBollBandySv },
    { en: fartInIPassningenOchAvslutEn, sv: fartInIPassningenOchAvslutSv },
  ],
  hockey: [
    { en: anfallOchForsvar2Mot2HockeyEn, sv: anfallOchForsvar2Mot2HockeySv },
    { en: dattenKullMedPuckHockeyEn, sv: dattenKullMedPuckHockeySv },
    { en: bredaVHockeyEn, sv: bredaVHockeySv },
  ],
  basketball: [
    { en: tvaMotTvaMedTranarenSomJokerEn, sv: tvaMotTvaMedTranarenSomJokerSv },
    { en: layUpITvaLedEn, sv: layUpITvaLedSv },
    { en: passningstriangeln3Mot1En, sv: passningstriangeln3Mot1Sv },
  ],
};

export function freeExercises(sport: Sport, locale: string): Exercise[] {
  return FREE[sport].map(({ en, sv }) => parseExercise(locale.startsWith('sv') ? sv : en));
}
