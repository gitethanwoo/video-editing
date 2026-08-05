import React from 'react';
import {AbsoluteFill} from 'remotion';

const SNIPPET = String.raw`# compounding: turn one session's learnings into leverage
def end_of_session(session):
    learnings = session.extract_learnings()
    for lesson in learnings:
        skill = generalize(lesson)          # not this exact video
        toolbox.register(skill)             # easy to do the right thing
    return toolbox

class Agent:
    def __init__(self, skills, tools, context):
        self.skills = skills
        self.tools = tools
        self.context = context

    def run(self, task):
        plan = self.plan(task)              # 30 min the first time
        for step in plan:
            result = self.execute(step)     # 3 min the next time
            self.observe(result)
        return self.deliver()

manifest = {
    "sources": ["Compounding.MP4"],
    "beats": ["inspect", "transcribe", "plan", "render", "validate"],
    "principle": "make it easy to do the right thing",
}

toolbox = Toolbox()
for session in history.sessions():
    toolbox = end_of_session(session)       # compounding
    assert toolbox.is_more_general_than(yesterday)

npm_run = ["render:draft", "render:overlay", "validate"]
subprocess.run(["ffmpeg", "-i", "talking_head.mp4", *graph])
`;

const tokenColor = (token: string): string => {
  if (token.startsWith('#')) return '#5c6a82';
  if (/^(def|class|for|in|return|import|assert|if|not)$/.test(token)) return '#c792ea';
  if (/^".*"$/.test(token) || /^\[.*\]$/.test(token)) return '#c3e88d';
  if (/^(self|session|skill|toolbox|lesson)/.test(token)) return '#82aaff';
  if (/[(){}=:,.]/.test(token)) return '#8a93a6';
  return '#aeb7c7';
};

const CodeLine = ({line}: {line: string}) => {
  const comment = line.indexOf('#');
  const codePart = comment >= 0 ? line.slice(0, comment) : line;
  const commentPart = comment >= 0 ? line.slice(comment) : '';
  return (
    <div style={{whiteSpace: 'pre'}}>
      {codePart.split(/(\s+)/).map((token, i) =>
        token.trim() === '' ? (
          <span key={i}>{token}</span>
        ) : (
          <span key={i} style={{color: tokenColor(token)}}>
            {token}
          </span>
        ),
      )}
      {commentPart ? <span style={{color: '#5c6a82'}}>{commentPart}</span> : null}
    </div>
  );
};

export const CodeBackground = ({seed}: {seed: number}) => {
  const lines = SNIPPET.split('\n');
  // Rotate the snippet by the seed so each insert starts on different lines.
  const offset = ((seed * 7) % lines.length + lines.length) % lines.length;
  const rotated = [...lines.slice(offset), ...lines.slice(0, offset)];
  const repeated = [...rotated, ...rotated, ...rotated];

  return (
    <AbsoluteFill style={{backgroundColor: '#161a22', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: -220,
          top: -220,
          width: 2600,
          columnCount: 2,
          columnGap: 90,
          fontFamily: "'SF Mono', ui-monospace, Menlo, monospace",
          fontSize: 30,
          lineHeight: 1.62,
          opacity: 0.85,
        }}
      >
        {repeated.map((line, i) => (
          <div key={i} style={{display: 'flex'}}>
            <span
              style={{
                width: 74,
                flexShrink: 0,
                textAlign: 'right',
                paddingRight: 34,
                color: '#39404f',
              }}
            >
              {i + 1 + seed * 3}
            </span>
            <CodeLine line={line} />
          </div>
        ))}
      </div>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(22,26,34,0.22) 0%, rgba(13,16,22,0.78) 78%, rgba(10,12,17,0.92) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
