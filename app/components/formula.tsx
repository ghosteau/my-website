import type { HTMLAttributes, ReactNode } from "react";

/* Formulas in MathML, which every current browser typesets by itself. React's
   types don't list these elements yet. */
type MathProps = HTMLAttributes<MathMLElement> & { stretchy?: "true" | "false"; mathvariant?: "normal"; largeop?: "true"; movablelimits?: "false"; width?: string; lspace?: string; rspace?: string; displaystyle?: "true" };
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: MathProps; mrow: MathProps; mi: MathProps; mn: MathProps; mo: MathProps;
      msub: MathProps; msup: MathProps; munder: MathProps; mfrac: MathProps; mover: MathProps; mspace: MathProps;
    }
  }
}

/* Display style keeps fractions and sums at full size; inline they shrink to
   footnotes. */
const Formula = ({ children }: { children: ReactNode }) => <math displaystyle="true">{children}</math>;
const paren = (inner: ReactNode) => <><mo stretchy="false">(</mo>{inner}<mo stretchy="false">)</mo></>;
/** Parentheses as tall as what is in them. */
const tallParen = (inner: ReactNode) => <mrow><mo>(</mo>{inner}<mo>)</mo></mrow>;
const norm = (inner: ReactNode) => <><mo stretchy="false" lspace="0" rspace="0">‖</mo>{inner}<mo stretchy="false" lspace="0" rspace="0">‖</mo></>;
const thin = <mspace width="0.17em" />;
const sine = (inner: ReactNode) => <><mi>sin</mi><mspace width="0.17em" />{inner}</>;

export const formulas = {
  descent: (
    <Formula><mi>θ</mi><mo>←</mo><mi>θ</mi><mo>−</mo><mi>η</mi><mo>∇</mo><mi>L</mi>{paren(<mi>θ</mi>)}</Formula>
  ),
  convolution: (
    <Formula>
      {paren(<><mi>I</mi><mo>∗</mo><mi>K</mi></>)}{paren(<mi>x</mi>)}<mo>=</mo>
      <munder><mo largeop="true" movablelimits="false" lspace="0" rspace="0">∑</mo><mi>u</mi></munder>{thin}
      <mi>I</mi>{paren(<><mi>x</mi><mo>−</mo><mi>u</mi></>)}<mi>K</mi>{paren(<mi>u</mi>)}
    </Formula>
  ),
  eigenvector: <Formula><mi mathvariant="normal">Σ</mi><mi>v</mi><mo>=</mo><mi>λ</mi><mi>v</mi></Formula>,
  determinant: <Formula><mi>det</mi><mspace width="0.17em" /><mi>A</mi><mo>=</mo><mi>a</mi><mi>d</mi><mo>−</mo><mi>b</mi><mi>c</mi></Formula>,
  lorenz: <Formula><mrow><mi>x</mi><mo>′</mo></mrow><mo>=</mo><mi>σ</mi>{paren(<><mi>y</mi><mo>−</mo><mi>x</mi></>)}</Formula>,
  program: (
    <Formula>
      <mi>max</mi><mspace width="0.17em" /><msup><mi>c</mi><mi mathvariant="normal">T</mi></msup><mi>x</mi><mo>,</mo><mspace width="0.6em" />
      <mi>A</mi><mi>x</mi><mo>≤</mo><mi>b</mi>
    </Formula>
  ),
  needle: <Formula><mi>P</mi><mo>=</mo><mfrac><mn>2</mn><mi>π</mi></mfrac></Formula>,
  limit: (
    <Formula>
      <msub><mover><mi>X</mi><mo stretchy="false">‾</mo></mover><mi>n</mi></msub><mo>≈</mo><mi>N</mi>
      {tallParen(<><mi>μ</mi><mo>,</mo>{thin}<mfrac><msup><mi>σ</mi><mn>2</mn></msup><mi>n</mi></mfrac></>)}
    </Formula>
  ),
  fourier: (
    <Formula>
      {sine(<mi>t</mi>)}<mo>+</mo>
      <mfrac><mrow>{sine(<><mn>3</mn><mi>t</mi></>)}</mrow><mn>3</mn></mfrac><mo>+</mo>
      <mfrac><mrow>{sine(<><mn>5</mn><mi>t</mi></>)}</mrow><mn>5</mn></mfrac><mo>+</mo><mo lspace="0" rspace="0">⋯</mo>
    </Formula>
  ),
  pendulum: (
    <Formula>
      <mrow><mi>θ</mi><mo>″</mo></mrow><mo>+</mo><mi>c</mi><mrow><mi>θ</mi><mo>′</mo></mrow><mo>+</mo>
      <mfrac><mi>g</mi><mi>ℓ</mi></mfrac>{thin}{sine(<mi>θ</mi>)}<mo>=</mo><mn>0</mn>
    </Formula>
  ),
  search: <Formula><mi>O</mi>{paren(<><mi>V</mi><mo>+</mo><mi>E</mi></>)}</Formula>,
  adder: <Formula><mi>s</mi><mo>=</mo><mi>a</mi><mo>⊕</mo><mi>b</mi><mo>⊕</mo><mi>c</mi></Formula>,
  counter: (
    <Formula>
      <msub><mi>c</mi><mi>i</mi></msub><mo>=</mo><msub><mi>m</mi><mi>i</mi></msub><mo>⊕</mo>
      <msub><mi>E</mi><mi>k</mi></msub>{paren(<mi>i</mi>)}
    </Formula>
  ),
  likelihood: (
    <Formula>
      <mover><mi>p</mi><mo stretchy="false">ˆ</mo></mover><mo>=</mo>
      <munder><mi>arg max</mi><mi>p</mi></munder>{thin}
      <msup><mi>p</mi><mi>k</mi></msup>
      <msup><mrow>{paren(<><mn>1</mn><mo>−</mo><mi>p</mi></>)}</mrow><mrow><mi>n</mi><mo lspace="0" rspace="0">−</mo><mi>k</mi></mrow></msup>
    </Formula>
  ),
  means: (
    <Formula>
      <mi>min</mi>{thin}
      <munder><mo largeop="true" movablelimits="false" lspace="0" rspace="0">∑</mo><mi>i</mi></munder>{thin}
      <msup><mrow>{norm(<><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><msub><mi>μ</mi><msub><mi>c</mi><mi>i</mi></msub></msub></>)}</mrow><mn>2</mn></msup>
    </Formula>
  ),
  rose: <Formula><mi>r</mi><mo>=</mo><mi>cos</mi>{paren(<><mi>k</mi><mi>θ</mi></>)}</Formula>,
};
