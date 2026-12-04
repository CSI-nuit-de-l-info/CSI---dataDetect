// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           type="button"
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App


// import DataDetective from "./DataDetective";

// const exhibits = [
//   { id: "namib", title: "Seul dans le Namib" },
//   { id: "webb", title: "Les premières images de Webb" },
//   { id: "dart", title: "DART modifie une orbite" },
// ];

// const visited = ["namib", "webb", "dart"];

// export default function App() {
//   const visitedCount = exhibits.filter((exhibit) =>
//     visited.includes(exhibit.id)
//   ).length;

//   return (
//     <main className="detective-demo" lang="fr">
//       <section className="detective-demo__passport">
//         <h1>Passeport de visite</h1>
//         <p>Démo Horizon 2046</p>
//         <p className="detective-demo__count">
//           {visitedCount} expositions visitées
//         </p>

//         <DataDetective exhibits={exhibits} visited={visited} />
//       </section>
//     </main>
//   );
// }

import { useEffect, useState } from "react";
import DataDetective from "./DataDetective";

const visited = ["namib", "webb", "dart"];

export default function App() {
  const [exhibits, setExhibits] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadExhibits() {
      try {
        const response = await fetch("/api/exhibits/", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status}`);
        }

        const catalogue = await response.json();

        if (!Array.isArray(catalogue)) {
          throw new Error("Format du catalogue inattendu.");
        }

        setExhibits(catalogue);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(`Impossible de charger le catalogue : ${err.message}`);
        }
      }
    }

    loadExhibits();
    return () => controller.abort();
  }, []);

  const visitedCount =
    exhibits?.filter((exhibit) => visited.includes(exhibit.id)).length ?? 0;

  return (
    <main className="detective-demo" lang="fr">
      <section className="detective-demo__passport">
        <h1>Passeport de visite</h1>
        <p>Catalogue Horizon 2046 · Visites de test</p>

        {error && <p role="alert">{error}</p>}

        {!error && exhibits === null && (
          <p role="status">Chargement du catalogue…</p>
        )}

        {exhibits !== null && (
          <>
            <p className="detective-demo__count">
              {visitedCount} expositions visitées
            </p>
            <DataDetective exhibits={exhibits} visited={visited} />
          </>
        )}
      </section>
    </main>
  );
}