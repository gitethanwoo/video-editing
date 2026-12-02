export type CameraSpec = {
  scaleFrom: number;
  scaleTo: number;
  rotateFrom: number;
  rotateTo: number;
  translateX?: number;
  translateY?: number;
};

export type WordSpec = {
  text: string;
  /** Seconds after scene start when this word begins revealing. */
  at: number;
};

export type HeadlineScene = {
  kind: 'headline';
  kicker?: string;
  words: WordSpec[];
  annotation: 'box' | 'underline' | 'none';
  /** Italic is the example house style, not a default — set false to opt out. */
  italic?: boolean;
};

export type StatScene = {
  kind: 'stat';
  from: string;
  to: string;
  fromLabel: string;
  toLabel: string;
  kicker?: string;
  /** Seconds from scene start; sync to when each value is spoken. */
  fromAt?: number;
  strikeAt?: number;
  toAt?: number;
};

export type ChatScene = {
  kind: 'chat';
  author: string;
  lines: WordSpec[];
  footer?: string;
};

export type ListScene = {
  kind: 'list';
  kicker?: string;
  items: WordSpec[];
};

export type EmphasisScene = HeadlineScene | StatScene | ChatScene | ListScene;

export type EmphasisProps = {
  canvas: {
    width: number;
    height: number;
    fps: number;
    durationInFrames: number;
  };
  accent: string;
  camera: CameraSpec;
  /** Seed varies the code background so repeated inserts do not look identical. */
  backgroundSeed: number;
  /**
   * Background plate. Default 'code'. Use a quiet field ('solid', 'dots')
   * when the scene content has nothing to do with code.
   */
  background?: {
    kind:
      | 'code'
      | 'solid'
      | 'dots'
      | 'graphite'
      | 'draft'
      | 'grain'
      | 'ember'
      | 'bone'
      | 'gallery'
      | 'conic'
      | 'ledger'
      | 'aurora'
      | 'paper';
    /** Base color for solid/dots. Default deep slate. */
    color?: string;
  };
  scene: EmphasisScene;
};
