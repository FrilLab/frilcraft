import issueMenu from "./IssueMenu.tsx?raw";
import newsCard from "./NewsCard.tsx?raw";
import videoScene from "./VideoScene.tsx?raw";

/** Show the import paths of copied source, because the package is not on npm. */
const useCopiedPaths = (source: string) => source.replace(/"frilcraft\/(?:interactive|motion)\/([\w-]+)"/g, '"./components/$1"');

export const exampleSources = {
  "IssueMenu.tsx": useCopiedPaths(issueMenu),
  "NewsCard.tsx": useCopiedPaths(newsCard),
  "VideoScene.tsx": useCopiedPaths(videoScene),
} as const;
