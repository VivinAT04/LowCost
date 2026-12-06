import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function RootHtml({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();

  return (
    <html {...htmlAttributes} lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>LowCost</title>
        <ScrollViewStyleReset />
        {headNodes}
        <style>{`
          body :focus-visible { outline: 3px solid #9b7943; outline-offset: 2px; }
          @media (hover: hover) and (pointer: fine) {
            main a:hover { border-color: #9b7943 !important; filter: brightness(.97); }
            nav a:hover:not([aria-current="page"]) { background-color: rgba(126, 158, 141, .18) !important; }
            main a:active { filter: brightness(.93); }
          }
          @media (prefers-reduced-motion: no-preference) {
            main a, nav a { transition: border-color 140ms ease, background-color 140ms ease, filter 140ms ease; }
          }
        `}</style>
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
