import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export type PlateKind =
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

export const LIGHT_PLATES: PlateKind[] = ['bone', 'gallery', 'paper'];

const FULL: React.CSSProperties = {position: 'absolute', inset: '-8%'};

const Grain = ({seed, light}: {seed: number; light?: boolean}) => (
  <svg
    style={{
      ...FULL,
      width: '116%',
      height: '116%',
      opacity: light ? 0.35 : 0.5,
      mixBlendMode: light ? 'multiply' : 'overlay',
    }}
  >
    <filter id={`grain${seed}`}>
      <feTurbulence
        type="fractalNoise"
        baseFrequency={light ? 0.65 : 0.9}
        numOctaves={light ? 3 : 2}
        seed={seed}
        stitchTiles="stitch"
      />
      <feColorMatrix
        type="matrix"
        values={
          light
            ? '0 0 0 0 0.72  0 0 0 0 0.70  0 0 0 0 0.66  0 0 0 0.18 0'
            : '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.6 0.6 0.6 0 0'
        }
      />
    </filter>
    <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
  </svg>
);

const Vignette = ({strength = 0.5}: {strength?: number}) => (
  <div
    style={{
      ...FULL,
      background: `radial-gradient(100% 78% at 50% 44%, transparent 55%, rgba(4,6,10,${strength}) 100%)`,
    }}
  />
);

export const Plate = ({kind, accent}: {kind: PlateKind; accent: string}) => {
  const frame = useCurrentFrame();
  switch (kind) {
    case 'graphite':
      return (
        <AbsoluteFill>
          <div
            style={{
              ...FULL,
              background: `radial-gradient(120% 90% at 30% 22%, #1c2130 0%, rgba(28,33,48,0) 60%),
                radial-gradient(140% 110% at 78% 88%, #0d1018 0%, rgba(13,16,24,0) 55%), #12151f`,
            }}
          />
          <Vignette strength={0.45} />
        </AbsoluteFill>
      );
    case 'draft':
      return (
        <AbsoluteFill>
          <div style={{...FULL, background: '#11141d'}} />
          <div
            style={{
              ...FULL,
              backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 96px),
                repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 96px)`,
              WebkitMaskImage:
                'radial-gradient(100% 80% at 50% 40%, black 30%, transparent 95%)',
              maskImage:
                'radial-gradient(100% 80% at 50% 40%, black 30%, transparent 95%)',
            }}
          />
          <div
            style={{
              ...FULL,
              background: `radial-gradient(120% 90% at 50% 0%, rgba(255,138,61,0.05) 0%, transparent 45%)`,
            }}
          />
        </AbsoluteFill>
      );
    case 'grain':
      return (
        <AbsoluteFill>
          <div
            style={{
              ...FULL,
              background:
                'radial-gradient(130% 100% at 50% 30%, #1a1e2b 0%, #0f121a 70%)',
            }}
          />
          <Grain seed={7} />
        </AbsoluteFill>
      );
    case 'ember':
      return (
        <AbsoluteFill>
          <div style={{...FULL, background: '#0e1119'}} />
          <div
            style={{
              ...FULL,
              background: `radial-gradient(85% 55% at 50% 108%, rgba(255,138,61,0.16) 0%, rgba(255,138,61,0.05) 40%, transparent 70%),
                radial-gradient(120% 80% at 50% -20%, rgba(90,110,160,0.10) 0%, transparent 55%)`,
            }}
          />
          <Vignette />
        </AbsoluteFill>
      );
    case 'bone':
      return (
        <AbsoluteFill>
          <div
            style={{
              ...FULL,
              background:
                'radial-gradient(120% 90% at 50% 10%, #f6f4ef 0%, #e9e6df 80%)',
            }}
          />
          <Grain seed={11} light />
          <div
            style={{
              ...FULL,
              background:
                'radial-gradient(95% 75% at 50% 45%, transparent 55%, rgba(60,55,45,0.10) 100%)',
            }}
          />
        </AbsoluteFill>
      );
    case 'gallery':
      return (
        <AbsoluteFill>
          <div
            style={{
              ...FULL,
              background: 'linear-gradient(180deg, #eef0f3 0%, #e2e5ea 100%)',
            }}
          />
          <div
            style={{
              ...FULL,
              backgroundImage:
                'repeating-linear-gradient(180deg, rgba(20,24,36,0.05) 0 1px, transparent 1px 140px)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 0%, black 25%, black 75%, transparent 100%)',
              maskImage:
                'linear-gradient(180deg, transparent 0%, black 25%, black 75%, transparent 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '-8%',
              right: '-8%',
              top: '68%',
              height: 1,
              background: `linear-gradient(90deg, transparent, ${accent}8c 20%, ${accent}8c 80%, transparent)`,
            }}
          />
        </AbsoluteFill>
      );
    case 'conic':
      return (
        <AbsoluteFill>
          <div
            style={{
              ...FULL,
              background: `conic-gradient(from 210deg at 60% 35%,
                #12151f 0deg, #171b28 90deg, #10131c 180deg, #191d2b 270deg, #12151f 360deg)`,
              filter: 'blur(0.5px)',
            }}
          />
          <Vignette strength={0.55} />
        </AbsoluteFill>
      );
    case 'ledger':
      return (
        <AbsoluteFill>
          <div style={{...FULL, background: '#12151f'}} />
          <div
            style={{
              position: 'absolute',
              top: '-8%',
              bottom: '-8%',
              left: '12%',
              width: '76%',
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.015))',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '-8%',
              bottom: '-8%',
              left: '12%',
              width: 1,
              background:
                'linear-gradient(180deg, transparent, rgba(255,255,255,0.14) 15%, rgba(255,255,255,0.14) 85%, transparent)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '14%',
              left: 'calc(12% - 4px)',
              width: 9,
              height: 9,
              borderRadius: '50%',
              border: `1.5px solid ${accent}`,
              opacity: 0.8,
            }}
          />
        </AbsoluteFill>
      );
    case 'paper':
      return (
        <AbsoluteFill>
          <div style={{...FULL, background: '#f7f6f2'}} />
          <div
            style={{
              ...FULL,
              backgroundImage: `repeating-linear-gradient(0deg, rgba(96,118,168,0.16) 0 1px, transparent 1px 44px),
                repeating-linear-gradient(90deg, rgba(96,118,168,0.16) 0 1px, transparent 1px 44px)`,
            }}
          />
          <div
            style={{
              ...FULL,
              background:
                'radial-gradient(105% 85% at 50% 42%, transparent 60%, rgba(70,80,110,0.08) 100%)',
            }}
          />
        </AbsoluteFill>
      );
    case 'aurora':
      return (
        <AbsoluteFill>
          <div style={{...FULL, background: '#0f121b'}} />
          <div
            style={{
              ...FULL,
              transform: `translate(${Math.sin(frame / 90) * 12}px, ${Math.cos(frame / 110) * 8}px)`,
              background: `radial-gradient(70% 60% at 22% 18%, rgba(70,90,150,0.20) 0%, transparent 60%),
                radial-gradient(65% 55% at 82% 78%, rgba(255,138,61,0.07) 0%, transparent 55%)`,
              filter: 'blur(40px)',
            }}
          />
          <Vignette strength={0.55} />
        </AbsoluteFill>
      );
  }
};
