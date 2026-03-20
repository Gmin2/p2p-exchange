export interface DevnetWallet {
  label: string;
  stxAddress: string;
  mnemonic: string;
}

// These match settings/Devnet.toml accounts
export const DEVNET_WALLETS: DevnetWallet[] = [
  {
    label: "Deployer",
    stxAddress: "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM",
    mnemonic:
      "twice kind fence tip hidden tilt action fragile skin nothing glory cousin green tomorrow spring wrist shed math olympic multiply hip blue scout claw",
  },
  {
    label: "Wallet 1",
    stxAddress: "ST1SJ3DTE5DN7X54YDH5D64R3BCB6A2AG2ZQ8YPD5",
    mnemonic:
      "sell invite acquire kitten bamboo drastic jelly vivid peace spawn twice guilt pave pen trash pretty park cube fragile unaware remain midnight betray rebuild",
  },
  {
    label: "Wallet 2",
    stxAddress: "ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG",
    mnemonic:
      "hold excess usual excess ring elephant install account glad dry fragile donkey gaze humble truck breeze nation gasp vacuum limb head keep delay hospital",
  },
  {
    label: "Wallet 3",
    stxAddress: "ST2JHG361ZXG51QTKY2NQCVBPPRRE2KZB1HR05NNC",
    mnemonic:
      "cycle puppy glare enroll cost improve round trend wrist mushroom scorpion tower claim oppose clever elephant dinosaur eight problem before frozen dune wagon high",
  },
  {
    label: "Wallet 4",
    stxAddress: "ST2NEB84ASENDXKYGJPQW86YXQCEFEX2ZQPG87ND",
    mnemonic:
      "board list obtain sugar hour worth raven scout denial thunder horse logic fury scorpion fold genuine phrase wealth news aim below celery when cabin",
  },
];
