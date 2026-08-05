import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {segmentProgress} from '../animation';
import {CodeBackground} from './CodeBackground';
import {LIGHT_PLATES, Plate} from './Plates';
import type {PlateKind} from './Plates';
import type {
  CameraSpec,
  ChatScene,
  EmphasisProps,
  HeadlineScene,
  ListScene,
  StatScene,
  WordSpec,
} from './types';

const FONT_STACK =
  "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

/** Word reveal: opacity up, rise, blur resolving to sharp. */
const useWordReveal = (atSec: number, durSec = 0.45) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = segmentProgress(frame, Math.round(atSec * fps), Math.round((atSec + durSec) * fps));
  return {
    opacity: p,
    transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)`,
    filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
  };
};

const RevealedWord = ({
  word,
  style,
}: {
  word: WordSpec;
  style?: React.CSSProperties;
}) => {
  const reveal = useWordReveal(word.at);
  return <span style={{display: 'inline-block', ...reveal, ...style}}>{word.text}</span>;
};

/** Rounded-rect stroke drawn around its parent. Parent must be position:relative. */
const BoxStroke = ({
  accent,
  startSec,
  durSec = 0.9,
  mode,
}: {
  accent: string;
  startSec: number;
  durSec?: number;
  mode: 'box' | 'underline';
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = segmentProgress(frame, Math.round(startSec * fps), Math.round((startSec + durSec) * fps));
  if (p <= 0) return null;
  const inset = 30;
  const d =
    mode === 'box'
      ? 'M 8 50 C 8 8, 8 8, 50 8 L 950 8 C 992 8, 992 8, 992 50 L 992 950 C 992 992, 992 992, 950 992 L 50 992 C 8 992, 8 992, 8 50 Z'
      : 'M 8 992 L 992 992';
  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      style={{
        position: 'absolute',
        inset: -inset,
        width: `calc(100% + ${inset * 2}px)`,
        height: `calc(100% + ${inset * 2}px)`,
        overflow: 'visible',
        pointerEvents: 'none',
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={accent}
        strokeWidth={7}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

const Kicker = ({text, accent}: {text: string; accent: string}) => {
  const reveal = useWordReveal(0.1, 0.4);
  return (
    <div
      style={{
        fontFamily: FONT_STACK,
        fontSize: 34,
        fontWeight: 600,
        letterSpacing: 7,
        textTransform: 'uppercase',
        color: accent,
        marginBottom: 42,
        ...reveal,
      }}
    >
      {text}
    </div>
  );
};

const HeadlineLayer = ({scene, accent}: {scene: HeadlineScene; accent: string}) => {
  const lastAt = scene.words[scene.words.length - 1]?.at ?? 0;
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
      {scene.kicker ? <Kicker text={scene.kicker} accent={accent} /> : null}
      <div style={{position: 'relative', padding: '10px 26px'}}>
        {scene.annotation !== 'none' ? (
          <BoxStroke accent={accent} startSec={lastAt + 0.15} mode={scene.annotation} />
        ) : null}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            rowGap: 10,
            maxWidth: 1560,
            columnGap: scene.words.length > 4 ? 34 : 44,
            fontFamily: FONT_STACK,
            fontSize: scene.words.length > 4 ? 118 : 168,
            fontWeight: 800,
            fontStyle: scene.italic === false ? 'normal' : 'italic',
            letterSpacing: scene.words.length > 4 ? -3 : -5,
            color: 'var(--ink)',
            textShadow: 'var(--ink-shadow)',
          }}
        >
          {scene.words.map((w, i) => (
            <RevealedWord key={i} word={w} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const StatLayer = ({scene, accent}: {scene: StatScene; accent: string}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const strikeAt = scene.strikeAt ?? 1.5;
  const strike = segmentProgress(
    frame,
    Math.round(strikeAt * fps),
    Math.round((strikeAt + 0.6) * fps),
  );
  const fromReveal = useWordReveal(scene.fromAt ?? 0.25);
  const toReveal = useWordReveal(scene.toAt ?? 1.9, 0.55);
  const cell: React.CSSProperties = {
    fontFamily: FONT_STACK,
    fontWeight: 800,
    textAlign: 'center',
  };
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
      {scene.kicker ? <Kicker text={scene.kicker} accent={accent} /> : null}
      <div style={{display: 'flex', alignItems: 'baseline', gap: 90}}>
        <div style={{...cell, color: 'var(--ink-soft)', position: 'relative', ...fromReveal}}>
          <div style={{fontSize: 190, letterSpacing: -6}}>
            {scene.from}
            <div
              style={{
                position: 'absolute',
                left: '-3%',
                top: '50%',
                transform: 'translateY(-50%)',
                width: `${strike * 106}%`,
                height: 12,
                borderRadius: 6,
                background: accent,
              }}
            />
          </div>
          <div style={{fontSize: 34, fontWeight: 600, opacity: 0.7, marginTop: 6}}>
            {scene.fromLabel}
          </div>
        </div>
        <div style={{...cell, color: 'var(--ink)', ...toReveal}}>
          <div style={{fontSize: 250, letterSpacing: -8, textShadow: 'var(--ink-shadow)'}}>
            {scene.to}
          </div>
          <div style={{fontSize: 38, fontWeight: 650, color: accent, marginTop: 6}}>
            {scene.toLabel}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ChatLayer = ({scene, accent}: {scene: ChatScene; accent: string}) => {
  const header = useWordReveal(0.1, 0.45);
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          maxWidth: 1280,
          borderRadius: 28,
          padding: '44px 56px 48px',
          background: 'rgba(18, 22, 31, 0.92)',
          border: '1px solid rgba(255,255,255,0.09)',
          boxShadow: '0 40px 120px rgba(0,0,0,0.5)',
          fontFamily: FONT_STACK,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginBottom: 30,
            ...header,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              background: accent,
              color: '#10131a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            {scene.author.slice(0, 1).toUpperCase()}
          </div>
          <div style={{color: 'rgba(255,255,255,0.85)', fontSize: 30, fontWeight: 650}}>
            {scene.author}
          </div>
        </div>
        <div style={{fontSize: 46, lineHeight: 1.4, color: 'white', fontWeight: 500}}>
          {scene.lines.map((line, i) => (
            <RevealedWord key={i} word={line} style={{display: 'block', marginBottom: 10}} />
          ))}
        </div>
        {scene.footer ? (
          <div style={{marginTop: 28, fontSize: 27, color: 'rgba(255,255,255,0.5)'}}>
            {scene.footer}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const ListLayer = ({scene, accent}: {scene: ListScene; accent: string}) => {
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
      {scene.kicker ? <Kicker text={scene.kicker} accent={accent} /> : null}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
          alignItems: 'flex-start',
          fontFamily: FONT_STACK,
        }}
      >
        {scene.items.map((item, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 34}}>
            <RevealedWord
              word={{text: '', at: item.at}}
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                background: accent,
              }}
            />
            <RevealedWord
              word={item}
              style={{
                fontSize: 128,
                fontWeight: 800,
                fontStyle: 'italic',
                letterSpacing: -4,
                color: 'white',
                textShadow: '0 10px 60px rgba(0,0,0,0.55)',
              }}
            />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Camera = ({
  camera,
  children,
}: {
  camera: CameraSpec;
  children: React.ReactNode;
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames - 1);
  const scale = interpolate(p, [0, 1], [camera.scaleFrom, camera.scaleTo]);
  const rotate = interpolate(p, [0, 1], [camera.rotateFrom, camera.rotateTo]);
  const tx = interpolate(p, [0, 1], [0, camera.translateX ?? 0]);
  const ty = interpolate(p, [0, 1], [0, camera.translateY ?? 0]);
  return (
    <AbsoluteFill
      style={{transform: `scale(${scale}) rotate(${rotate}deg) translate(${tx}px, ${ty}px)`}}
    >
      {children}
    </AbsoluteFill>
  );
};

const QuietBackground = ({
  kind,
  color,
}: {
  kind: 'solid' | 'dots';
  color: string;
}) => (
  // Oversized so the camera tilt/scale never reveals the canvas edge.
  <AbsoluteFill style={{inset: '-12%', width: 'auto', height: 'auto', backgroundColor: color}}>
    {kind === 'dots' ? (
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(255,255,255,0.10) 2.5px, transparent 2.5px)',
          backgroundSize: '56px 56px',
        }}
      />
    ) : null}
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0.045) 0%, rgba(0,0,0,0.0) 45%, rgba(0,0,0,0.42) 100%)',
      }}
    />
  </AbsoluteFill>
);

const PLATE_KINDS: PlateKind[] = [
  'graphite',
  'draft',
  'grain',
  'ember',
  'bone',
  'gallery',
  'conic',
  'ledger',
  'aurora',
  'paper',
];

export const Emphasis = (props: EmphasisProps) => {
  const {scene, accent} = props;
  const bg = props.background ?? {kind: 'code' as const};
  const isPlate = (PLATE_KINDS as string[]).includes(bg.kind);
  const light = (LIGHT_PLATES as string[]).includes(bg.kind);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: light ? '#e9e6df' : '#0d1016',
        ['--ink' as string]: light ? '#1a1c22' : 'white',
        ['--ink-soft' as string]: light ? 'rgba(26,28,34,0.62)' : 'rgba(255,255,255,0.55)',
        ['--ink-shadow' as string]: light
          ? '0 6px 30px rgba(60,55,45,0.18)'
          : '0 10px 60px rgba(0,0,0,0.55)',
      }}
    >
      <Camera camera={props.camera}>
        {isPlate ? (
          <Plate kind={bg.kind as PlateKind} accent={accent} />
        ) : bg.kind === 'code' ? (
          <CodeBackground seed={props.backgroundSeed} />
        ) : (
          <QuietBackground kind={bg.kind as 'solid' | 'dots'} color={bg.color ?? '#141824'} />
        )}
        {scene.kind === 'headline' ? <HeadlineLayer scene={scene} accent={accent} /> : null}
        {scene.kind === 'stat' ? <StatLayer scene={scene} accent={accent} /> : null}
        {scene.kind === 'chat' ? <ChatLayer scene={scene} accent={accent} /> : null}
        {scene.kind === 'list' ? <ListLayer scene={scene} accent={accent} /> : null}
      </Camera>
    </AbsoluteFill>
  );
};
