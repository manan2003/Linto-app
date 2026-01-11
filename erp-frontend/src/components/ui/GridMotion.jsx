import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import '../../css/GridMotion.css';




const GridMotion = ({ gradientColor = 'black' }) => {
  const gridRef = useRef(null);
  const rowRefs = useRef([]);
  const mouseXRef = useRef(window.innerWidth / 2);
  
  const items = [
      // Anchor (Anchor by Panasonic) — Wikimedia file (redirects to real image)
      "https://www.freelogovectors.net/wp-content/uploads/2023/09/anchor-electricals-logo-freelogovectors.net_.png",

      // Havells — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Havells_Logo.svg",

      // Schneider Electric — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Schneider_Electric_2007.svg",

      // Legrand — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Logo_Legrand_SA.svg",

      // Philips — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Philips_logo_new.svg",

      // Finolex Cables — Wikimedia file (logo page with downloads)
      "https://commons.wikimedia.org/wiki/Special:FilePath/Finolex_Logo.svg",

      // Polycab — Wikimedia file (logo upload)
      "https://commons.wikimedia.org/wiki/Special:FilePath/POLYCAB_LOGO_UPLOAD.jpg",

      // Usha — Wikimedia Commons file (PDF/png preview)
      "https://commons.wikimedia.org/wiki/Special:FilePath/USHA_Logo.pdf",

      // Larsen & Toubro (L&T) — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Larsen-%26-Toubro-Logo.svg",

      // Syska — Wikimedia file (if not available on Commons, you can swap with an official asset)
      "https://commons.wikimedia.org/wiki/Special:FilePath/Syska_logo.png",

      "https://www.freelogovectors.net/wp-content/uploads/2023/09/anchor-electricals-logo-freelogovectors.net_.png",

      // Finolex Cables — Wikimedia file (logo page with downloads)
      "https://commons.wikimedia.org/wiki/Special:FilePath/Finolex_Logo.svg",

      "https://www.freelogovectors.net/wp-content/uploads/2023/09/anchor-electricals-logo-freelogovectors.net_.png",
      
      // Larsen & Toubro (L&T) — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Larsen-%26-Toubro-Logo.svg",

      // Polycab — Wikimedia file (logo upload)
      "https://commons.wikimedia.org/wiki/Special:FilePath/POLYCAB_LOGO_UPLOAD.jpg",

      // Usha — Wikimedia Commons file (PDF/png preview)
      "https://commons.wikimedia.org/wiki/Special:FilePath/USHA_Logo.pdf",

      // Syska — Wikimedia file (if not available on Commons, you can swap with an official asset)
      "https://commons.wikimedia.org/wiki/Special:FilePath/Syska_logo.png",

      
      "https://www.freelogovectors.net/wp-content/uploads/2023/09/anchor-electricals-logo-freelogovectors.net_.png",

        // Philips — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Philips_logo_new.svg",

      // Larsen & Toubro (L&T) — Wikimedia file
      "https://commons.wikimedia.org/wiki/Special:FilePath/Larsen-%26-Toubro-Logo.svg",

      // Finolex Cables — Wikimedia file (logo page with downloads)
      "https://commons.wikimedia.org/wiki/Special:FilePath/Finolex_Logo.svg",

      // Polycab — Wikimedia file (logo upload)
      "https://commons.wikimedia.org/wiki/Special:FilePath/POLYCAB_LOGO_UPLOAD.jpg",

      // Usha — Wikimedia Commons file (PDF/png preview)
      "https://commons.wikimedia.org/wiki/Special:FilePath/USHA_Logo.pdf",


      // Syska — Wikimedia file (if not available on Commons, you can swap with an official asset)
      "https://commons.wikimedia.org/wiki/Special:FilePath/Syska_logo.png",


      // extras / repeats for variety
      "https://commons.wikimedia.org/wiki/Special:FilePath/Philips_logo_new.svg",
      "https://commons.wikimedia.org/wiki/Special:FilePath/Schneider_Electric_2007.svg",
    ];
  const totalItems = 28;
  const defaultItems = Array.from({ length: totalItems }, (_, index) => `Item ${index + 1}`);
  const combinedItems = items.length > 0 ? items.slice(0, totalItems) : defaultItems;
  

  useEffect(() => {
    gsap.ticker.lagSmoothing(0);

    const handleMouseMove = e => {
      mouseXRef.current = e.clientX;
    };

    const updateMotion = () => {
      const maxMoveAmount = 300;
      const baseDuration = 0.8;
      const inertiaFactors = [0.6, 0.4, 0.3, 0.2];

      rowRefs.current.forEach((row, index) => {
        if (row) {
          const direction = index % 2 === 0 ? 1 : -1;
          const moveAmount = ((mouseXRef.current / window.innerWidth) * maxMoveAmount - maxMoveAmount / 2) * direction;

          gsap.to(row, {
            x: moveAmount,
            duration: baseDuration + inertiaFactors[index % inertiaFactors.length],
            ease: 'power3.out',
            overwrite: 'auto'
          });
        }
      });
    };

    const removeAnimationLoop = gsap.ticker.add(updateMotion);

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      removeAnimationLoop();
    };
  }, []);

  return (
    <div className="noscroll loading" ref={gridRef}>
      <section
        className="intro"
        style={{
          background: `radial-gradient(circle, ${gradientColor} 0%, transparent 100%)`
        }}
      >
        <div className="gridMotion-container">
          {[...Array(4)].map((_, rowIndex) => (
            <div key={rowIndex} className="row" ref={el => (rowRefs.current[rowIndex] = el)}>
              {[...Array(20)].map((_, itemIndex) => {
                const content = combinedItems[rowIndex * 7 + itemIndex];
                return (
                  <div key={itemIndex} className="row__item">
                    <div className="row__item-inner" style={{ backgroundColor: '#111' }}>
                      {typeof content === 'string' && content.startsWith('http') ? (
                        <div
                          className="row__item-img"
                          style={{
                            backgroundImage: `url(${content})`
                          }}
                        ></div>
                      ) : (
                        <div className="row__item-content">{content}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="fullview"></div>
      </section>
    </div>
  );
};

export default GridMotion;
