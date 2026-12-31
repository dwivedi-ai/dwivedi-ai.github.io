export type FocusStudyKind = 'convergence' | 'frames' | 'orbits' | 'loft';

export type FocusItem = {
  study: FocusStudyKind;
  term: string;
  gloss: string;
};

export const focus: FocusItem[] = [
  {
    term: 'AI alignment',
    study: 'convergence',
    gloss: `
      Scaling intelligence through data has now plateaued. Truly aligning AI models is going to be the next path to significantly improving their intelligence.
      This is an interesting and challenging problem to solve.
    `,
  },
  {
    term: 'Agentic Environments',
    study: 'frames',
    gloss: `Almost everyone in the Agentic Infra industry is working on optimizing the runtime of agents.
            What makes my agent truly mine is the environment it is operating in. And that is why I am interested in building
            secure and transparent environments for agents.`,
  },
  {
    term: 'Thinking',
    study: 'orbits',
    gloss: `I spend a sufficient amount of time thinking about my own thinking.
            This has been a habit of mine since childhood. Thinking about myself from a higher level perspective
            has helped me articulate my thoughts and ideas better. `,
  },
  {
    term: 'Art and Engineering',
    study: 'loft',
    gloss: `Having the artistic eye with an engineering mind can lead to some truly beautiful and functional products.
            And I have a <i>taste</i> for that, which I keep on improving.`,
  },
];
