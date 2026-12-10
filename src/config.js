// Balance numbers for the game. Tune here, not in main.js.

export const BALANCE = {
  // world layout
  viewWidth: 10,        // world units that fit across the screen
  catWidth: 3.7,        // width of the first cat sprite
  step: 0.78,           // vertical rise per landed cat, share of cat height
  gapMin: 2.4,          // smallest gap between tower top and the swing line
  gapShare: 0.17,       // gap as a share of the visible height

  // dropping
  missLimit: 0.78,      // miss this big and the tower falls
  missLimitWarm: 0.92,  // easier limit at the start of a run
  warmScore: 3,         // score below which missLimitWarm applies
  perfect: 0.205,       // error below this is a perfect drop
  stickyErrorScale: 0.64, // "sticky" cats forgive more error
  offsetShare: 0.6,     // share of the miss that shifts the next cat
  swingSpeedBase: 1.75,
  swingSpeedPerScore: 0.063,
  swingSpeedMax: 1.6,   // cap on the score part, not the total
  swingAmpShare: 0.29,  // swing width, share of viewWidth
  swingAmpPerScore: 0.002,
  swingAmpMax: 0.06,
  timedSpeedBonus: 0.36,

  // combo and coins
  comboBonusAt: 3,      // combo length that adds +1 to the score
  comboBonus: 1,
  comboHighAt: 5,       // combo length that counts as "high"
  comboCoin: 1,
  comboCoinHigh: 2,
  happyAllAt: 4,        // combo length that makes the whole tower happy
  doubleTraitBonus: 1,  // extra point for a perfect drop with a "double" cat
  luckyCoin: 1,         // extra coin for a "lucky" cat

  // run rules
  timedSeconds: 60,
  bonusTimedDiv: 4,     // score / this = bonus coins at the end of a timed run
  bonusEndlessDiv: 6,
  windMax: 0.85,
  windPerScore: 0.025,
  swayBase: 0.0015,     // tower sway angle
  swayPerStability: 0.012,

  // tutorial
  tutorialCombo: 3,     // perfect drops in a row that finish the tutorial

  // daily missions: three are picked for each day
  missionsPerDay: 3,
  missionPool: [
    { id: 'perfect5', stat: 'perfects', kind: 'sum', goal: 5, reward: 15 },
    { id: 'perfect12', stat: 'perfects', kind: 'sum', goal: 12, reward: 20 },
    { id: 'score15', stat: 'score', kind: 'max', goal: 15, reward: 15 },
    { id: 'score25', stat: 'score', kind: 'max', goal: 25, reward: 25 },
    { id: 'combo3', stat: 'combo', kind: 'max', goal: 3, reward: 10 },
    { id: 'combo5', stat: 'combo', kind: 'max', goal: 5, reward: 20 },
    { id: 'runs3', stat: 'runs', kind: 'sum', goal: 3, reward: 15 },
    { id: 'coins30', stat: 'coins', kind: 'sum', goal: 30, reward: 15 },
  ],

  // minimal anti-cheat: scores above these are not saved as a best
  maxScoreTimed: 200,
  maxScoreEndless: 500,
};
