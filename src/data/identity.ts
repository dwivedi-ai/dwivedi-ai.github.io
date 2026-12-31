const youtube = {
  name: 'Point of Uncertainty',
  url: 'https://www.youtube.com/@PointofUncertainty',
};

export const identity = {
  name: 'Ankit Dwivedi',
  nameHi: 'अंकित द्विवेदी',
  role: 'AI researcher, engineer, writer and filmmaker',
  title: 'Member of Technical Staff',
  org: 'quirq',
  orgUrl: 'https://quirq.ai',
  work: 'where I work on sandboxing and observability for AI agents',
  line: `I also make films for <a href="${youtube.url}">${youtube.name}</a>,
        my YouTube channel (5M+ views). I love working on the hardest problems, because I know sooner
        or later I will find the answer.`,
  email: 'ankitdwivedi25@protonmail.com',
  youtube,
} as const;
