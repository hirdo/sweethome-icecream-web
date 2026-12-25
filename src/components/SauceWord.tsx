import { useId, useMemo, useState } from "react";
import type { FlavorLook } from "@/lib/iceCream/flavors";
import { SAUCE_LETTERS, type SauceLetter } from "@/lib/sauceLetters";

const LINE_HEIGHT = 152;
/** One line of letters with its outline and the sauce that hangs below. The sides cut the empty space around the letters. */
const LINE_BOX = { x: 9, y: 12, height: 184 };
/** Where the sauce stops between two runs. */
const SAUCE_LEVEL = 88;

interface Line {
  width: number;
  letters: { x: number; path: string }[];
  drips: SauceLetter["drips"];
}

const layOut = (word: string): Line => {
  const line: Line = { width: 0, letters: [], drips: [] };
  for (const { width, path, drips } of [...word].map((char) => SAUCE_LETTERS[char])) {
    const x = line.width;
    line.letters.push({ x, path });
    line.drips.push(...drips.map(([left, right, end]): [number, number, number] => [left + x, right + x, end]));
    line.width += width;
  }
  return line;
};

/** A sheet of sauce: straight on top, with round-ended runs of different lengths below. */
const sauceShape = ({ width, drips }: Line) => {
  let x = width + 30;
  let shape = `M-30 -200H${x}V${SAUCE_LEVEL}`;
  const arch = (to: number) => {
    const y = SAUCE_LEVEL - Math.min(14, (x - to) / 2);
    shape += `C${x} ${y} ${to} ${y} ${to} ${SAUCE_LEVEL}`;
    x = to;
  };
  for (const [left, right, end] of [...drips].reverse()) {
    const radius = (right - left) / 2;
    arch(right);
    shape += `V${end - radius}A${radius} ${radius} 0 0 1 ${left} ${end - radius}V${SAUCE_LEVEL}`;
    x = left;
  }
  arch(-30);
  return `${shape}Z`;
};

/**
 * A word made of ice cream with sauce over it, one word per line. A new flavour pours its sauce over the old one.
 * Purely visual: give the same text to screen readers next to it.
 */
const SauceWord = ({ text, look, className }: { text: string; look: FlavorLook; className?: string }) => {
  const id = useId().replace(/:/g, "");
  const lines = useMemo(() => text.split(" ").filter(Boolean).map(layOut), [text]);

  // The sauce that was there stays underneath until the new one has covered it.
  const [sauce, setSauce] = useState<{ current: FlavorLook; previous?: FlavorLook }>({ current: look });
  if (sauce.current !== look) setSauce({ current: look, previous: sauce.current });

  const width = Math.max(...lines.map((line) => line.width));
  const box = { x: LINE_BOX.x, y: LINE_BOX.y, width: width - 14, height: LINE_BOX.height };
  const deep = `color-mix(in oklab, ${look.sauce} 60%, #4a1a0a)`;

  return (
    <svg
      aria-hidden
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height + LINE_HEIGHT * (lines.length - 1)}`}
      className={className}
    >
      <defs>
        {/* Soft, slightly rough ice cream, lit from the top left. */}
        <filter id={`${id}-ice`} filterUnits="userSpaceOnUse" {...box} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".045 .06" numOctaves="3" seed="11" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" xChannelSelector="R" yChannelSelector="G" result="shape" />
          <feGaussianBlur in="shape" stdDeviation="6" result="dome" />
          <feColorMatrix in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 .5 0 0 -.25" result="grain" />
          <feComposite in="dome" in2="grain" operator="arithmetic" k1=".5" k2=".55" result="height" />
          <feDiffuseLighting in="height" surfaceScale="5" diffuseConstant="1.12" lightingColor="#fff" result="light">
            <feDistantLight azimuth="250" elevation="62" />
          </feDiffuseLighting>
          <feComponentTransfer in="light" result="light">
            <feFuncR type="linear" slope=".62" intercept=".42" />
            <feFuncG type="linear" slope=".72" intercept=".31" />
            <feFuncB type="linear" slope=".72" intercept=".31" />
          </feComponentTransfer>
          <feBlend in="light" in2="shape" mode="multiply" result="lit" />
          <feComposite in="lit" in2="shape" operator="in" />
        </filter>
        {/* Thick shiny sauce with a small shadow on the ice cream. */}
        <filter id={`${id}-gloss`} filterUnits="userSpaceOnUse" {...box} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="dome" />
          <feSpecularLighting in="dome" surfaceScale="7" specularConstant="1.1" specularExponent="38" lightingColor="#fff" result="shine">
            <feDistantLight azimuth="245" elevation="52" />
          </feSpecularLighting>
          {/* The blurs after the lights hide the 8-bit steps that show as contour lines on sharp screens. */}
          <feGaussianBlur in="shine" stdDeviation=".8" result="shine" />
          <feComposite in="shine" in2="SourceAlpha" operator="in" result="shine" />
          <feDiffuseLighting in="dome" surfaceScale="6" diffuseConstant="1.15" lightingColor="#fff" result="light">
            <feDistantLight azimuth="250" elevation="60" />
          </feDiffuseLighting>
          <feGaussianBlur in="light" stdDeviation="1.4" result="light" />
          <feComponentTransfer in="light" result="light">
            <feFuncR type="linear" slope=".7" intercept=".3" />
            <feFuncG type="linear" slope=".8" intercept=".18" />
            <feFuncB type="linear" slope=".8" intercept=".18" />
          </feComponentTransfer>
          <feBlend in="light" in2="SourceGraphic" mode="multiply" result="lit" />
          <feComposite in="lit" in2="SourceAlpha" operator="in" result="body" />
          <feDropShadow in="body" dx="0" dy="3" stdDeviation="2.5" floodColor="#40140a" floodOpacity=".38" result="body" />
          <feMerge>
            <feMergeNode in="body" />
            <feMergeNode in="shine" />
          </feMerge>
        </filter>
        {lines.map((line, index) => (
          <clipPath key={index} id={`${id}-area-${index}`}>
            {line.letters.map(({ x, path }) => (
              <path key={x} d={path} transform={`translate(${x})`} />
            ))}
            {line.drips.filter(([, , end]) => end > 160).map(([left, right, end]) => (
              <rect key={left} x={left} y={120} width={right - left} height={end - 120} />
            ))}
          </clipPath>
        ))}
      </defs>
      {lines.map((line, index) => {
        const letters = line.letters.map(({ x, path }) => <path key={x} d={path} transform={`translate(${x})`} />);
        const shape = sauceShape(line);
        return (
          <g key={index} transform={`translate(0 ${LINE_HEIGHT * index})`}>
            <g className="transition-[fill,stroke] duration-700" style={{ fill: deep, stroke: deep }} strokeWidth={6} strokeLinejoin="round">
              {[0, 3, 6, 9, 12].map((depth) => (
                <g key={depth} transform={`translate(0 ${depth})`}>{letters}</g>
              ))}
            </g>
            <g filter={`url(#${id}-ice)`} className="transition-[fill] duration-700" style={{ fill: look.cream }}>{letters}</g>
            <g filter={`url(#${id}-gloss)`}>
              <g clipPath={`url(#${id}-area-${index})`}>
                {sauce.previous && <path d={shape} fill={sauce.previous.sauce} />}
                <path key={sauce.current.sauce} d={shape} fill={sauce.current.sauce} className="animate-pour motion-reduce:animate-none" />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

export default SauceWord;
