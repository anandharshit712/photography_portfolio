import { Suspense, lazy, useState } from "react";
import Hero from "./components/Hero/Hero.jsx";
import Gallery from "./components/Gallery/Gallery.jsx";
import About from "./components/About/About.jsx";
import Contact from "./components/Contact/Contact.jsx";
import Footer from "./components/Footer/Footer.jsx";

// Code-split: Lightbox only loads when an image is opened.
const Lightbox = lazy(() => import("./components/Lightbox/Lightbox.jsx"));

export default function App() {
  const [viewer, setViewer] = useState(null); // { images, index } | null

  const openViewer = (images, index) => setViewer({ images, index });
  const closeViewer = () => setViewer(null);

  return (
    <>
      <a href="#work" className="skip-link">
        Skip to work
      </a>

      <Hero />

      <main id="main">
        <Gallery onOpen={openViewer} />
        <About />
        <Contact />
      </main>

      <Footer />

      {viewer && (
        <Suspense fallback={null}>
          <Lightbox
            images={viewer.images}
            startIndex={viewer.index}
            onClose={closeViewer}
          />
        </Suspense>
      )}
    </>
  );
}
